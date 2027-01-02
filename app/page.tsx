import LandingPage from "@/features/LandingPage";
import connectDB from "@/lib/db";
import OwnerInfoModel from "@/models/OwnerInfo";
import ProjectModel from "@/models/Project";
import SkillModel from "@/models/Skill";
import ExperienceModel from "@/models/Experience";
import { connection } from "next/server";

export default async function Home() {
  await connection();
  await connectDB();
  const [ownerDocument, projectDocuments, skillDocuments, experienceDocuments] = await Promise.all([
    OwnerInfoModel.findOne({}).lean(),
    ProjectModel.find({}).sort({ createdAt: -1 }).lean(),
    SkillModel.find({}).sort({ createdAt: -1 }).lean(),
    ExperienceModel.find({}).sort({ "timeline.startDate": -1 }).lean(),
  ]);

  const ownerInfo = ownerDocument
    ? {
        full_name: ownerDocument.full_name,
        description: ownerDocument.description,
        position: ownerDocument.position,
        location: ownerDocument.location,
        university: {
          name: ownerDocument.university.name,
          cgpa: ownerDocument.university.cgpa,
          timeline: {
            startDate: ownerDocument.university.timeline.startDate.toISOString(),
            endDate: ownerDocument.university.timeline.endDate?.toISOString() ?? null,
            isCurrent: ownerDocument.university.timeline.isCurrent,
          },
        },
        profile_images: ownerDocument.profile_images.map(({ public_id, file_url }) => ({ public_id, file_url })),
        interests: ownerDocument.interests.map(({ interest, image }) => ({ interest, image })),
        github_link: ownerDocument.github_link,
        linkedin_link: ownerDocument.linkedin_link,
        email: ownerDocument.email,
        contact_no: ownerDocument.contact_no,
        leetcode_url: ownerDocument.leetcode_url,
        ...(ownerDocument.resume
          ? { resume: { public_id: ownerDocument.resume.public_id, file_url: ownerDocument.resume.file_url, file_name: ownerDocument.resume.file_name } }
          : {}),
      }
    : null;

  const projects = projectDocuments.map((project) => ({
    _id: project._id.toString(),
    name: project.name,
    description: project.description,
    image: { public_id: project.image.public_id, file_url: project.image.file_url },
    tech_stack: project.tech_stack.map(({ images, tech }) => ({ images, tech })),
    short_description: project.short_description,
    timeline: {
      startDate: project.timeline.startDate.toISOString(),
      endDate: project.timeline.endDate?.toISOString() ?? null,
      isCurrent: project.timeline.isCurrent,
    },
    github_url: project.github_url,
    live_url: project.live_url ?? "",
  }));
  const skills = skillDocuments.map((skill) => ({
    _id: skill._id.toString(),
    image: skill.image,
    name: skill.name,
  }));
  const experiences = experienceDocuments.map((experience) => ({
    _id: experience._id.toString(),
    timeline: {
      startDate: experience.timeline.startDate.toISOString(),
      endDate: experience.timeline.endDate?.toISOString() ?? null,
      isCurrent: experience.timeline.isCurrent,
    },
    company_name: experience.company_name,
    position: experience.position,
    description: experience.description,
    work_mode: experience.work_mode,
    employmentType: experience.employmentType,
    image: { public_id: experience.image.public_id, file_url: experience.image.file_url },
    ...(experience.attached_documents
      ? { attached_documents: { public_id: experience.attached_documents.public_id, file_url: experience.attached_documents.file_url } }
      : {}),
    technology_learned: experience.technology_learned.map(({ images, tech }) => ({ images, tech })),
  }));

  return <LandingPage ownerInfo={ownerInfo} projects={projects} skills={skills} experiences={experiences} now={new Date().toISOString()} />;
}
