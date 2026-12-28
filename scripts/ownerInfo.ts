import { createRequire } from "node:module";
import mongoose from "mongoose";

const require = createRequire(import.meta.url);
const { loadEnvConfig } = require("@next/env") as typeof import("@next/env");

const description =
  "I am a software developer specializing in full-stack and application development. I enjoy building complete software solutions, from designing intuitive user interfaces and developing robust backend systems to managing databases, integrating services, and deploying applications. My approach combines engineering fundamentals with practical problem-solving, allowing me to take projects from an initial idea to a functional, deployed product. I am continuously exploring new technologies and improving my ability to build scalable, maintainable, and user-focused applications.";

async function main(): Promise<void> {
  loadEnvConfig(process.cwd());

  const leetcodeUrl = "https://leetcode.com/u/ArjunSankhi_13/";
  const [{ default: connectDB }, { default: OwnerInfoModel }] = await Promise.all([
    // @ts-expect-error Native Node TypeScript execution requires explicit .ts extensions.
    import("../lib/db.ts"),
    // @ts-expect-error Native Node TypeScript execution requires explicit .ts extensions.
    import("../models/OwnerInfo.ts"),
  ]);

  try {
    await connectDB();

    const existing = await OwnerInfoModel.findOne({}).select("_id").lean();
    if (existing) {
      console.log("OwnerInfo record already exists; database was not modified.");
      return;
    }

    const owner = new OwnerInfoModel({
      full_name: "Arjun Sankhi",
      description,
      university: {
        name: "JECRC University",
        cgpa: "8.80",
        timeline: {
          startDate: new Date("2023-01-01T00:00:00.000Z"),
          endDate: null,
          isCurrent: true,
        },
      },
      position: "Software Engineer",
      location: "Jaipur, Rajasthan, India",
      profile_images: [],
      interests: [],
      github_link: "https://github.com/sankhidarjun123-web",
      linkedin_link: "https://www.linkedin.com/in/arjun-sankhi-b10663372/",
      email: "sankhidarjunwr@gmail.com",
      contact_no: "+918890460622",
      leetcode_url: leetcodeUrl,
    });

    await owner.validate();
    await owner.save();

    const inserted = await OwnerInfoModel.findById(owner._id).lean();
    if (
      !inserted ||
      inserted.full_name !== "Arjun Sankhi" ||
      inserted.description !== description ||
      inserted.university.name !== "JECRC University" ||
      inserted.university.cgpa !== "8.80" ||
      inserted.university.timeline.startDate.toISOString() !== "2023-01-01T00:00:00.000Z" ||
      inserted.university.timeline.endDate !== null ||
      inserted.university.timeline.isCurrent !== true ||
      inserted.position !== "Software Engineer" ||
      inserted.location !== "Jaipur, Rajasthan, India" ||
      inserted.profile_images.length !== 0 ||
      inserted.interests.length !== 0 ||
      inserted.github_link !== "https://github.com/sankhidarjun123-web" ||
      inserted.linkedin_link !== "https://www.linkedin.com/in/arjun-sankhi-b10663372/" ||
      inserted.email !== "sankhidarjunwr@gmail.com" ||
      inserted.contact_no !== "+918890460622" ||
      inserted.leetcode_url !== leetcodeUrl ||
      inserted.resume !== undefined
    ) {
      throw new Error("Inserted OwnerInfo record did not match the requested values.");
    }

    console.log("OwnerInfo record inserted, validated, and verified successfully.");
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB connection closed.");
  }
}

main().catch((error: unknown) => {
  console.error("OwnerInfo seeding failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
