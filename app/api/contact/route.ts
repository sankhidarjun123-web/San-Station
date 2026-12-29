import { NextRequest, NextResponse } from "next/server";
import resend from "@/lib/resend";
import { renderContactEmail } from "@/utils/contactEmail";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    if (!isRecord(body)) {
      return NextResponse.json(
        { success: false, message: "Name, email, and message are required" },
        { status: 400 },
      );
    }

    const { name, email, subject, message } = body;
    if (
      typeof name !== "string" || name.trim().length < 2 || name.trim().length > 120 ||
      typeof email !== "string" || email.trim().length > 254 || !/^\S+@\S+\.\S+$/.test(email.trim()) ||
      typeof subject !== "string" || subject.trim().length < 2 || subject.trim().length > 160 ||
      typeof message !== "string" || message.trim().length < 10 || message.trim().length > 10_000
    ) {
      return NextResponse.json(
        { success: false, message: "Please provide a valid name, email, subject, and message (10 to 10,000 characters)" },
        { status: 400 },
      );
    }

    const adminEmail = process.env.ADMIN_EMAIL;
    if (!adminEmail) {
      console.error("Contact email failed: ADMIN_EMAIL is not configured");
      return NextResponse.json(
        { success: false, message: "The contact form is temporarily unavailable" },
        { status: 500 },
      );
    }

    const details = { name: name.trim(), email: email.trim(), subject: subject.trim(), message: message.trim() };
    const { error } = await resend.emails.send({
      from: "San Station <onboarding@resend.dev>",
      to: adminEmail,
      replyTo: details.email,
      subject: "Let's Connect — A new message from your portfolio",
      html: renderContactEmail(details),
    });

    if (error) {
      console.error("Contact email delivery failed:", error);
      return NextResponse.json(
        { success: false, message: "Unable to send your message. Please try again." },
        { status: 502 },
      );
    }

    return NextResponse.json({ success: true, message: "Message sent successfully" });
  } catch (error: unknown) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { success: false, message: "Request body must be valid JSON" },
        { status: 400 },
      );
    }
    console.error("Contact request failed:", error);
    return NextResponse.json(
      { success: false, message: "Unable to send your message. Please try again." },
      { status: 500 },
    );
  }
}
