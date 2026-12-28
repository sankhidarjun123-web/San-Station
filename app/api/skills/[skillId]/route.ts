import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { getCurrentUser } from "@/lib/getCurrentUser";
import SkillModel from "@/models/Skill";

type SkillRouteContext = { params: Promise<{ skillId: string }> };

export async function DELETE(_request: NextRequest, { params }: SkillRouteContext) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
  }

  const { skillId } = await params;
  if (!mongoose.isValidObjectId(skillId)) {
    return NextResponse.json({ success: false, message: "Invalid skill ID" }, { status: 400 });
  }

  try {
    await connectDB();
    const skill = await SkillModel.findByIdAndDelete(skillId).lean();
    if (!skill) {
      return NextResponse.json({ success: false, message: "Skill not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, skill, message: "Skill deleted" });
  } catch (error: unknown) {
    console.error("Skill deletion failed:", error);
    return NextResponse.json({ success: false, message: "Unable to delete skill" }, { status: 500 });
  }
}
