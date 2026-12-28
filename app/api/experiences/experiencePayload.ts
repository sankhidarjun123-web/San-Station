import type { NextRequest } from "next/server";
import type { Experience } from "@/models/Experience";

const EXPERIENCE_FIELDS = [
  "timeline",
  "company_name",
  "position",
  "description",
  "work_mode",
  "employmentType",
  "attached_documents",
  "technology_learned",
] as const;

export type ExperienceFields = Partial<Omit<Experience, "image">>;

export async function readExperiencePayload(
  request: NextRequest,
): Promise<{ fields: ExperienceFields; image?: File }> {
  if (request.headers.get("content-type")?.includes("multipart/form-data")) {
    const formData = await request.formData();
    const fields: Record<string, unknown> = {};
    let image: File | undefined;

    for (const [key, value] of formData.entries()) {
      if (key === "image") {
        if (value instanceof File && value.size > 0) image = value;
        continue;
      }
      if (!(EXPERIENCE_FIELDS as readonly string[]).includes(key)) continue;
      if (["timeline", "technology_learned", "attached_documents"].includes(key) && typeof value === "string") {
        try {
          fields[key] = JSON.parse(value) as unknown;
        } catch {
          throw new Error(`${key} must contain valid JSON`);
        }
      } else {
        fields[key] = value;
      }
    }

    return { fields: fields as ExperienceFields, image };
  }

  const body: unknown = await request.json();
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new Error("Request body must be a JSON object");
  }

  const fields: Record<string, unknown> = {};
  for (const key of EXPERIENCE_FIELDS) {
    if (key in body) fields[key] = (body as Record<string, unknown>)[key];
  }
  return { fields: fields as ExperienceFields };
}

export function experiencePayloadError(error: unknown): Response | null {
  if (!(error instanceof Error)) return null;
  if (error.message.startsWith("Unsupported file type")) {
    return Response.json({ success: false, message: "Experience image must be a JPEG, PNG, WebP, or GIF" }, { status: 400 });
  }
  if (error.message.includes("limit") || error.message.includes("empty file")) {
    return Response.json({ success: false, message: error.message }, { status: 413 });
  }
  if (error.message.includes("must contain valid JSON") || error.message.includes("must be a JSON object")) {
    return Response.json({ success: false, message: error.message }, { status: 400 });
  }
  if (error instanceof SyntaxError) {
    return Response.json({ success: false, message: "Request body must contain valid JSON" }, { status: 400 });
  }
  if (error.name === "ValidationError" || error.name === "CastError") {
    return Response.json({ success: false, message: error.message }, { status: 400 });
  }
  return null;
}
