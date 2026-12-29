import "server-only";

import type { UploadApiErrorResponse, UploadApiResponse } from "cloudinary";
import cloudinary from "@/lib/cloudinary";
import {
  ATTACHMENT_TYPES,
  IMAGE_TYPES,
  MUSIC_TYPES,
  RESUME_TYPES,
  STORAGE_FOLDERS,
  STORAGE_LIMITS,
  type StorageCategory,
} from "./folders";
import type { StorageInput, StoredAsset } from "./types";

function fileDetails(file: StorageInput): { mimeType: string; size: number } {
  if (Buffer.isBuffer(file)) {
    return { mimeType: inferMimeType(file), size: file.byteLength };
  }

  return {
    mimeType: file.type,
    size: file.size,
  };
}

function inferMimeType(buffer: Buffer): string {
  if (buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "image/jpeg";
  if (buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return "image/png";
  if (buffer.toString("ascii", 0, 6).match(/^GIF8[79]a$/)) return "image/gif";
  if (buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  if (buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WAVE") return "audio/wav";
  if (buffer.toString("ascii", 0, 3) === "ID3" || (buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0)) return "audio/mpeg";
  if (buffer.toString("ascii", 0, 4) === "fLaC") return "audio/flac";
  if (buffer.toString("ascii", 0, 4) === "OggS") return "audio/ogg";
  if (buffer.toString("ascii", 4, 8) === "ftyp") {
    const brand = buffer.toString("ascii", 8, 12);
    if (["M4A ", "M4B ", "F4A ", "F4B ", "mp4a"].includes(brand)) return "audio/mp4";
    return "video/mp4";
  }
  if (buffer.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]))) return "video/webm";
  if (buffer.toString("ascii", 0, 5) === "%PDF-") return "application/pdf";
  if (buffer.subarray(0, 4).equals(Buffer.from([0x50, 0x4b, 0x03, 0x04]))) return "application/zip";
  if (!buffer.includes(0)) return "text/plain";
  return "application/octet-stream";
}

async function toBuffer(file: StorageInput): Promise<Buffer> {
  return Buffer.isBuffer(file) ? file : Buffer.from(await file.arrayBuffer());
}

function resourceType(mimeType: string): "image" | "video" | "raw" {
  if (mimeType.startsWith("image/")) return "image";
  if (mimeType.startsWith("video/")) return "video";
  return "raw";
}


async function upload(
  file: StorageInput,
  category: StorageCategory
): Promise<StoredAsset> {
  const isImageCategory = category !== "attachment" && category !== "resume" && category !== "music";
  const details = fileDetails(file);
  const mimeType = details.mimeType;

  const allowedTypes =
    category === "music"
      ? MUSIC_TYPES
      : category === "resume"
        ? RESUME_TYPES
        : isImageCategory
          ? IMAGE_TYPES
          : ATTACHMENT_TYPES;

  const maximumSize =
    category === "music"
      ? STORAGE_LIMITS.music
      : category === "resume"
        ? STORAGE_LIMITS.resume
        : isImageCategory
          ? STORAGE_LIMITS.image
          : mimeType.startsWith("video/")
            ? STORAGE_LIMITS.video
            : STORAGE_LIMITS.attachment;

  if (!allowedTypes.includes(mimeType)) {
    throw new Error(
      `Unsupported file type for ${category}: ${mimeType || "unknown"}`
    );
  }

  if (details.size === 0) {
    throw new Error("Cannot upload an empty file");
  }

  if (details.size > maximumSize) {
    throw new Error(
      `File exceeds the ${Math.floor(maximumSize / (1024 * 1024))} MB limit`
    );
  }

  const type = category === "music" ? "video" : resourceType(mimeType);
  const buffer = await toBuffer(file);

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: STORAGE_FOLDERS[category],
        resource_type: type,
        secure: true,

        ...(category === "resume"
          ? {
            access_mode: "public" as const,
            type: "upload" as const,
            resource_type: "raw" as const,
            use_filename: true,
            unique_filename: true,
            filename_override: "resume.pdf",
            flags: "attachment:false",
          }
          : {}),
      },
      (error?: UploadApiErrorResponse, result?: UploadApiResponse) => {
        if (error || !result) {
          reject(new Error(error?.message ?? "Cloudinary upload failed"));
          return;
        }

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          resourceType: result.resource_type,
          ...(typeof result.duration === "number" ? { duration: result.duration } : {}),
          ...(typeof result.bytes === "number" ? { bytes: result.bytes } : {}),
          ...(typeof result.format === "string" ? { format: result.format } : {}),
        });
      }
    );

    stream.end(buffer);
  });
}

export const uploadProfileImage = (file: StorageInput) => upload(file, "profileImage");
export const uploadProjectImage = (file: StorageInput) => upload(file, "projectImage");
export const uploadExperienceImage = (file: StorageInput) => upload(file, "experienceImage");
export const uploadSkillImage = (file: StorageInput) => upload(file, "skillImage");
export const uploadPostImage = (file: StorageInput) => upload(file, "postImage");
export const uploadAttachment = (file: StorageInput) => upload(file, "attachment");
export const uploadResume = (file: StorageInput) => upload(file, "resume");
export const uploadMusic = (file: StorageInput) => upload(file, "music");
