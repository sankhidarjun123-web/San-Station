import type { UploadApiResponse } from "cloudinary";

export type StorageInput = File | Buffer;

export interface StoredAsset {
  url: string;
  publicId: string;
  resourceType: UploadApiResponse["resource_type"];
  duration?: number;
  bytes?: number;
  format?: string;
}

export type DeleteResult =
  | { success: true; publicId: string; message: "Asset deleted" }
  | {
      success: false;
      publicId: string;
      reason: "not_found" | "failed" | "invalid_public_id";
      message: string;
    };
