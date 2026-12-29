import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { getCurrentUser } from "@/lib/getCurrentUser";
import OwnerInfoModel from "@/models/OwnerInfo";

const editableFields = [
  "full_name",
  "description",
  "position",
  "location",
  "interests",
  "github_link",
  "linkedin_link",
  "email",
  "contact_no",
  "leetcode_url",
] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
    }

    const body: unknown = await request.json();
    if (!isRecord(body)) {
      return NextResponse.json({ success: false, message: "Request body must be an object" }, { status: 400 });
    }

    const updates: Record<string, unknown> = {};
    for (const key of editableFields) {
      if (!Object.hasOwn(body, key)) continue;
      if (key === "interests") {
        const interests = body.interests;
        if (!Array.isArray(interests) || interests.some((item) => !isRecord(item) || typeof item.interest !== "string" || typeof item.image !== "string")) {
          return NextResponse.json({ success: false, message: "interests must be an array of objects with string interest and image fields" }, { status: 400 });
        }
      }
      updates[key] = body[key];
    }

    if (Object.hasOwn(body, "university")) {
      const university = body.university;
      if (!isRecord(university)) {
        return NextResponse.json({ success: false, message: "university must be an object" }, { status: 400 });
      }
      for (const key of ["name", "cgpa"] as const) {
        if (Object.hasOwn(university, key)) updates[`university.${key}`] = university[key];
      }
      if (Object.hasOwn(university, "timeline")) {
        const timeline = university.timeline;
        if (!isRecord(timeline)) {
          return NextResponse.json({ success: false, message: "university.timeline must be an object" }, { status: 400 });
        }
        for (const key of ["startDate", "endDate", "isCurrent"] as const) {
          if (Object.hasOwn(timeline, key)) updates[`university.timeline.${key}`] = timeline[key];
        }
      }
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ success: false, message: "No editable owner fields were provided" }, { status: 400 });
    }

    await connectDB();
    const owner = await OwnerInfoModel.findOneAndUpdate(
      {},
      { $set: updates },
      { new: true, runValidators: true },
    ).lean();

    if (!owner) {
      return NextResponse.json({ success: false, message: "Owner information has not been created yet" }, { status: 404 });
    }

    return NextResponse.json({ success: true, owner, message: "Owner informations updated successfully" });
  } catch (error: unknown) {
    if (error instanceof SyntaxError) {
      return NextResponse.json({ success: false, message: "Request body must be valid JSON" }, { status: 400 });
    }
    if (error instanceof Error && (error.name === "ValidationError" || error.name === "CastError")) {
      return NextResponse.json({ success: false, message: error.message }, { status: 400 });
    }
    console.error("Owner update failed:", error);
    return NextResponse.json({ success: false, message: "Unable to update owner information" }, { status: 500 });
  }
}
