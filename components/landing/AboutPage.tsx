'use client';

import Image from 'next/image';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useScroll, useTransform, type Variants } from 'motion/react';
import { useMediaQuery } from '@/components/motion/useMediaQuery';
import MaskText from '@/components/motion/MaskText';
import ScrollWords from '@/components/motion/ScrollWords';
import { ease, inView, rise, stagger } from '@/components/motion/tokens';
import { deriveMetrics } from '@/components/landing/about/metrics';
import { Emblem, StatusDot } from '@/components/landing/about/Decor';
import { layout } from '@/components/landing/about/layout';
import Diagnostics from '@/components/landing/about/Diagnostics';
import RemoteIcon from '@/components/landing/about/RemoteIcon';
import SkillConstellation from '@/components/landing/about/SkillConstellation';
import StatPanels from '@/components/landing/about/StatPanels';
import TvStatic from '@/components/landing/about/TvStatic';
import type { PortfolioExperience, PortfolioOwner, PortfolioProject, PortfolioSkill } from '@/features/portfolioTypes';

/** Shortest channel change: long enough for the picture to roll away and the snow to read. */
const minimumTuning = 1100;
const autoAdvanceDelay = 6200;

/** The panel lands first, then its contents follow. */
const focusEnter: Variants = {
  hidden: { opacity: 0, y: 46 },
  visible: { opacity: 1, y: 0, transition: { duration: 1.1, ease, delayChildren: 0.15, staggerChildren: 0.08 } },
};

type DetailKind = "education" | "pin" | "mail" | "phone";

