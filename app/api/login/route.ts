import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import UserModel from "@/models/User";
import connectDB from "@/lib/db";
import { generateToken } from "@/lib/auth";

export async function POST(request: NextRequest) {
    try {
        const body: unknown = await request.json();

        if (!body || typeof body !== "object") {
            return NextResponse.json(
                { success: false, message: "Email and password are required" },
                { status: 400 },
            );
        }

        const { email, password } = body as Record<string, unknown>;

        if (
            typeof email !== "string" ||
            !email.trim() ||
            typeof password !== "string" ||
            !password
        ) {
            return NextResponse.json(
                { success: false, message: "Email and password are required" },
                { status: 400 },
            );
        }

        await connectDB();

        const user = await UserModel.findOne({ email: email.trim() }).select(
            "+password",
        );

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return NextResponse.json(
                { success: false, message: "Invalid email or password" },
                { status: 401 },
            );
        }

        const token = await generateToken(user._id.toString());

        const response = NextResponse.json({
            success: true,
            message: "Login successful",
            user: {
                id: user._id.toString(),
                username: user.username,
                email: user.email,
            },
        });

        response.cookies.set("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: 60 * 60 * 24,
        });

        return response;
    } catch (error: unknown) {
        console.error("Login failed:", error);

        return NextResponse.json(
            { success: false, message: "Unable to log in" },
            { status: 500 },
        );
    }
}
