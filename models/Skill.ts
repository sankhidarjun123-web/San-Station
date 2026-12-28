import mongoose, { Model, Schema } from "mongoose";

export interface Skill {
  image: string;
  name: string;
}

const skillSchema = new Schema<Skill>(
  {
    image: { type: String, required: true },
    name: { type: String, required: true },
  },
  { timestamps: true },
);

const SkillModel: Model<Skill> =
  mongoose.models.SkillModel || mongoose.model<Skill>("SkillModel", skillSchema);

export default SkillModel;
