import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { getCurrentUser } from "@/lib/getCurrentUser";
import ProjectModel, { type Project } from "@/models/Project";
import { deleteProjectImage, uploadProjectImage } from "@/utils/storage";
import { projectUploadError, readProjectPayload } from "./projectPayload";

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  }

  let uploaded: Awaited<ReturnType<typeof uploadProjectImage>> | undefined;
  let saved = false;
  try {
    const { fields, image } = await readProjectPayload(request);
    if (!image) {
      return NextResponse.json({ success: false, message: "A project image file is required in the 'image' field" }, { status: 400 });
    }

    uploaded = await uploadProjectImage(image);
    await connectDB();
    const projectData = {
      ...fields,
      image: { public_id: uploaded.publicId, file_url: uploaded.url },
    } as Project;
    const project = await ProjectModel.create(projectData);
    saved = true;
    return NextResponse.json({ success: true, project }, { status: 201 });
  } catch (error: unknown) {
    if (uploaded && !saved) {
      const cleanup = await deleteProjectImage(uploaded.publicId);
      if (!cleanup.success && cleanup.reason !== "not_found") {
        console.error("Could not clean up project image after project creation failure:", cleanup.message);
      }
    }
    const mapped = projectUploadError(error);
    if (mapped) return mapped;
    console.error("Project creation failed:", error);
    return NextResponse.json({ success: false, message: "Unable to create project" }, { status: 500 });
  }
}
