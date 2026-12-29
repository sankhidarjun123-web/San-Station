'use client';

import { motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import type { PortfolioOwner } from '@/features/portfolioTypes';

type Resume = NonNullable<PortfolioOwner['resume']>;

function resumeName(resume: Resume) {
  if (resume.file_name) return resume.file_name;
  const idName = resume.public_id.split('/').pop();
  return idName ? `${idName.replace(/\.pdf$/i, '')}.pdf` : 'Resume.pdf';
}

function Screw({ className }: { className: string }) {
  return <span aria-hidden="true" className={`absolute z-20 grid h-3.5 w-3.5 place-items-center rounded-full border border-slate-400/70 bg-[radial-gradient(circle_at_32%_25%,#e7f1fa,#586777_58%,#1c2937)] shadow-[0_1px_3px_rgba(0,0,0,.75)] sm:h-4 sm:w-4 ${className}`}><i className="h-[1px] w-2 rotate-45 bg-slate-950/75" /></span>;
}

export default function ResumeVault({ resume }: { resume?: Resume }) {
  const reduceMotion = useReducedMotion();
  const [shineRun, setShineRun] = useState(0);
  if (!resume?.file_url) return null;

  const fileName = resumeName(resume);

  return (
    <section aria-labelledby="resume-vault-title" className="relative isolate overflow-hidden px-5 py-10 sm:px-8 sm:py-12 lg:px-[5vw] lg:py-14">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_45%,rgba(68,163,211,.11),transparent_60%)]" />
      <motion.article
        initial={reduceMotion ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: reduceMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto flex w-full max-w-[1200px] flex-col items-center overflow-hidden border border-slate-500/70 bg-[linear-gradient(135deg,#738293_0%,#c5d0da_8%,#556575_17%,#172637_29%,#334657_52%,#101d2c_78%,#8b9baa_100%)] p-5 shadow-[0_18px_48px_rgba(0,0,0,.38),inset_0_1px_0_rgba(255,255,255,.4)] sm:p-7 lg:p-9"
      >
        <Screw className="left-2 top-2" />
        <Screw className="right-2 top-2" />
        <Screw className="bottom-2 left-2" />
        <Screw className="bottom-2 right-2" />

        <div className="relative z-10 mb-5 text-center sm:mb-6">
          <p className="mb-1.5 font-mono text-[9px] tracking-[.2em] text-cyan-100/75 sm:text-[10px]">PERSONNEL ARCHIVE / FILE 01</p>
          <h2 id="resume-vault-title" className="font-display text-lg font-semibold tracking-[-.03em] text-white sm:text-xl">Current resume</h2>
        </div>

        <div onPointerEnter={() => setShineRun((run) => run + 1)} className="relative z-10 w-full max-w-[960px]">
          <div className="relative aspect-[0.76] overflow-hidden rounded-xl border-[5px] border-slate-300/50 bg-[radial-gradient(ellipse_at_32%_24%,rgba(255,255,255,.42),rgba(117,212,244,.14)_32%,rgba(6,23,39,.92)_78%)] shadow-[0_0_0_2px_rgba(9,23,37,.85),0_0_0_4px_rgba(176,204,222,.3),inset_0_0_30px_rgba(131,224,255,.28),0_0_25px_rgba(75,194,245,.16)]">
            <iframe title={`First page preview of ${fileName}`} src={`${resume.file_url}#toolbar=0&navpanes=0&scrollbar=0&page=1&view=FitH`} tabIndex={-1} className="pointer-events-none absolute left-1/2 top-1/2 h-[108%] w-[108%] -translate-x-1/2 -translate-y-1/2 border-0" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(142deg,rgba(255,255,255,.19),transparent_22%,transparent_70%,rgba(104,213,255,.12)),radial-gradient(ellipse_at_30%_18%,rgba(255,255,255,.14),transparent_48%)]" />
            {shineRun > 0 && <motion.span key={shineRun} aria-hidden="true" initial={{ x: '-150%', opacity: 0 }} animate={{ x: '150%', opacity: [0, 0.82, 0] }} transition={{ duration: reduceMotion ? 0 : 0.85, ease: 'easeOut', times: [0, 0.45, 1] }} className="pointer-events-none absolute inset-y-[-25%] left-0 z-10 w-[34%] rotate-[18deg] bg-[linear-gradient(90deg,transparent,rgba(230,252,255,.85),transparent)] blur-[8px]" />}
          </div>
          <span className="pointer-events-none absolute bottom-2 right-2 rounded-full border border-cyan-100/25 bg-[#061727]/85 px-2.5 py-1 font-mono text-[7px] tracking-[.18em] text-cyan-50/80">GLASS SEALED</span>
        </div>

        <div className="relative z-10 mt-5 flex w-full max-w-[960px] flex-col items-center sm:mt-6">
          <p className="flex w-full items-center justify-center gap-2 break-all text-center font-mono text-[10px] text-cyan-100 sm:text-[11px]">
            <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-200 shadow-[0_0_9px_3px_rgba(103,232,249,.58)]" />
            {fileName}
          </p>
          <p className="mt-1.5 text-center text-[10px] leading-4 text-slate-200/75">Stored in the station archive.</p>
          <a href={resume.file_url} target="_blank" rel="noopener noreferrer" download={fileName} className="mt-3 inline-flex min-h-9 items-center gap-2 border border-cyan-100/45 bg-[#071828]/75 px-3.5 py-2 text-xs font-semibold text-cyan-50 shadow-[0_0_18px_rgba(75,194,245,.12)] transition hover:border-cyan-100 hover:bg-[#0c263b] hover:shadow-[0_0_24px_rgba(75,194,245,.3)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-cyan-200">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12m0 0 4-4m-4 4-4-4M5 17v3h14v-3" /></svg>
            Download PDF
          </a>
        </div>
      </motion.article>
    </section>
  );
}
