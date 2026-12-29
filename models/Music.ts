import mongoose, { Model, Schema } from "mongoose";

export interface Music {
  title: string;
  artist?: string;
  audioUrl: string;
  publicId: string;
  coverUrl?: string;
  duration?: number;
}

const musicSchema = new Schema<Music>(
  {
    title: { type: String, required: true },
    artist: { type: String, default: "Unknown Artist" },
    audioUrl: { type: String, required: true },
    publicId: { type: String, required: true },
    coverUrl: { type: String },
    duration: { type: Number, min: 0 },
  },
  { timestamps: true },
);

const MusicModel: Model<Music> =
  mongoose.models.MusicModel || mongoose.model<Music>("MusicModel", musicSchema);

export default MusicModel;
