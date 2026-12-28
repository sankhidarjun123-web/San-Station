import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { getCurrentUser } from "@/lib/getCurrentUser";
import OwnerInfoModel from "@/models/OwnerInfo";
import { deleteProfileImage, uploadProfileImage } from "@/utils/storage";

const MAX_PROFILE_IMAGES = 4;

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  }

  const uploaded: Awaited<ReturnType<typeof uploadProfileImage>>[] = [];
  try {
    const formData = await request.formData();
    const submittedFiles = formData.getAll("files");
    const fileValues = submittedFiles.length > 0 ? submittedFiles : [formData.get("file")];
    if (fileValues.length === 0 || fileValues.some((file) => !(file instanceof File))) {
      return NextResponse.json({ success: false, message: "One or more profile image files are required in the 'files' field" }, { status: 400 });
    }
    const files = fileValues.filter((file): file is File => file instanceof File);

    await connectDB();
    const currentOwner = await OwnerInfoModel.findOne({}).select("profile_images").lean();
    if (!currentOwner) {
      return NextResponse.json({ success: false, message: "Owner information has not been created yet" }, { status: 404 });
    }
    if (currentOwner.profile_images.length + files.length > MAX_PROFILE_IMAGES) {
      return NextResponse.json({ success: false, message: `You cannot have more than ${MAX_PROFILE_IMAGES} displayable profile images.` }, { status: 409 });
    }

    for (const file of files) uploaded.push(await uploadProfileImage(file));

    const owner = await OwnerInfoModel.findOneAndUpdate(
      { $expr: { $lte: [{ $add: [{ $size: { $ifNull: ["$profile_images", []] } }, files.length] }, MAX_PROFILE_IMAGES] } },
      { $push: { profile_images: { $each: uploaded.map(({ publicId, url }) => ({ public_id: publicId, file_url: url })) } } },
      { new: true, runValidators: true },
    ).lean();

    if (!owner) {
      await Promise.all(uploaded.map(({ publicId }) => deleteProfileImage(publicId)));
      return NextResponse.json({ success: false, message: `You cannot have more than ${MAX_PROFILE_IMAGES} displayable profile images.` }, { status: 409 });
    }

    return NextResponse.json({
      success: true,
      profileImages: uploaded.map(({ publicId, url }) => ({ public_id: publicId, file_url: url })),
      profile_images: owner.profile_images,
    }, { status: 201 });
  } catch (error: unknown) {
    if (uploaded.length > 0) {
      const cleanupResults = await Promise.all(uploaded.map(({ publicId }) => deleteProfileImage(publicId)));
      for (const cleanup of cleanupResults) {
        if (!cleanup.success && cleanup.reason !== "not_found") {
          console.error("Could not clean up profile image after database failure:", cleanup.message);
        }
      }
    }
    if (error instanceof Error && error.message.startsWith("Unsupported file type")) {
      return NextResponse.json({ success: false, message: error.message }, { status: 400 });
    }
    if (error instanceof Error && (error.message.includes("limit") || error.message.includes("empty file"))) {
      return NextResponse.json({ success: false, message: error.message }, { status: 413 });
    }
    console.error("Profile image addition failed:", error);
    return NextResponse.json({ success: false, message: "Unable to add profile image" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  }

  try {
    const body: unknown = await request.json();
    if (typeof body !== "object" || body === null || Array.isArray(body) || !("public_id" in body)) {
      return NextResponse.json({ success: false, message: "public_id is required" }, { status: 400 });
    }
    const publicId = body.public_id;
    if (typeof publicId !== "string" || !publicId.trim()) {
      return NextResponse.json({ success: false, message: "public_id must be a non-empty string" }, { status: 400 });
    }

    await connectDB();
    const owner = await OwnerInfoModel.findOneAndUpdate(
      { profile_images: { $elemMatch: { public_id: publicId } } },
      { $pull: { profile_images: { public_id: publicId } } },
      { new: true },
    ).select("profile_images").lean();

    if (!owner) {
      return NextResponse.json({ success: false, message: "Profile image was not found" }, { status: 404 });
    }

    const cloudinaryResult = await deleteProfileImage(publicId);
    const cloudinaryRemoved = cloudinaryResult.success || cloudinaryResult.reason === "not_found";
    if (!cloudinaryRemoved) {
      return NextResponse.json({
        success: false,
        message: "Profile image was removed from the database, but Cloudinary deletion failed",
        publicId,
        cleanupMessage: cloudinaryResult.message,
        profile_images: owner.profile_images,
      }, { status: 502 });
    }

    return NextResponse.json({ success: true, publicId, profile_images: owner.profile_images });
  } catch (error: unknown) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ success: false, message: "Request body must be valid JSON" }, { status: 400 });
    }
    console.error("Profile image deletion failed:", error);
    return NextResponse.json({ success: false, message: "Unable to delete profile image" }, { status: 500 });
  }
}
