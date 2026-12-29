import "server-only";

import cloudinary from "@/lib/cloudinary";
import { STORAGE_FOLDERS, type StorageCategory } from "./folders";
import type { DeleteResult } from "./types";

async function remove(publicId: string, category: StorageCategory): Promise<DeleteResult> {
  const folder = STORAGE_FOLDERS[category];
  if (!publicId.startsWith(`${folder}/`) || publicId.length === folder.length + 1) {
    return {
      success: false,
      publicId,
      reason: "invalid_public_id",
      message: `Public ID must belong to the ${folder} folder`,
    };
  }

  try {
    const resourceTypes = category === "music"
      ? ["video"] as const
      : category === "attachment"
      ? ["image", "video", "raw"] as const
      : category === "resume"
        ? ["raw"] as const
        : ["image"] as const;
    let notFound = true;
    for (const resourceType of resourceTypes) {
      const result = await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
      if (result.result === "ok") {
        return { success: true, publicId, message: "Asset deleted" };
      }
      if (result.result !== "not found") notFound = false;
    }
    if (notFound) return { success: false, publicId, reason: "not_found", message: "Asset was not found" };
    return { success: false, publicId, reason: "failed", message: "Cloudinary could not delete the asset" };
  } catch (error: unknown) {
    return {
      success: false,
      publicId,
      reason: "failed",
      message: error instanceof Error ? error.message : "Cloudinary deletion failed",
    };
  }
}

export const deleteProfileImage = (publicId: string) => remove(publicId, "profileImage");
export const deleteProjectImage = (publicId: string) => remove(publicId, "projectImage");
export const deleteExperienceImage = (publicId: string) => remove(publicId, "experienceImage");
export const deleteSkillImage = (publicId: string) => remove(publicId, "skillImage");
export const deletePostImage = (publicId: string) => remove(publicId, "postImage");
export const deleteAttachment = (publicId: string) => remove(publicId, "attachment");
export const deleteResume = (publicId: string) => remove(publicId, "resume");
export const deleteMusic = (publicId: string) => remove(publicId, "music");
