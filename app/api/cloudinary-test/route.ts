
import { NextResponse } from "next/server";
import cloudinary from "@/lib/cloudinary";

export async function POST() {
  try {
    const result = await cloudinary.uploader.upload(
      "https://res.cloudinary.com/demo/image/upload/sample.jpg",
      {
        folder: "test",
        resource_type: "image",
      }
    );

    return NextResponse.json({
      success: true,
      message: "Cloudinary upload successful!",
      publicId: result.public_id,
      url: result.secure_url,
    });
  } catch (error: unknown) {
    console.error("Full Cloudinary error:");
    console.dir(error, { depth: null });

    let details: Record<string, unknown> = {};

    if (error instanceof Error) {
      details = {
        name: error.name,
        message: error.message,
        stack: error.stack,
      };
    } else if (typeof error === "object" && error !== null) {
      const errorObject = error as Record<string, unknown>;

      for (const key of Object.getOwnPropertyNames(error)) {
        details[key] = errorObject[key];
      }
    } else {
      details = { value: error };
    }

    return NextResponse.json(
      {
        success: false,
        message: "Cloudinary upload failed",
        details,
      },
      { status: 500 }
    );
  }
}
