
'use client';

import About from '@/components/landing/About';
import ExperienceSection from '@/components/landing/ExperienceSection';
import Footer from '@/components/landing/Footer';
import Hero from '@/components/landing/Hero';
import ProjectSection from '@/components/landing/ProjectSection';
import ResumeVault from '@/components/landing/ResumeVault';
import SkillsSection from '@/components/landing/SkillsSection';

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
      {/* Sections are transparent: the shared Atmosphere canvas runs behind all of them. */}
      <main className="relative min-h-screen overflow-x-clip">
        <section
          id="home"
          data-atmosphere="home"
          aria-labelledby="hero-name"
          className="relative px-5 sm:px-8 lg:px-12"
        >
          <Hero ownerInfo={ownerInfo} />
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
