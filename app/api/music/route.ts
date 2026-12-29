import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { getCurrentUser } from "@/lib/getCurrentUser";
import MusicModel from "@/models/Music";
import { deleteMusic, uploadMusic } from "@/utils/storage";

export async function GET() {
  try {
    await connectDB();
    const records = await MusicModel.find({})
      .select("title artist audioUrl coverUrl duration")
      .sort({ createdAt: -1 })
      .lean();
    const music = records.map((track) => ({
      id: track._id.toString(),
      title: track.title,
      artist: track.artist ?? "Unknown Artist",
      audioUrl: track.audioUrl,
      ...(track.coverUrl ? { coverUrl: track.coverUrl } : {}),
      ...(typeof track.duration === "number" ? { duration: track.duration } : {}),
    }));

    return NextResponse.json(
      { success: true, music },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error: unknown) {
    console.error("Music list failed:", error);
    return NextResponse.json({ success: false, message: "Unable to load music" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  }

  let uploaded: Awaited<ReturnType<typeof uploadMusic>> | undefined;
  let saved = false;
  try {
    if (!request.headers.get("content-type")?.includes("multipart/form-data")) {
      return NextResponse.json(
        { success: false, message: "Content-Type must be multipart/form-data" },
        { status: 400 },
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const titleValue = formData.get("title");
    const artistValue = formData.get("artist");
    const coverUrlValue = formData.get("coverUrl");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: "An audio file is required in the 'file' field" },
        { status: 400 },
      );
    }
    if (typeof titleValue !== "string" || !titleValue.trim()) {
      return NextResponse.json(
        { success: false, message: "A title is required" },
        { status: 400 },
      );
    }
    if (artistValue !== null && typeof artistValue !== "string") {
      return NextResponse.json(
        { success: false, message: "Artist must be a string" },
        { status: 400 },
      );
    }
    if (coverUrlValue !== null && typeof coverUrlValue !== "string") {
      return NextResponse.json(
        { success: false, message: "Cover URL must be a string" },
        { status: 400 },
      );
    }

    const title = titleValue.trim();
    const artist = typeof artistValue === "string" && artistValue.trim()
      ? artistValue.trim()
      : "Unknown Artist";
    const coverUrl = typeof coverUrlValue === "string" ? coverUrlValue.trim() : "";

    uploaded = await uploadMusic(file);
    await connectDB();
    const music = await MusicModel.create({
      title,
      artist,
      audioUrl: uploaded.url,
      publicId: uploaded.publicId,
      ...(coverUrl ? { coverUrl } : {}),
      ...(typeof uploaded.duration === "number" ? { duration: uploaded.duration } : {}),
    });
    saved = true;

    return NextResponse.json({ success: true, music }, { status: 201 });
  } catch (error: unknown) {
    if (uploaded && !saved) {
      const cleanup = await deleteMusic(uploaded.publicId);
      if (!cleanup.success && cleanup.reason !== "not_found") {
        console.error("Could not clean up uploaded music after database failure:", cleanup.message);
      }
    }
    if (error instanceof Error && error.message.startsWith("Unsupported file type")) {
      return NextResponse.json(
        { success: false, message: "The uploaded file must be a supported audio format" },
        { status: 400 },
      );
    }
    if (error instanceof Error && (error.message.includes("limit") || error.message.includes("empty file"))) {
      return NextResponse.json({ success: false, message: error.message }, { status: 413 });
    }
    if (error instanceof Error && (error.name === "ValidationError" || error.name === "CastError")) {
      return NextResponse.json({ success: false, message: error.message }, { status: 400 });
    }
    console.error("Music creation failed:", error);
    return NextResponse.json({ success: false, message: "Unable to create music" }, { status: 500 });
  }
}
