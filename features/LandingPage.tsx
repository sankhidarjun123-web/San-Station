'use client';

import About from '@/components/landing/About';
import ExperienceSection from '@/components/landing/ExperienceSection';
import Footer from '@/components/landing/Footer';
import Hero from '@/components/landing/Hero';
import ProjectSection from '@/components/landing/ProjectSection';
import SkillsSection from '@/components/landing/SkillsSection';
import StarField from '@/components/ui/StarField';

export default function LandingPage() {
  return (
    <main className="relative isolate min-h-screen overflow-clip bg-[radial-gradient(ellipse_at_50%_48%,#f8fcff_0%,#e8f1f8_70%,#d8e8f3_100%)] text-[#17344d] dark:bg-[radial-gradient(ellipse_at_50%_48%,#071625_0%,#030b14_62%,#020810_100%)] dark:text-[#e4f1ff]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[70px] z-0 h-[max(100vh,950px)] opacity-[.78] [&_canvas]:pointer-events-auto"><StarField /></div>
      <section id="home" aria-labelledby="hero-name" className="relative z-[1] flex min-h-svh scroll-mt-20 items-start justify-center px-5 pb-[clamp(180px,22svh,300px)] pt-[145px] sm:px-8 sm:pt-[120px]">
        <Hero />
      </section>
      <About />
      <SkillsSection />
      <ProjectSection />
      <ExperienceSection />
    </main>
  );
}

