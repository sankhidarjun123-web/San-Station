"use client";

import ExperiencesCard from "../../components/admin-panel/ExperiencesCard";
import { ProfileImagesCard, ResumeCard } from "../../components/admin-panel/MediaCards";
import OwnerProfileCard from "../../components/admin-panel/OwnerProfileCard";
import PanelHeader from "../../components/admin-panel/PanelHeader";
import ProjectsCard from "../../components/admin-panel/ProjectsCard";
import MusicCard from "../../components/admin-panel/MusicCard";
import SkillsCard from "../../components/admin-panel/SkillsCard";
import StatCards from "../../components/admin-panel/StatCards";
import type { ExperiencePanelData, MusicPanelData, OwnerInfoPanelData, ProjectPanelData, SkillPanelData } from "./types";

export default function AdminPanel({ ownerInfo, projects, skills, experiences, music }: { ownerInfo: OwnerInfoPanelData | null; projects: ProjectPanelData[]; skills: SkillPanelData[]; experiences: ExperiencePanelData[]; music: MusicPanelData[] }) {
  return (
    <main className="mx-auto w-full max-w-[1600px] px-4 pb-12 pt-8 sm:px-7 lg:px-10">
      <PanelHeader />
      <StatCards projectCount={projects.length} skillCount={skills.length} experienceCount={experiences.length} />
      <div className="grid items-start gap-4 xl:grid-cols-[minmax(340px,.88fr)_minmax(0,1.22fr)]">
        <div className="grid gap-4">
          <OwnerProfileCard ownerInfo={ownerInfo} />
          <ProfileImagesCard images={ownerInfo?.profile_images ?? []} />
          <ResumeCard resume={ownerInfo?.resume} />
        </div>
        <div className="grid gap-4">
          <ProjectsCard projects={projects} />
          <MusicCard music={music} />
          <SkillsCard skills={skills} />
          <ExperiencesCard experiences={experiences} />
        </div>
      </div>
      <footer className="mt-8 border-t border-white/[.06] pt-5 text-center text-[11px] text-slate-500">San Station Admin · Portfolio content overview</footer>
    </main>
  );
}
