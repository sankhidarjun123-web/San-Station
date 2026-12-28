import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { getCurrentUser } from "@/lib/getCurrentUser";
import OwnerInfoModel from "@/models/OwnerInfo";
import { deleteResume, uploadResume } from "@/utils/storage";

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  }

  let uploaded: Awaited<ReturnType<typeof uploadResume>> | undefined;
  let uploadWasSaved = false;
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ success: false, message: "A PDF file is required in the 'file' field" }, { status: 400 });
    }

    await connectDB();
    const current = await OwnerInfoModel.findOne({}).select("resume").lean();
    if (!current) {
      return NextResponse.json({ success: false, message: "Owner information has not been created yet" }, { status: 404 });
    }
    if (current.resume) {
      return NextResponse.json({ success: false, message: "Resume already present" }, { status: 409 });
    }

    uploaded = await uploadResume(file);
    const owner = await OwnerInfoModel.findOneAndUpdate(
      { $or: [{ resume: { $exists: false } }, { resume: null }] },
      { $set: { resume: { public_id: uploaded.publicId, file_url: uploaded.url, file_name: file.name } } },
      { new: true, runValidators: true },
    ).select("resume").lean();

    if (!owner) {
      const latest = await OwnerInfoModel.findOne({}).select("resume").lean();
      await deleteResume(uploaded.publicId);
      uploaded = undefined;
      if (!latest) {
        return NextResponse.json({ success: false, message: "Owner information has not been created yet" }, { status: 404 });
      }
      return NextResponse.json({ success: false, message: "Resume already present" }, { status: 409 });
    }

    uploadWasSaved = true;
    return NextResponse.json({ success: true, resume: owner.resume }, { status: 201 });
  } catch (error: unknown) {
    if (uploaded && !uploadWasSaved) {
      const cleanup = await deleteResume(uploaded.publicId);
      if (!cleanup.success && cleanup.reason !== "not_found") {
        console.error("Could not clean up uploaded resume after database failure:", cleanup.message);
      }
    }
    if (error instanceof Error && error.message.startsWith("Unsupported file type")) {
      return NextResponse.json({ success: false, message: "Resume must be a PDF file" }, { status: 400 });
    }
    if (error instanceof Error && (error.message.includes("limit") || error.message.includes("empty file"))) {
      return NextResponse.json({ success: false, message: error.message }, { status: 413 });
    }
    console.error("Resume creation failed:", error);
    return NextResponse.json({ success: false, message: "Unable to add resume" }, { status: 500 });
  }
}
export async function PUT(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  }

  let uploaded: Awaited<ReturnType<typeof uploadResume>> | undefined;
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ success: false, message: "A PDF file is required in the 'file' field" }, { status: 400 });
    }

    await connectDB();
    const current = await OwnerInfoModel.findOne({}).select("resume").lean();
    if (!current) {
      return NextResponse.json({ success: false, message: "Owner information has not been created yet" }, { status: 404 });
    }

    uploaded = await uploadResume(file);
    const owner = await OwnerInfoModel.findOneAndUpdate(
      {},
      { $set: { resume: { public_id: uploaded.publicId, file_url: uploaded.url, file_name: file.name } } },
      { new: true, runValidators: true },
    ).select("resume").lean();

    if (!owner) {
      await deleteResume(uploaded.publicId);
      return NextResponse.json({ success: false, message: "Owner information has not been created yet" }, { status: 404 });
    }

    const previousPublicId = current.resume?.public_id;
    const oldAssetCleanup = previousPublicId && previousPublicId !== uploaded.publicId
      ? await deleteResume(previousPublicId)
      : undefined;
    const oldAssetRemoved = !oldAssetCleanup || oldAssetCleanup.success || oldAssetCleanup.reason === "not_found";

    return NextResponse.json({
      success: true,
      resume: owner.resume,
      previousAssetRemoved: oldAssetRemoved,
      ...(oldAssetCleanup && !oldAssetRemoved
        ? { cleanupMessage: oldAssetCleanup.message, previousPublicId }
        : {}),
    });
  } catch (error: unknown) {
    if (uploaded) {
      const cleanup = await deleteResume(uploaded.publicId);
      if (!cleanup.success && cleanup.reason !== "not_found") {
        console.error("Could not clean up uploaded resume after database failure:", cleanup.message);
      }
    }
    if (error instanceof Error && error.message.startsWith("Unsupported file type")) {
      return NextResponse.json({ success: false, message: "Resume must be a PDF file" }, { status: 400 });
    }
    if (error instanceof Error && (error.message.includes("limit") || error.message.includes("empty file"))) {
      return NextResponse.json({ success: false, message: error.message }, { status: 413 });
    }
    console.error("Resume update failed:", error);
    return NextResponse.json({ success: false, message: "Unable to update resume" }, { status: 500 });
  }
}

export const PATCH = PUT;

export async function DELETE() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  }

  try {
    await connectDB();
    const current = await OwnerInfoModel.findOne({}).select("resume").lean();
    if (!current) {
      return NextResponse.json({ success: false, message: "Owner information has not been created yet" }, { status: 404 });
    }
    if (!current.resume) {
      return NextResponse.json({ success: true, message: "No resume is currently saved" });
    }

    const removed = await OwnerInfoModel.findOneAndUpdate(
      { "resume.public_id": current.resume.public_id },
      { $unset: { resume: 1 } },
      { new: true },
    ).select("_id").lean();
    if (!removed) {
      return NextResponse.json({ success: false, message: "Resume changed during deletion; please try again" }, { status: 409 });
    }

    const cloudinaryResult = await deleteResume(current.resume.public_id);
    const cloudinaryRemoved = cloudinaryResult.success || cloudinaryResult.reason === "not_found";
    if (!cloudinaryRemoved) {
      return NextResponse.json({
        success: false,
        message: "Resume was removed from the database, but Cloudinary deletion failed",
        publicId: current.resume.public_id,
        cleanupMessage: cloudinaryResult.message,
      }, { status: 502 });
    }

    return NextResponse.json({ success: true, message: "Resume removed from the database and Cloudinary" });
  } catch (error: unknown) {
    console.error("Resume deletion failed:", error);
    return NextResponse.json({ success: false, message: "Unable to delete resume" }, { status: 500 });
  }
}
