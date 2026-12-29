import mongoose, { Model, Schema } from "mongoose";

export interface RegistrationOtp {
  username: string;
  email: string;
  password: string;
  otpHash: string;
  expiresAt: Date;
}

const registrationOtpSchema = new Schema<RegistrationOtp>(
  {
    username: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    otpHash: { type: String, required: true },
    expiresAt: { type: Date, required: true, expires: 0 },
  },
  { timestamps: true },
);

const RegistrationOtpModel: Model<RegistrationOtp> =
  mongoose.models.RegistrationOtpModel ||
  mongoose.model<RegistrationOtp>("RegistrationOtpModel", registrationOtpSchema);

export default RegistrationOtpModel;
