
'use client';

import About from '@/components/landing/About';
import ExperienceSection from '@/components/landing/ExperienceSection';
import Footer from '@/components/landing/Footer';
import Hero from '@/components/landing/Hero';
import ProjectSection from '@/components/landing/ProjectSection';
import ResumeVault from '@/components/landing/ResumeVault';
import SkillsSection from '@/components/landing/SkillsSection';
import StarField from '@/components/ui/StarField';

import type {
  PortfolioExperience,
  PortfolioOwner,
  PortfolioProject,
  PortfolioSkill
} from './portfolioTypes';

export default function LandingPage({
  ownerInfo,
  projects,
  skills,
  experiences
}: {
  ownerInfo: PortfolioOwner | null;
  projects: PortfolioProject[];
  skills: PortfolioSkill[];
  experiences: PortfolioExperience[];
}) {
  return (
    <>
      <main className="relative isolate min-h-screen overflow-x-clip bg-[radial-gradient(ellipse_at_50%_48%,#f8fcff_0%,#e8f1f8_70%,#d8e8f3_100%)] text-[#17344d] dark:bg-[radial-gradient(ellipse_at_50%_48%,#071625_0%,#030b14_62%,#020810_100%)] dark:text-[#e4f1ff]">

        <section
          id="home"
          aria-labelledby="hero-name"
          className="relative z-[1] isolate flex min-h-svh scroll-mt-20 items-start justify-center overflow-x-clip px-5 pb-[clamp(180px,22svh,300px)] pt-[145px] sm:px-8 sm:pt-[120px]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 opacity-[.78] [&_canvas]:pointer-events-auto"
          >
            <StarField />
          </div>

          <div className="relative z-[1] w-full min-w-0">
            <Hero ownerInfo={ownerInfo} />
          </div>
        </section>

        <About ownerInfo={ownerInfo} projectCount={projects.length} skillCount={skills.length} />
        <SkillsSection skills={skills} />
        <ProjectSection projects={projects} />
        <ResumeVault resume={ownerInfo?.resume} />
        <ExperienceSection experiences={experiences} />
      </main>

      <Footer ownerInfo={ownerInfo} />
    </>
  );
}
