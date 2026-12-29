export interface OwnerInfoPanelData {
  full_name: string;
  description: string;
  position: string;
  location: string;
  university: {
    name: string;
    cgpa: string;
    timeline: {
      startDate: string;
      endDate: string | null;
      isCurrent: boolean;
    };
  };
  profile_images: Array<{ public_id: string; file_url: string }>;
  interests: Array<{ interest: string; image: string }>;
  github_link: string;
  linkedin_link: string;
  email: string;
  contact_no: string;
  leetcode_url: string;
  resume?: { public_id: string; file_url: string; file_name?: string };
}

export interface ProjectPanelData {
  _id: string;
  name: string;
  description: string;
  image: { public_id: string; file_url: string };
  tech_stack: Array<{ images: string; tech: string }>;
  short_description: string;
  timeline: { startDate: string; endDate: string | null; isCurrent: boolean };
  github_url: string;
  live_url: string;
}

export interface SkillPanelData {
  _id: string;
  image: string;
  name: string;
}

export interface ExperiencePanelData {
  _id: string;
  timeline: { startDate: string; endDate: string | null; isCurrent: boolean };
  company_name: string;
  position: string;
  description: string;
  work_mode: "remote" | "on-site" | "hybrid";
  employmentType: "full-time" | "part-time" | "internship";
  image: { public_id: string; file_url: string };
  attached_documents?: { public_id: string; file_url: string };
  technology_learned: Array<{ images: string; tech: string }>;
}

export interface MusicPanelData {
  _id: string;
  title: string;
  artist: string;
  audioUrl: string;
  publicId: string;
  coverUrl?: string;
  duration?: number;
}
