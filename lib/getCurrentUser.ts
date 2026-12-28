import { cookies } from "next/headers";
import connectDB from "@/lib/db";
import UserModel from "@/models/User";
import { verifyToken } from "@/lib/auth";

export async function getCurrentUser() {
  try {
    const cookieStore = await cookies();

    const token = cookieStore.get("token")?.value;

    if (!token) {
      return null;
    }

    const payload = await verifyToken(token);

    if (!payload || typeof payload.userId !== "string") {
      return null;
    }

    await connectDB();

    const user = await UserModel.findById(payload.userId)
      .select("-password")
      .lean();

    if (!user) {
      return null;
    }

    return {
      id: user._id.toString(),
      username: user.username,
      email: user.email,
    };

  } catch (error) {
    console.error("Authentication error:", error);
    return null;
  }
}