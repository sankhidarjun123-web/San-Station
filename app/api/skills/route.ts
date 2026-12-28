import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { getCurrentUser } from "@/lib/getCurrentUser";
import SkillModel from "@/models/Skill";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  }

  try {
    const body: unknown = await request.json();
    if (!isRecord(body)) {
      return NextResponse.json({ success: false, message: "Request body must be an object" }, { status: 400 });
    }

    const image = typeof body.image === "string" ? body.image.trim() : "";
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!image || !name) {
      return NextResponse.json({ success: false, message: "Both image and name are required" }, { status: 400 });
    }

    await connectDB();
    const skill = await SkillModel.create({ image, name });
    return NextResponse.json({ success: true, skill }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ success: false, message: "Request body must be valid JSON" }, { status: 400 });
    }
    if (error instanceof Error && (error.name === "ValidationError" || error.name === "CastError")) {
      return NextResponse.json({ success: false, message: error.message }, { status: 400 });
    }
    console.error("Skill creation failed:", error);
    return NextResponse.json({ success: false, message: "Unable to create skill" }, { status: 500 });
  }
}
