export const STORAGE_FOLDERS = {
  profileImage: "my-app/profile-images",
  projectImage: "my-app/project-images",
  experienceImage: "my-app/experience-images",
  skillImage: "my-app/skill-images",
  postImage: "my-app/post-images",
  music: "portfolio/music",
  attachment: "my-app/attachments",
  resume: "my-app/resumes",
} as const;

export type StorageCategory = keyof typeof STORAGE_FOLDERS;

export const STORAGE_LIMITS = {
  image: 10 * 1024 * 1024,
  video: 100 * 1024 * 1024,
  music: 100 * 1024 * 1024,
  attachment: 25 * 1024 * 1024,
  resume: 25 * 1024 * 1024,
} as const;

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
export const ATTACHMENT_TYPES = [
  ...IMAGE_TYPES,
  "image/svg+xml",
  "video/mp4",
  "video/webm",
  "application/pdf",
  "text/plain",
  "application/zip",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
];

export const RESUME_TYPES = ["application/pdf"];
export const MUSIC_TYPES = [
  "audio/aac",
  "audio/flac",
  "audio/mp4",
  "audio/m4a",
  "audio/mpeg",
  "audio/mp3",
  "audio/ogg",
  "audio/opus",
  "audio/wav",
  "audio/webm",
  "audio/x-m4a",
  "audio/x-wav",
];
