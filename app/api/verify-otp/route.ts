import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import RegistrationOtpModel from "@/models/RegistrationOtp";
import UserModel from "@/models/User";

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { success: false, message: "Email and verification code are required" },
        { status: 400 },
      );
    }

    const { email, otp } = body as Record<string, unknown>;
    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof otp !== "string" ||
      !/^\d{6}$/.test(otp)
    ) {
      return NextResponse.json(
        { success: false, message: "A valid email and six-digit verification code are required" },
        { status: 400 },
      );
    }

    await connectDB();
    const normalizedEmail = email.trim();
    const pending = await RegistrationOtpModel.findOne({ email: normalizedEmail });
    if (!pending || pending.expiresAt.getTime() <= Date.now()) {
      if (pending) await RegistrationOtpModel.deleteOne({ _id: pending._id });
      return NextResponse.json(
        { success: false, message: "Verification code is invalid or expired" },
        { status: 400 },
      );
    }

    const submittedHash = createHash("sha256").update(otp).digest("hex");
    if (submittedHash !== pending.otpHash) {
      return NextResponse.json(
        { success: false, message: "Verification code is invalid or expired" },
        { status: 400 },
      );
    }

    await UserModel.create({
      username: pending.username,
      email: pending.email,
      password: pending.password,
    });
    await RegistrationOtpModel.deleteOne({ _id: pending._id });

    return NextResponse.json(
      { success: true, message: "Registration verified successfully. You can now log in." },
      { status: 201 },
    );
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return NextResponse.json(
        { success: false, message: "Username or email is already registered" },
        { status: 409 },
      );
    }
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { success: false, message: "Request body must be valid JSON" },
        { status: 400 },
      );
    }
    console.error("OTP verification failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to verify registration" },
      { status: 500 },
    );
  }
}
