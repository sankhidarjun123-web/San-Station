import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { getCurrentUser } from "@/lib/getCurrentUser";
import ProjectModel from "@/models/Project";
import { deleteProjectImage, uploadProjectImage } from "@/utils/storage";
import { projectUploadError, readProjectPayload } from "../projectPayload";

type ProjectRouteContext = { params: Promise<{ projectId: string }> };

export async function PATCH(request: NextRequest, { params }: ProjectRouteContext) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  }

  const { projectId } = await params;
  if (!mongoose.isValidObjectId(projectId)) {
    return NextResponse.json({ success: false, message: "Invalid project ID" }, { status: 400 });
  }

  let uploaded: Awaited<ReturnType<typeof uploadProjectImage>> | undefined;
  let saved = false;
  try {
    const { fields, image } = await readProjectPayload(request);
    if (Object.keys(fields).length === 0 && !image) {
      return NextResponse.json({ success: false, message: "Provide at least one project field or a replacement image" }, { status: 400 });
    }

    await connectDB();
    const current = await ProjectModel.findById(projectId).select("image").lean();
    if (!current) {
      return NextResponse.json({ success: false, message: "Project not found" }, { status: 404 });
    }

    if (image) uploaded = await uploadProjectImage(image);
    const update: Record<string, unknown> = { ...fields };
    if (uploaded) update.image = { public_id: uploaded.publicId, file_url: uploaded.url };

    const filter = uploaded
      ? { _id: projectId, "image.public_id": current.image.public_id }
      : { _id: projectId };
    const project = await ProjectModel.findOneAndUpdate(
      filter,
      { $set: update },
      { new: true, runValidators: true },
    ).lean();

    if (!project) {
      if (uploaded) {
        await deleteProjectImage(uploaded.publicId);
        uploaded = undefined;
      }
      const stillExists = await ProjectModel.exists({ _id: projectId });
      return stillExists
        ? NextResponse.json({ success: false, message: "Project image changed during update; please try again" }, { status: 409 })
        : NextResponse.json({ success: false, message: "Project not found" }, { status: 404 });
    }

    saved = true;
    const oldAssetCleanup = uploaded ? await deleteProjectImage(current.image.public_id) : undefined;
    const oldAssetRemoved = !oldAssetCleanup || oldAssetCleanup.success || oldAssetCleanup.reason === "not_found";
    return NextResponse.json({
      success: true,
      project,
      previousAssetRemoved: oldAssetRemoved,
      ...(oldAssetCleanup && !oldAssetRemoved
        ? { cleanupMessage: oldAssetCleanup.message, previousPublicId: current.image.public_id }
        : {}),
    });
  } catch (error: unknown) {
    if (uploaded && !saved) {
      const cleanup = await deleteProjectImage(uploaded.publicId);
      if (!cleanup.success && cleanup.reason !== "not_found") {
        console.error("Could not clean up project image after project update failure:", cleanup.message);
      }
    }
    const mapped = projectUploadError(error);
    if (mapped) return mapped;
    console.error("Project update failed:", error);
    return NextResponse.json({ success: false, message: "Unable to update project" }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: ProjectRouteContext) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  }

  const { projectId } = await params;
  if (!mongoose.isValidObjectId(projectId)) {
    return NextResponse.json({ success: false, message: "Invalid project ID" }, { status: 400 });
  }

  try {
    await connectDB();
    const project = await ProjectModel.findByIdAndDelete(projectId).select("image").lean();
    if (!project) {
      return NextResponse.json({ success: false, message: "Project not found" }, { status: 404 });
    }

    const cloudinaryResult = await deleteProjectImage(project.image.public_id);
    const imageRemoved = cloudinaryResult.success || cloudinaryResult.reason === "not_found";
    if (!imageRemoved) {
      return NextResponse.json({
        success: false,
        message: "Project was deleted from the database, but Cloudinary image deletion failed",
        publicId: project.image.public_id,
        cleanupMessage: cloudinaryResult.message,
      }, { status: 502 });
    }

    return NextResponse.json({ success: true, message: "Project and image deleted" });
  } catch (error: unknown) {
    console.error("Project deletion failed:", error);
    return NextResponse.json({ success: false, message: "Unable to delete project" }, { status: 500 });
  }
}
