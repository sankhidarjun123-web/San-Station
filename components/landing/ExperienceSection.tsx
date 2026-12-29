'use client';

import Image from 'next/image';
import { motion, useReducedMotion } from 'motion/react';
import type { PortfolioExperience } from '@/features/portfolioTypes';

function dateLabel(value: string) {
  return new Date(value).toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
}

export default function ExperienceSection({ experiences }: { experiences: PortfolioExperience[] }) {
  const reduceMotion = useReducedMotion();

  return (
    <section id="experience" aria-labelledby="experience-title" className="relative z-[2] scroll-mt-24 bg-transparent px-5 py-20 sm:px-8 sm:py-28 lg:px-[5vw] lg:py-32">
      <div aria-hidden="true" className="pointer-events-none absolute left-[12%] top-1/2 h-52 w-52 -translate-y-1/2 rounded-full bg-accent/[0.07] blur-[90px]" />
      <div className="relative w-full">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
          className="mb-10 sm:mb-14"
        >
          <p className="mb-2 font-mono text-[10px] tracking-[.24em] text-foreground-accent sm:text-xs">EXPERIENCES</p>
          <h2 id="experience-title" className="font-display text-3xl font-semibold tracking-[-.05em] text-foreground sm:text-4xl lg:text-[46px]">Where I&apos;ve worked</h2>
        </motion.div>

        {experiences.length === 0
          ? <p className="border-y border-border py-12 text-center text-foreground-secondary">No experiences yet.</p>
          : <div className="space-y-8">
              {experiences.map((experience, index) => (
                <motion.article
                  key={experience._id}
                  initial={reduceMotion ? false : { opacity: 0, y: 36, scale: 0.985 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: reduceMotion ? 0 : 0.8, delay: reduceMotion ? 0 : Math.min(index * 0.08, 0.32), ease: [0.22, 1, 0.36, 1] }}
                  className="relative grid w-full grid-cols-1 items-start gap-6 border-y border-border py-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-center lg:gap-12 lg:py-12"
                >
                  <div className="flex min-w-0 items-start gap-5 sm:gap-8">
                    <div className="relative h-[96px] w-[96px] shrink-0 overflow-hidden border border-primary/30 bg-surface-sunken sm:h-[132px] sm:w-[132px]">
                      <Image src={experience.image.file_url} alt={`${experience.company_name} experience`} fill sizes="(max-width: 640px) 96px, 132px" unoptimized className="object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-[10px] font-medium tracking-[.15em] text-foreground-muted sm:text-xs">
                        <span className="bg-primary/10 px-3 py-1.5 text-foreground-accent">{dateLabel(experience.timeline.startDate)} - {experience.timeline.isCurrent ? 'PRESENT' : experience.timeline.endDate ? dateLabel(experience.timeline.endDate).toUpperCase() : 'DATE NOT SET'}</span>
                        <span>{experience.employmentType.toUpperCase()}</span>
                      </div>
                      <h3 className="font-display text-[clamp(24px,3.5vw,42px)] font-semibold tracking-[-.045em] text-foreground">{experience.position}</h3>
                      <p className="mt-1 text-sm font-medium text-foreground-accent sm:text-base">{experience.company_name} <span className="px-1.5 text-foreground-subtle">/</span> {experience.work_mode}</p>
                      <p className="mt-4 max-w-[78ch] whitespace-pre-wrap text-sm leading-6 text-foreground-secondary sm:text-base sm:leading-7">{experience.description}</p>
                      {experience.attached_documents && <a href={experience.attached_documents.file_url} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm text-foreground-accent underline decoration-primary/40 underline-offset-4">View attached document</a>}
                    </div>
                  </div>
                  {experience.technology_learned.length > 0 && <div className="flex flex-wrap gap-2 pl-[116px] sm:pl-[164px] md:max-w-[260px] md:justify-end md:pl-0" aria-label="Technologies learned">
                    {experience.technology_learned.map((technology, technologyIndex) => (
                      <span key={`${technology.tech}-${technologyIndex}`} title={technology.tech} className="inline-flex items-center gap-2 border border-border bg-background/75 px-2.5 py-2 text-xs text-foreground shadow-sm">
                        {technology.images && <img src={technology.images} alt="" className="h-5 w-5 object-contain" />}
                        {technology.tech}
                      </span>
                    ))}
                  </div>}
                </motion.article>
              ))}
            </div>}
      </div>
    </section>
  );
}
