'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import MaskText from '@/components/motion/MaskText';
import { rise, stagger } from '@/components/motion/tokens';
import { dateRange } from '@/lib/dates';
import type { PortfolioExperience } from '@/features/portfolioTypes';

const label = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

export default function ExperienceSection({ experiences }: { experiences: PortfolioExperience[] }) {
  const trackRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start 0.75', 'end 0.6'] });
  const travel = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  const probe = useTransform(travel, (value) => `${value * 100}%`);

  return (
    <section id="experience" data-atmosphere="experience" aria-labelledby="experience-title" className="relative scroll-mt-16 px-5 py-24 sm:px-8 sm:py-32 lg:px-12 lg:py-40">
      <div className="mx-auto max-w-[1440px]">
        <p className="mb-3 text-base text-foreground-accent sm:text-lg">Experiences</p>
        <h2 id="experience-title" className="display-heading"><MaskText text="Where I've worked" /></h2>

        {experiences.length === 0
          ? <p className="mt-12 border-y border-border py-12 text-center text-foreground-secondary">No experiences yet.</p>
          : (
            <ol ref={trackRef} className="relative mt-14 list-none space-y-20 sm:mt-20 sm:space-y-28">
              {/* The trajectory is drawn by scrolling, with a probe at its tip. */}
              <li aria-hidden="true" className="absolute bottom-0 left-8 top-0 w-px bg-border sm:left-14">
                <motion.span style={{ scaleY: travel }} className="absolute inset-0 origin-top bg-primary" />
                <motion.span style={{ top: probe }} className="absolute left-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent shadow-[0_0_0_5px_color-mix(in_srgb,var(--accent)_22%,transparent)]" />
              </li>
              {experiences.map((experience) => (
                <motion.li
                  key={experience._id}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.3 }}
                  variants={stagger(0.09)}
                  className="relative grid grid-cols-[4rem_minmax(0,1fr)] gap-x-5 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-x-10 lg:gap-x-14"
                >
                  <motion.div
                    variants={{ hidden: { scale: 0, rotate: -40 }, visible: { scale: 1, rotate: 0, transition: { type: 'spring', stiffness: 130, damping: 15 } } }}
                    className="group relative h-16 w-16 overflow-hidden rounded-panel border border-border-strong bg-surface-sunken sm:h-28 sm:w-28"
                  >
                    <Image src={experience.image.file_url} alt={`${experience.company_name} experience`} fill sizes="(max-width: 640px) 64px, 112px" unoptimized className="object-cover transition-transform duration-1000 ease-cinematic group-hover:scale-110" />
                  </motion.div>
                  <div className="min-w-0 max-w-[820px]">
                    <motion.p variants={rise} className="font-mono text-[0.8125rem] text-foreground-muted">
                      {dateRange(experience.timeline)}<span className="px-2.5 text-foreground-subtle">/</span>{label(experience.employmentType)}
                    </motion.p>
                    <h3 className="mt-3 font-display text-[clamp(1.75rem,3.6vw,3.1rem)] font-semibold leading-[1.05] tracking-[-0.045em]"><MaskText text={experience.position} delay={0.1} /></h3>
                    <motion.p variants={rise} className="mt-3 text-base text-foreground-accent sm:text-lg">{experience.company_name}, {experience.work_mode}</motion.p>
                    <motion.p variants={rise} className="mt-5 max-w-[66ch] whitespace-pre-wrap text-[0.9375rem] leading-relaxed text-foreground-secondary sm:text-base sm:leading-[1.7]">{experience.description}</motion.p>
                    {experience.technology_learned.length > 0 && (
                      <motion.ul variants={stagger(0.05)} className="mt-7 flex list-none flex-wrap gap-2" aria-label="Technologies learned">
                        {experience.technology_learned.map((technology, index) => (
                          <motion.li key={`${technology.tech}-${index}`} variants={rise}>
                            <span className="chip py-1.5 pl-1.5">
                              {technology.images && <span className="logo-plate h-6 w-6"><img src={technology.images} alt="" className="h-[62%] w-[62%] object-contain" /></span>}
                              {technology.tech}
                            </span>
                          </motion.li>
                        ))}
                      </motion.ul>
                    )}
                    {experience.attached_documents && <motion.p variants={rise} className="mt-6"><a href={experience.attached_documents.file_url} target="_blank" rel="noreferrer" className="trace-link text-[0.9375rem] text-foreground-accent">View attached document</a></motion.p>}
                  </div>
                </motion.li>
              ))}
            </ol>
          )}
      </div>
    </section>
  );
}
