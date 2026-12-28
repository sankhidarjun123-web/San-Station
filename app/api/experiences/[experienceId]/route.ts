import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { getCurrentUser } from "@/lib/getCurrentUser";
import ExperienceModel from "@/models/Experience";
import { deleteExperienceImage, uploadExperienceImage } from "@/utils/storage";
import { experiencePayloadError, readExperiencePayload } from "../experiencePayload";

type ExperienceRouteContext = { params: Promise<{ experienceId: string }> };

export async function PATCH(request: NextRequest, { params }: ExperienceRouteContext) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  }

  const { experienceId } = await params;
  if (!mongoose.isValidObjectId(experienceId)) {
    return NextResponse.json({ success: false, message: "Invalid experience ID" }, { status: 400 });
  }

  let uploaded: Awaited<ReturnType<typeof uploadExperienceImage>> | undefined;
  let saved = false;
  try {
    const { fields, image } = await readExperiencePayload(request);
    if (Object.keys(fields).length === 0 && !image) {
      return NextResponse.json({ success: false, message: "Provide at least one experience field or a replacement image" }, { status: 400 });
    }

    await connectDB();
    const current = await ExperienceModel.findById(experienceId).select("image").lean();
    if (!current) {
      return NextResponse.json({ success: false, message: "Experience not found" }, { status: 404 });
    }

    if (image) uploaded = await uploadExperienceImage(image);
    const update: Record<string, unknown> = { ...fields };
    if (uploaded) update.image = { public_id: uploaded.publicId, file_url: uploaded.url };

    const experience = await ExperienceModel.findOneAndUpdate(
      uploaded ? { _id: experienceId, "image.public_id": current.image.public_id } : { _id: experienceId },
      { $set: update },
      { new: true, runValidators: true },
    ).lean();

    if (!experience) {
      if (uploaded) {
        await deleteExperienceImage(uploaded.publicId);
        uploaded = undefined;
      }
      const stillExists = await ExperienceModel.exists({ _id: experienceId });
      return stillExists
        ? NextResponse.json({ success: false, message: "Experience image changed during update; please try again" }, { status: 409 })
        : NextResponse.json({ success: false, message: "Experience not found" }, { status: 404 });
    }

    saved = true;
    const oldAssetCleanup = uploaded ? await deleteExperienceImage(current.image.public_id) : undefined;
    const oldAssetRemoved = !oldAssetCleanup || oldAssetCleanup.success || oldAssetCleanup.reason === "not_found";
    return NextResponse.json({
      success: true,
      experience,
      previousAssetRemoved: oldAssetRemoved,
      ...(oldAssetCleanup && !oldAssetRemoved
        ? { cleanupMessage: oldAssetCleanup.message, previousPublicId: current.image.public_id }
        : {}),
    });
  } catch (error: unknown) {
    if (uploaded && !saved) {
      const cleanup = await deleteExperienceImage(uploaded.publicId);
      if (!cleanup.success && cleanup.reason !== "not_found") {
        console.error("Could not clean up experience image after update failure:", cleanup.message);
      }
    }
    const mapped = experiencePayloadError(error);
    if (mapped) return mapped;
    console.error("Experience update failed:", error);
    return NextResponse.json({ success: false, message: "Unable to update experience" }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: ExperienceRouteContext) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  }

  const { experienceId } = await params;
  if (!mongoose.isValidObjectId(experienceId)) {
    return NextResponse.json({ success: false, message: "Invalid experience ID" }, { status: 400 });
  }

  try {
    await connectDB();
    const experience = await ExperienceModel.findByIdAndDelete(experienceId).select("image").lean();
    if (!experience) {
      return NextResponse.json({ success: false, message: "Experience not found" }, { status: 404 });
    }

    const cloudinaryResult = await deleteExperienceImage(experience.image.public_id);
    const imageRemoved = cloudinaryResult.success || cloudinaryResult.reason === "not_found";
    if (!imageRemoved) {
      return NextResponse.json({
        success: false,
        message: "Experience was deleted from the database, but Cloudinary image deletion failed",
        publicId: experience.image.public_id,
        cleanupMessage: cloudinaryResult.message,
      }, { status: 502 });
    }

    return NextResponse.json({ success: true, message: "Experience and image deleted" });
  } catch (error: unknown) {
    console.error("Experience deletion failed:", error);
    return NextResponse.json({ success: false, message: "Unable to delete experience" }, { status: 500 });
  }
}
