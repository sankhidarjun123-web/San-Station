import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { getCurrentUser } from "@/lib/getCurrentUser";
import ExperienceModel, { type Experience } from "@/models/Experience";
import { deleteExperienceImage, uploadExperienceImage } from "@/utils/storage";
import { experiencePayloadError, readExperiencePayload } from "./experiencePayload";

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  }

  let uploaded: Awaited<ReturnType<typeof uploadExperienceImage>> | undefined;
  let saved = false;
  try {
    const { fields, image } = await readExperiencePayload(request);
    if (!image) {
      return NextResponse.json({ success: false, message: "An experience image file is required in the 'image' field" }, { status: 400 });
    }

    uploaded = await uploadExperienceImage(image);
    await connectDB();
    const experience = await ExperienceModel.create({
      ...fields,
      image: { public_id: uploaded.publicId, file_url: uploaded.url },
    } as Experience);
    saved = true;
    return NextResponse.json({ success: true, experience }, { status: 201 });
  } catch (error: unknown) {
    if (uploaded && !saved) {
      const cleanup = await deleteExperienceImage(uploaded.publicId);
      if (!cleanup.success && cleanup.reason !== "not_found") {
        console.error("Could not clean up experience image after creation failure:", cleanup.message);
      }
    }
    const mapped = experiencePayloadError(error);
    if (mapped) return mapped;
    console.error("Experience creation failed:", error);
    return NextResponse.json({ success: false, message: "Unable to create experience" }, { status: 500 });
  }
}
