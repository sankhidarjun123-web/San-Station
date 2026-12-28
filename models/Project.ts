import mongoose, { Model, Schema } from "mongoose";

export interface ProjectTechStackItem {
  images: string;
  tech: string;
}

export interface ProjectImage {
  public_id: string;
  file_url: string;
}

export interface Project {
  name: string;
  description: string;
  image: ProjectImage;
  tech_stack: ProjectTechStackItem[];
  short_description: string;
  timeline: {
    startDate: Date;
    endDate: Date | null;
    isCurrent: boolean;
  };
  github_url: string;
  live_url: string;
}

const projectImageSchema = new Schema<ProjectImage>(
  {
    public_id: { type: String, required: true },
    file_url: { type: String, required: true },
  },
  { _id: false },
);

const projectSchema = new Schema<Project>(
  {
    name: { type: String, required: true },
    description: { type: String, maxLength: 500, required: true },
    image: { type: projectImageSchema, required: true },
    tech_stack: [
      {
        images: { type: String, required: true },
        tech: { type: String, required: true },
      },
    ],
    short_description: { type: String, maxLength: 50, required: true },
    timeline: {
      startDate: { type: Date, required: true },
      endDate: { type: Date, default: null },
      isCurrent: { type: Boolean, default: false },
    },
    github_url: { type: String, required: true },
    live_url: { type: String },
  },
  { timestamps: true },
);

const ProjectModel: Model<Project> =
  mongoose.models.ProjectModel ||
  mongoose.model<Project>("ProjectModel", projectSchema);

export default ProjectModel;
