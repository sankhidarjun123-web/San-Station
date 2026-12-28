import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import UserModel from "@/models/User";
import connectDB from "@/lib/db";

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

    const hashedPassword = await bcrypt.hash(password, 12);
    await UserModel.create({
      username: normalizedUsername,
      email: normalizedEmail,
      password: hashedPassword,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Registration successful. Please log in.",
      },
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

    console.error("Registration failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to register" },
      { status: 500 },
    );
  }
}
