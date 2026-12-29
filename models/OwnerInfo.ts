import mongoose, { Model, Schema } from "mongoose";

export interface OwnerTimeline {
  startDate: Date;
  endDate: Date | null;
  isCurrent: boolean;
}

export interface OwnerProfileImage {
  public_id: string;
  file_url: string;
}

export interface OwnerUniversity {
  name: string;
  timeline: OwnerTimeline;
  cgpa: string;
}

export interface OwnerFile {
  public_id: string;
  file_url: string;
  file_name?: string;
}

export interface OwnerInterest {
  image: string;
  interest: string;
}

export interface OwnerInfo {
  full_name: string;
  description: string;
  university: OwnerUniversity;
  position: string;
  location: string;
  profile_images: OwnerProfileImage[];
  interests: OwnerInterest[];
  github_link: string;
  linkedin_link: string;
  resume?: OwnerFile;
  email: string;
  contact_no: string;
  leetcode_url: string;
}

const timelineSchema = new Schema<OwnerTimeline>(
  {
    startDate: { type: Date, required: true },
    endDate: { type: Date, default: null },
    isCurrent: { type: Boolean, default: false },
  },
  { _id: false },
);

const fileSchema = new Schema<OwnerFile>(
  {
    public_id: { type: String, required: true },
    file_url: { type: String, required: true },
    file_name: { type: String },
  },
  { _id: false },
);

const interestSchema = new Schema<OwnerInterest>(
  {
    image: { type: String, required: true },
    interest: { type: String, required: true },
  },
  { _id: false },
);

const ownerInfoSchema = new Schema<OwnerInfo>(
  {
    full_name: { type: String, required: true },
    description: { type: String, maxlength: 10000, required: true },
    university: {
      name: { type: String, required: true },
      timeline: { type: timelineSchema, required: true },
      cgpa: { type: String, required: true },
    },
    position: { type: String, required: true },
    location: { type: String, required: true },
    profile_images: { type: [fileSchema], default: [] },
    interests: { type: [interestSchema], default: [] },
    github_link: { type: String, required: true },
    linkedin_link: { type: String, required: true },
    resume: { type: fileSchema, default: undefined },
    email: {
      type: String,
      required: true,
      match: [
        /^\S+@\S+\.\S+$/,
        "Email address format invalid!",
      ],
    },
    contact_no: {
      type: String,
      required: true,
      match: [
        /^\+[1-9]\d{7,14}$/,
        "Contact number must include an international country code and contain 8 to 15 digits after the + sign.",
      ],
    },
    leetcode_url: { type: String, required: true },
  },
  { timestamps: true },
);

const cachedOwnerInfoModel = mongoose.models.OwnerInfoModel as Model<OwnerInfo> | undefined;
const cachedInterestsSchema = cachedOwnerInfoModel?.schema.path("interests") as
  | (mongoose.Schema.Types.DocumentArray & { schema?: Schema })
  | undefined;

// Next.js hot reload can keep a compiled Mongoose model around after its schema
// changes. Drop that stale model when it still expects the former file object.
if (cachedOwnerInfoModel && cachedInterestsSchema?.schema?.path("image")?.instance !== "String") {
  mongoose.deleteModel("OwnerInfoModel");
}

const OwnerInfoModel: Model<OwnerInfo> =
  mongoose.models.OwnerInfoModel ||
  mongoose.model<OwnerInfo>("OwnerInfoModel", ownerInfoSchema);

export default OwnerInfoModel;
