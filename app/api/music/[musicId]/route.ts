import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { getCurrentUser } from "@/lib/getCurrentUser";
import MusicModel from "@/models/Music";
import { deleteMusic } from "@/utils/storage";

type MusicRouteContext = { params: Promise<{ musicId: string }> };

export async function DELETE(_request: NextRequest, { params }: MusicRouteContext) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  }

  const { musicId } = await params;
  if (!mongoose.isValidObjectId(musicId)) {
    return NextResponse.json({ success: false, message: "Invalid music ID" }, { status: 400 });
  }

  try {
    await connectDB();
    const music = await MusicModel.findByIdAndDelete(musicId).select("publicId").lean();
    if (!music) {
      return NextResponse.json({ success: false, message: "Music not found" }, { status: 404 });
    }

    const cloudinaryResult = await deleteMusic(music.publicId);
    if (!cloudinaryResult.success && cloudinaryResult.reason !== "not_found") {
      return NextResponse.json({
        success: false,
        message: "Music was deleted from the database, but Cloudinary audio deletion failed",
        publicId: music.publicId,
        cleanupMessage: cloudinaryResult.message,
      }, { status: 502 });
    }

    return NextResponse.json({ success: true, message: "Music and audio deleted" });
  } catch (error: unknown) {
    console.error("Music deletion failed:", error);
    return NextResponse.json({ success: false, message: "Unable to delete music" }, { status: 500 });
  }
}
