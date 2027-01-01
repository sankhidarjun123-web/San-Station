'use client';

import { motion } from 'motion/react';
import { useState } from 'react';
import ActionLink from '@/components/motion/ActionLink';
import MaskText from '@/components/motion/MaskText';
import Tilt from '@/components/motion/Tilt';
import { ease, inView, rise, stagger } from '@/components/motion/tokens';
import type { PortfolioOwner } from '@/features/portfolioTypes';

type Resume = NonNullable<PortfolioOwner['resume']>;

function resumeName(resume: Resume) {
  if (resume.file_name) return resume.file_name;
  const idName = resume.public_id.split('/').pop();
  return idName ? `${idName.replace(/\.pdf$/i, '')}.pdf` : 'Resume.pdf';
}

export default function ResumeVault({ resume }: { resume?: Resume }) {
  const [scanRun, setScanRun] = useState(0);
  if (!resume?.file_url) return null;

  const fileName = resumeName(resume);

  return (
    <section data-atmosphere="resume" aria-labelledby="resume-vault-title" className="relative px-5 py-24 sm:px-8 sm:py-32 lg:px-12">
      <div className="mx-auto grid max-w-[1440px] items-center gap-14 md:grid-cols-[1fr_minmax(0,500px)] lg:gap-24">
        <motion.div initial="hidden" whileInView="visible" viewport={inView} variants={stagger(0.1)}>
          <motion.p variants={rise} className="mb-4 font-mono text-[0.8125rem] text-foreground-muted">Personnel archive / file 01</motion.p>
          <h2 id="resume-vault-title" className="display-heading"><MaskText text="Current resume" /></h2>
          <motion.p variants={rise} className="mt-6 text-lg text-foreground-secondary">Stored in the station archive.</motion.p>
          <motion.p variants={rise} className="mt-2 flex items-center gap-2.5 break-all font-mono text-[0.8125rem] text-foreground-accent">
            <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-accent" />
            {fileName}
          </motion.p>
          <motion.div variants={rise} className="mt-9">
            <ActionLink href={resume.file_url} target="_blank" rel="noopener noreferrer" download={fileName}>
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12m0 0 4-4m-4 4-4-4" className="transition-transform duration-500 ease-cinematic group-hover/action:translate-y-0.5" /><path d="M5 17v3h14v-3" /></svg>
              Download PDF
            </ActionLink>
          </motion.div>
        </motion.div>

        {/* The sheet slides up out of its case, then a scan passes over it. */}
        <motion.div initial={{ opacity: 0, y: 120, rotateX: 18 }} whileInView={{ opacity: 1, y: 0, rotateX: 0 }} viewport={inView} transition={{ duration: 1.4, ease }} onAnimationComplete={() => setScanRun((run) => run || 1)} style={{ transformPerspective: 1300 }}>
          <Tilt rest={-6} max={6} onPointerEnter={() => setScanRun((run) => run + 1)} className="panel p-2.5">
            <div className="relative aspect-[0.76] overflow-hidden rounded-[calc(var(--panel-radius)*.65)] bg-white">
              <iframe loading="lazy" title={`First page preview of ${fileName}`} src={`${resume.file_url}#toolbar=0&navpanes=0&scrollbar=0&page=1&view=FitH`} tabIndex={-1} className="pointer-events-none absolute left-1/2 top-1/2 h-[108%] w-[108%] -translate-x-1/2 -translate-y-1/2 border-0" />
              {scanRun > 0 && (
                <motion.span
                  key={scanRun}
                  aria-hidden="true"
                  initial={{ y: '-100%' }}
                  animate={{ y: '100%' }}
                  transition={{ duration: 1.7, ease: [0.45, 0, 0.3, 1] }}
                  className="pointer-events-none absolute inset-0 border-b-2 border-primary bg-gradient-to-t from-primary/30 via-primary/5 via-30% to-transparent"
                />
              )}
            </div>
            <p className="px-1 pb-0.5 pt-2.5 text-right font-mono text-xs text-foreground-muted">Glass sealed</p>
          </Tilt>
        </motion.div>
      </div>
    </section>
  );
}
