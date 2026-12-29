import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import UserModel from "@/models/User";
import connectDB from "@/lib/db";
import RegistrationOtpModel from "@/models/RegistrationOtp";
import resend from "@/lib/resend";
import { renderRegistrationOtpEmail } from "@/utils/registrationOtpEmail";
import { createHash, randomInt } from "node:crypto";

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();

    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, message: "Username, email, and password are required" },
        { status: 400 },
      );
    }

    const { username, email, password } = body as Record<string, unknown>;

    if (
      typeof username !== "string" ||
      !username.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return NextResponse.json(
        { success: false, message: "Username, email, and password are required" },
        { status: 400 },
      );
    }

    const normalizedUsername = username.trim();
    const normalizedEmail = email.trim();

    await connectDB();

    const existingUser = await UserModel.findOne({
      $or: [{ username: normalizedUsername }, { email: normalizedEmail }],
    }).select("username email");

    if (existingUser) {
      const field =
        existingUser.username === normalizedUsername ? "Username" : "Email";

      return NextResponse.json(
        { success: false, message: `${field} is already registered` },
        { status: 409 },
      );
    }

    const adminEmail = process.env.ADMIN_EMAIL;
    if (!adminEmail) {
      console.error("Registration OTP failed: ADMIN_EMAIL is not configured");
      return NextResponse.json(
        { success: false, message: "Registration verification is unavailable" },
        { status: 500 },
      );
    }

    const otp = randomInt(0, 1_000_000).toString().padStart(6, "0");
    const passwordHash = await bcrypt.hash(password, 12);
    const otpHash = createHash("sha256").update(otp).digest("hex");

    await RegistrationOtpModel.findOneAndUpdate(
      { email: normalizedEmail },
      {
        username: normalizedUsername,
        email: normalizedEmail,
        password: passwordHash,
        otpHash,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
    );

    const { error } = await resend.emails.send({
      from: "San Station <onboarding@resend.dev>",
      to: adminEmail,
      subject: "San Station registration verification code",
      html: renderRegistrationOtpEmail(otp),
    });

    if (error) {
      await RegistrationOtpModel.deleteOne({ email: normalizedEmail, otpHash });
      console.error("Registration OTP email failed:", error);
      return NextResponse.json(
        { success: false, message: "Unable to send registration verification code" },
        { status: 502 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "A verification code was sent to the administrator email",
      },
      { status: 202 },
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

    console.error("Registration failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to register" },
      { status: 500 },
    );
  }
}