function DetailIcon({ kind }: { kind: DetailKind }) {
  const shared = {
    viewBox: "0 0 32 32",
    className: "h-6 w-6 shrink-0 text-primary",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  if (kind === "education")
    return (
      <svg {...shared}>
        <path d="m2.5 11 13.5-7 13.5 7L16 18 2.5 11Z" fill="currentColor" stroke="none" />
        <path d="M8 14v7c4.5 4 11.5 4 16 0v-7M28 12v9" />
        <circle cx="28" cy="23" r="1.5" fill="currentColor" stroke="none" />
      </svg>
    );

  if (kind === "pin")
    return (
      <svg {...shared}>
        <path d="M25 13c0 7-9 16-9 16S7 20 7 13a9 9 0 1 1 18 0Z" />
        <circle cx="16" cy="13" r="3" />
      </svg>
    );

  if (kind === "mail")
    return (
      <svg {...shared}>
        <rect x="3" y="6" width="26" height="20" rx="3" />
        <path d="m4 9 12 9 12-9" />
      </svg>
    );

  if (kind === "phone")
    return (
      <svg {...shared}>
        <path d="M9 3h14a2 2 0 0 1 2 2v22a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
        <path d="M12 7h8M15 25h2" />
      </svg>
    );
}

export default function AboutPage({ ownerInfo, projects, skills, experiences, now, standalone = false }: { ownerInfo: PortfolioOwner | null; projects: PortfolioProject[]; skills: PortfolioSkill[]; experiences: PortfolioExperience[]; now: string; standalone?: boolean }) {
  const profileImages = useMemo(() => ownerInfo?.profile_images ?? [], [ownerInfo]);
  const metrics = useMemo(() => deriveMetrics({ owner: ownerInfo, projects, skills, experiences, now }), [ownerInfo, projects, skills, experiences, now]);
  const contacts = ownerInfo ? [
    { value: ownerInfo.location, label: 'Location', icon: 'pin' as const },
    { value: ownerInfo.email, label: 'Email', icon: 'mail' as const, href: `mailto:${ownerInfo.email}` },
    { value: ownerInfo.contact_no, label: 'Phone', icon: 'phone' as const, href: `tel:${ownerInfo.contact_no}` },
  ] : [];
  // The opening sentence leads; the rest follows as body copy.
  const description = ownerInfo?.description.trim() || 'Profile information is not available yet.';
  const lead = description.match(/^[\s\S]+?[.!?](?=\s)/)?.[0] ?? description;
  const body = description.slice(lead.length).trim();
  const currentStack = metrics.currentRoles.flatMap((role) => role.technology_learned).filter((item, index, all) => all.findIndex(({ tech }) => tech === item.tech) === index);
  const university = ownerInfo?.university;
  const universityYears = university ? `${new Date(university.timeline.startDate).getUTCFullYear()} – ${university.timeline.isCurrent ? 'Present' : university.timeline.endDate ? new Date(university.timeline.endDate).getUTCFullYear() : 'Completed'}` : '';
  const [flipped, setFlipped] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);
  const [pendingImageIndex, setPendingImageIndex] = useState<number | null>(null);
  const [portraitLoaded, setPortraitLoaded] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [audioReady, setAudioReady] = useState(false);
  const [monitorReady, setMonitorReady] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const monitorRef = useRef<HTMLElement>(null);
  const audioContext = useRef<AudioContext | null>(null);
  const bufferAudio = useRef<{ carrier: OscillatorNode; modulator: OscillatorNode; gain: GainNode } | null>(null);
  const monitorOpened = useRef(false);
  const openingSoundPlayed = useRef(false);
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const AboutHeading = standalone ? 'h1' : 'h2';
  const monitorInView = useInView(monitorRef, { once: false, margin: '100px 0px' });
  const sectionInView = useInView(sectionRef, { margin: '-40px 0px' });
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start end', 'end start'] });
  const drift = useTransform(scrollYProgress, [0, 1], [140, -220]);
  const buffering = pendingImageIndex !== null;
  const safeImageIndex = profileImages.length ? imageIndex % profileImages.length : 0;

  useEffect(() => {
    profileImages.forEach(({ file_url }) => {
      const image = new window.Image();
      image.src = file_url;
    });
  }, [profileImages]);

  function getAudioContext() {
    if (!audioContext.current) audioContext.current = new window.AudioContext();
    return audioContext.current;
  }

  function playOpeningSound(context: AudioContext) {
    if (context.state !== 'running') return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(880, now);
    oscillator.frequency.exponentialRampToValueAtTime(1320, now + 0.07);
    oscillator.frequency.exponentialRampToValueAtTime(740, now + 0.23);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.035, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.3);
  }

  function stopBufferSound() {
    const nodes = bufferAudio.current;
    const context = audioContext.current;
    if (!nodes || !context) return;
    const now = context.currentTime;
    nodes.gain.gain.cancelScheduledValues(now);
    nodes.gain.gain.setTargetAtTime(0, now, 0.025);
    nodes.carrier.stop(now + 0.12);
    nodes.modulator.stop(now + 0.12);
    bufferAudio.current = null;
  }

  function toggleSound() {
    if (soundEnabled) {
      setSoundEnabled(false);
      stopBufferSound();
      return;
    }

    const context = getAudioContext();
    const ready = context.state === 'running' ? Promise.resolve() : context.resume();
    void ready.then(() => {
      setAudioReady(true);
      setSoundEnabled(true);
      if (monitorOpened.current && !openingSoundPlayed.current) {
        openingSoundPlayed.current = true;
        playOpeningSound(context);
      }
    });
  }

  function handleMonitorOpen() {
    if (monitorOpened.current) return;
    monitorOpened.current = true;
    setMonitorReady(true);
    if (!soundEnabled || !audioContext.current) return;
    openingSoundPlayed.current = true;
    playOpeningSound(audioContext.current);
  }

  function requestImage(direction: -1 | 1) {
    if (profileImages.length < 2) return;
    const fromIndex = pendingImageIndex ?? imageIndex;
    setPendingImageIndex((fromIndex + direction + profileImages.length) % profileImages.length);
  }

  useEffect(() => {
    if (!monitorReady || !monitorInView || buffering || profileImages.length < 2) return;
    const timeout = window.setTimeout(() => {
      setPendingImageIndex((imageIndex + 1) % profileImages.length);
    }, autoAdvanceDelay);
    return () => window.clearTimeout(timeout);
  }, [buffering, imageIndex, monitorInView, monitorReady, profileImages.length]);

  useEffect(() => {
    if (pendingImageIndex === null || !monitorReady || !monitorInView) return;
    let cancelled = false;
    const image = new window.Image();
    image.src = profileImages[pendingImageIndex].file_url;
    const held = new Promise((resolve) => window.setTimeout(resolve, minimumTuning));
    // A portrait that fails to decode still hands over, so the feed never sticks.
    void Promise.all([image.decode().catch(() => undefined), held]).then(() => {
      if (cancelled) return;
      setImageIndex(pendingImageIndex);
      setPendingImageIndex(null);
    });
    return () => { cancelled = true; };
  }, [monitorInView, monitorReady, pendingImageIndex, profileImages]);

  useEffect(() => {
    const context = audioContext.current;
    if (!monitorReady || !monitorInView || !buffering || !soundEnabled || !audioReady || !context || context.state !== 'running') return;

    const carrier = context.createOscillator();
    const modulator = context.createOscillator();
    const gain = context.createGain();
    const modulation = context.createGain();
    const now = context.currentTime;
    carrier.type = 'sine';
    carrier.frequency.value = 164;
    modulator.type = 'sine';
    modulator.frequency.value = 2.3;
    gain.gain.value = 0.009;
    modulation.gain.value = 0.004;
    modulator.connect(modulation);
    modulation.connect(gain.gain);
    carrier.connect(gain);
    gain.connect(context.destination);
    carrier.start(now);
    modulator.start(now);
    bufferAudio.current = { carrier, modulator, gain };
    return stopBufferSound;
  }, [audioReady, buffering, monitorInView, monitorReady, soundEnabled]);

  useEffect(() => () => {
    stopBufferSound();
    if (audioContext.current && audioContext.current.state !== 'closed') void audioContext.current.close();
  }, []);

  const monitorEnter = {
    initial: { opacity: 0, y: 90, scale: 0.965 },
    whileInView: { opacity: 1, y: 0, scale: 1 },
    viewport: { once: true, amount: 0.12 },
    transition: { duration: 1.4, ease },
  };
  const socials = ownerInfo ? [
    ['GitHub', ownerInfo.github_link],
    ['LinkedIn', ownerInfo.linkedin_link],
    ['LeetCode', ownerInfo.leetcode_url],
    ['Email', `mailto:${ownerInfo.email}`],
  ].filter(([, href]) => href) : [];

  return (
    <section ref={sectionRef} id="about" data-atmosphere="about" data-live={sectionInView} aria-label={`About ${ownerInfo?.full_name ?? 'the portfolio owner'}`} className={`about-dashboard ${layout.section}`}>
      <div className={layout.grid}>
        <motion.div {...monitorEnter} onAnimationComplete={handleMonitorOpen} className={`panel ${layout.identity}`}>
        <section ref={monitorRef} aria-label="Profile">
          <header className={layout.topBar}>
            <div className="flex min-w-0 items-center gap-3 font-mono text-xs text-foreground-muted">
              <StatusDot active />
              <span className="truncate">user_profile.exe</span>
            </div>
            <button type="button" onClick={toggleSound} aria-pressed={soundEnabled} aria-label={soundEnabled ? 'Disable interface sounds' : 'Enable interface sounds'} className="chip cursor-pointer">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 10v4h4l5 4V6l-5 4H4Z" />{soundEnabled ? <><path d="M17 9a5 5 0 0 1 0 6M19.5 6.5a9 9 0 0 1 0 11" /></> : <path d="m17 9 5 6m0-6-5 6" />}</svg>
              Sound {soundEnabled ? 'on' : 'off'}
            </button>
          </header>
          <div className={layout.identityBody}>
                <motion.div initial={{ opacity: 0, scale: 0.94 }} whileInView={{ opacity: 1, scale: 1 }} viewport={inView} transition={{ duration: 1.3, delay: 0.15, ease }} className={layout.portrait}>
                <div className="group/portrait relative">
                  <button type="button" aria-label="Flip profile card to see the San Station logo" aria-pressed={flipped} onClick={() => setFlipped((current) => !current)} className="group relative block aspect-[4/3] w-full cursor-pointer rounded-panel text-left">
                    <motion.div animate={{ rotateY: flipped ? 180 : 0 }} transition={{ duration: reduceMotion ? 0 : 0.82, ease: [0.22, 1, 0.36, 1] }} style={{ transformStyle: 'preserve-3d' }} className="portrait-glow relative h-full w-full rounded-panel">
                      <div className="absolute inset-0 overflow-hidden rounded-panel border border-border-strong bg-surface-sunken [backface-visibility:hidden]">
                        <div className={`absolute inset-0 ${buffering ? 'ambient-motion tv-detune' : ''}`}>
                          {profileImages.length > 0 && <motion.div key={profileImages[safeImageIndex].file_url} initial={reduceMotion ? false : { x: '-3%', y: '9%', skewX: -7, filter: 'grayscale(1) contrast(1.9) brightness(1.7)' }} animate={{ x: ['-3%', '2%', '-0.6%', '0%'], y: ['9%', '-4%', '1%', '0%'], skewX: [-7, 4, -1, 0], filter: ['grayscale(1) contrast(1.9) brightness(1.7)', 'grayscale(.8) contrast(1.4) brightness(1.2)', 'grayscale(.3) contrast(1.1) brightness(1.05)', 'grayscale(0) contrast(1) brightness(1)'] }} transition={{ duration: reduceMotion ? 0 : 0.75, ease: 'easeOut' }} className="absolute inset-0">
                            <Image src={profileImages[safeImageIndex].file_url} alt={`${ownerInfo?.full_name ?? 'Profile'} portrait ${safeImageIndex + 1}`} fill sizes="(max-width: 1024px) 90vw, 30vw" unoptimized onLoad={() => setPortraitLoaded(true)} onError={() => setPortraitLoaded(true)} className="object-cover object-center" />
                          </motion.div>}
                          {profileImages.length === 0 && <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(ellipse_at_50%_35%,rgba(57,190,255,.25),transparent_60%)] font-mono text-xs text-slate-300">No profile images</div>}
                          {profileImages.length > 0 && !portraitLoaded && <div aria-hidden="true" className="skeleton-shimmer absolute inset-0" />}
                        </div>
                        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgba(5,9,24,.6))]" />
                        {monitorInView && monitorReady && !buffering && !reduceMotion && <motion.span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-8 bg-gradient-to-b from-transparent via-cyan-200/15 to-transparent" animate={{ y: ['-120%', '1500%'], opacity: [0, 0.75, 0] }} transition={{ duration: 1.2, delay: 3.5, repeat: Infinity, repeatDelay: 6.5, ease: 'linear' }} />}
                        <span aria-hidden="true" className="absolute left-3 top-3 h-8 w-8 rounded-tl-lg border-l-2 border-t-2 border-white/80" />
                        <span aria-hidden="true" className="absolute right-3 top-3 h-8 w-8 rounded-tr-lg border-r-2 border-t-2 border-white/80" />
                        <span className="absolute bottom-5 left-4 font-mono text-[11px] text-white/90">San Station / Profile</span>
                      </div>
                      <div className="absolute inset-0 grid place-items-center overflow-hidden rounded-panel border border-border-strong bg-[radial-gradient(ellipse_at_50%_20%,rgba(45,104,184,.4),transparent_55%),linear-gradient(145deg,#101b38,#030914_75%)] [backface-visibility:hidden] [transform:rotateY(180deg)]">
                        <div className="flex flex-col items-center gap-4 text-center">
                          <svg viewBox="0 0 90 70" className="h-20 w-24 text-[#d8efff] drop-shadow-[0_0_12px_rgba(99,196,255,.85)]" fill="none" aria-hidden="true"><ellipse cx="45" cy="35" rx="40" ry="14" stroke="currentColor" strokeWidth="2" transform="rotate(-24 45 35)"/><ellipse cx="45" cy="35" rx="22" ry="22" stroke="currentColor" strokeWidth="2"/><path d="m11 51 68-31" stroke="currentColor" strokeWidth="2"/><circle cx="45" cy="35" r="4" fill="currentColor"/></svg>
                          <span className="font-mono text-sm text-white">San Station</span>
                          <span className="h-px w-24 bg-gradient-to-r from-transparent via-cyan-200 to-transparent" />
                          <span className="text-xs text-slate-300">Building beyond the horizon</span>
                        </div>
                      </div>
                    </motion.div>
                  </button>
                  {monitorReady && profileImages.length > 1 && !flipped && <div className="absolute bottom-3 right-3 z-20 flex items-center gap-1 rounded-full border border-white/30 bg-[#070918]/85 px-1.5 py-1">
                    <button type="button" aria-label="Show previous portrait" onClick={() => requestImage(-1)} className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-lg leading-none text-white transition hover:bg-cyan-100/15 -outline-offset-2">‹</button>
                    <span aria-live="polite" className="min-w-11 text-center font-mono text-[11px] text-white/90">{String(safeImageIndex + 1).padStart(2, '0')}/{String(profileImages.length).padStart(2, '0')}</span>
                    <button type="button" aria-label="Show next portrait" onClick={() => requestImage(1)} className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-lg leading-none text-white transition hover:bg-cyan-100/15 -outline-offset-2">›</button>
                  </div>}
                  <AnimatePresence>{buffering && monitorReady && !flipped && <TvStatic key="static" still={reduceMotion} />}</AnimatePresence>
                </div>
                  <p className="mt-4 text-center text-xs text-foreground-muted">{flipped ? 'Tap to return to profile' : 'Click or tap to flip'}</p>
                </motion.div>


            <div className="min-w-0">
              <AboutHeading className={layout.heading}>
                <MaskText text={`Hello, I'm ${ownerInfo?.full_name ?? 'the portfolio owner'}`} />
              </AboutHeading>
              <motion.div initial="hidden" whileInView="visible" viewport={inView} variants={stagger(0.08, 0.25)}>
                {ownerInfo && <motion.p variants={rise} className="mt-5 text-lg text-foreground-accent">{ownerInfo.position}</motion.p>}
                <ul className={layout.contacts}>
                  {contacts.map((item) => (
                    <motion.li key={item.label} variants={rise} className={layout.contact}>
                      <DetailIcon kind={item.icon} />
                      <div className="min-w-0">
                        <p className="break-words text-[0.9375rem] font-medium leading-snug text-foreground">{item.href ? <a href={item.href} className="transition-colors hover:text-foreground-accent">{item.value}</a> : item.value}</p>
                        <p className="mt-1 text-[0.8125rem] text-foreground-muted">{item.label}</p>
                      </div>
                    </motion.li>
                  ))}
                </ul>
                {socials.length > 0 && (
                  <motion.div variants={rise} className="flex flex-wrap gap-x-7 gap-y-3 border-t border-border pt-6 text-[0.9375rem]">
                    {socials.map(([label, href]) => (
                      <a key={label} href={href} target={label === 'Email' ? undefined : '_blank'} rel={label === 'Email' ? undefined : 'noreferrer'} className="trace-link text-foreground-accent">{label}</a>
                    ))}
                  </motion.div>
                )}
              </motion.div>
            </div>
          </div>
        </section>
        </motion.div>

        <div className={layout.intro}>
          <p className={layout.lead}><MaskText each={0.035} text={lead} /></p>
          {body && <ScrollWords text={body} className={layout.body} />}
        </div>

          <motion.div initial="hidden" whileInView="visible" viewport={inView} variants={focusEnter} className={`panel overflow-hidden ${layout.focus}`}>
            <motion.div aria-hidden="true" style={{ y: reduceMotion ? 0 : drift }} className="pointer-events-none absolute -right-52 top-0 h-[420px] w-[420px] opacity-35 sm:-right-28 sm:opacity-60"><Emblem className="inset-0" /></motion.div>
            <section aria-labelledby="focus-title" className="relative">
              <h3 id="focus-title" className={layout.title}>Right now</h3>
              <ul className="list-none">
                {metrics.currentRoles.map((role) => (
                  <motion.li key={role._id} variants={rise} className="mt-5 flex items-center gap-4">
                    <RemoteIcon name={role.company_name} src={role.image.file_url} className="h-12 w-12 shrink-0" />
                    <div className="min-w-0">
                      <p className="font-medium text-foreground">{role.position}</p>
                      <p className="mt-0.5 text-sm text-foreground-muted">{role.company_name}, {role.work_mode} {role.employmentType}</p>
                    </div>
                  </motion.li>
                ))}
                {university && (
                  <motion.li variants={rise} className="mt-5 flex items-center gap-4">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-border-strong bg-surface"><DetailIcon kind="education" /></span>
                    <div className="min-w-0">
                      <p className="font-medium text-foreground">{university.name}</p>
                      <p className="mt-0.5 text-sm text-foreground-muted">CGPA {university.cgpa}, {universityYears}</p>
                    </div>
                  </motion.li>
                )}
              </ul>
            </section>
            {currentStack.length > 0 && (
              <section aria-labelledby="stack-title" className="relative">
                <h3 id="stack-title" className={layout.title}>Working with</h3>
                <ul className="mt-4 flex list-none flex-wrap gap-2.5">
                  {currentStack.map((item) => (
                    <motion.li key={item.tech} variants={rise}>
                      <span className="chip group/chip py-1.5 pl-1.5"><RemoteIcon name={item.tech} src={item.images} className="h-7 w-7 transition-transform duration-500 ease-cinematic group-hover/chip:scale-110" />{item.tech}</span>
                    </motion.li>
                  ))}
                </ul>
              </section>
            )}
            {(ownerInfo?.interests.length ?? 0) > 0 && (
              <section aria-labelledby="interests-title" className="relative">
                <h3 id="interests-title" className={layout.title}>Interests</h3>
                <ul className="mt-4 flex list-none flex-wrap gap-2.5">
                  {ownerInfo?.interests.map((interest, index) => (
                    <motion.li key={`${interest.interest}-${index}`} variants={rise}>
                      <span className={`chip group/chip ${interest.image ? 'py-1.5 pl-1.5' : ''}`}>{interest.image && <RemoteIcon name={interest.interest} src={interest.image} className="h-7 w-7 transition-transform duration-500 ease-cinematic group-hover/chip:-rotate-12 group-hover/chip:scale-110" />}{interest.interest}</span>
                    </motion.li>
                  ))}
                </ul>
              </section>
            )}
          </motion.div>

        <SkillConstellation groups={metrics.groups} total={metrics.skillCount} />
        <StatPanels metrics={metrics} leetcodeUrl={ownerInfo?.leetcode_url} />
        <Diagnostics metrics={metrics} hasResume={Boolean(ownerInfo?.resume)} studying={Boolean(university?.timeline.isCurrent)} />
      </div>
    </section>
  );
}
