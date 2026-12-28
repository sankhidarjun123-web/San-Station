import mongoose, { Model, Schema } from "mongoose";

export interface ExperienceTimeline {
  startDate: Date;
  endDate: Date | null;
  isCurrent: boolean;
}

export interface ExperienceImage {
  public_id: string;
  file_url: string;
}

export interface ExperienceTechnology {
  images: string;
  tech: string;
}

export type ExperienceWorkMode = "remote" | "on-site" | "hybrid";
export type ExperienceEmploymentType =
  | "full-time"
  | "part-time"
  | "internship";

export interface Experience {
  timeline: ExperienceTimeline;
  company_name: string;
  position: string;
  description: string;
  work_mode: ExperienceWorkMode;
  employmentType: ExperienceEmploymentType;
  image: ExperienceImage;
  attached_documents?: ExperienceImage;
  technology_learned: ExperienceTechnology[];
}

const timelineSchema = new Schema<ExperienceTimeline>(
  {
    startDate: { type: Date, required: true },
    endDate: { type: Date, default: null },
    isCurrent: { type: Boolean, default: false },
  },
  { _id: false },
);

const imageSchema = new Schema<ExperienceImage>(
  {
    public_id: { type: String, required: true },
    file_url: { type: String, required: true },
  },
  { _id: false },
);

const experienceSchema = new Schema<Experience>(
  {
    timeline: { type: timelineSchema, required: true },
    company_name: { type: String, required: true },
    position: { type: String, required: true },
    description: { type: String, maxlength: 2000, required: true },
    work_mode: {
      type: String,
      enum: ["remote", "on-site", "hybrid"],
      required: true,
    },
    employmentType: {
      type: String,
      enum: ["full-time", "part-time", "internship"],
      required: true,
    },
    image: { type: imageSchema, required: true },
    attached_documents: { type: imageSchema, required: false },
    technology_learned: [
      {
        images: { type: String, required: true },
        tech: { type: String, required: true },
      },
    ],
  },
  { timestamps: true },
);

const ExperienceModel: Model<Experience> =
  mongoose.models.ExperienceModel ||
  mongoose.model<Experience>("ExperienceModel", experienceSchema);

export default ExperienceModel;
