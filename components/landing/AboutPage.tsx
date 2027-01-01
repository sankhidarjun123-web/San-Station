'use client';

import Image from 'next/image';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'motion/react';
import { useMediaQuery } from '@/components/motion/useMediaQuery';
import MaskText from '@/components/motion/MaskText';
import ScrollWords from '@/components/motion/ScrollWords';
import { ease, inView, rise, stagger } from '@/components/motion/tokens';
import type { PortfolioOwner } from '@/features/portfolioTypes';

const bufferDuration = 1250;
const autoAdvanceDelay = 6200;

type DetailKind = "education" | "pin" | "home" | "briefcase-business" | "mail" | "phone";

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

  if (kind === "home")
    return (
      <svg {...shared}>
        <path d="m3 15 13-11 13 11M7 13v15h18V13M13 28V18h6v10" />
      </svg>
    );

  if (kind === "briefcase-business")
    return (
      <svg {...shared}>
        <rect x="4" y="10" width="24" height="17" rx="2" />
        <path d="M11 10V6h10v4M4 17h24M13 17v3h6v-3" />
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

const systemReadings = [
  { label: 'Health Check', value: '100%', level: 1 },
  { label: 'Connection', value: 'Stable', level: 0.94 },
  { label: 'Frequency', value: '5.8 GHz', level: 0.72 },
  { label: 'Temperature', value: '36.4 °C', level: 0.58 },
  { label: 'System Load', value: '28%', level: 0.28 },
];

const scanLog = ['Profile loaded', 'Stats synced', 'Info verified', 'Modules online'];
const signalBars = [12, 18, 23, 28, 34, 40, 28, 21];

const diagnosticsTitle = 'mb-3 font-mono text-xs text-foreground-accent';

function SystemStatus() {
  return (
    <aside aria-label="Fictional system diagnostics">
      <h3 className={diagnosticsTitle}>System status</h3>
      <div className="grid grid-cols-2 gap-x-5 gap-y-3.5 2xl:grid-cols-1">
        {systemReadings.map((reading, index) => (
          <div key={reading.label}>
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className="text-foreground-secondary">{reading.label}</span>
              <span className="font-mono text-foreground-muted">{reading.value}</span>
            </div>
            <div aria-hidden="true" className="mt-2 h-px bg-border-strong">
              <motion.div className="h-[3px] -translate-y-px origin-left bg-primary" initial={{ scaleX: 0 }} whileInView={{ scaleX: reading.level }} viewport={{ once: true }} transition={{ duration: 1.4, delay: 0.3 + index * 0.1, ease }} />
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}

function ScanLog() {
  return (
    <aside aria-label="Fictional scan log and signal strength">
      <h3 className={diagnosticsTitle}>Scan log</h3>
      <motion.ul initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger(0.14, 0.4)} className="list-none space-y-2.5 text-xs text-foreground-secondary">
        {scanLog.map((log) => (
          <motion.li key={log} variants={rise} className="flex items-center justify-between gap-2">
            {log}
            <svg aria-hidden="true" viewBox="0 0 12 12" className="h-3 w-3 text-primary" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="m2 6.5 2.6 2.5L10 3.5" /></svg>
          </motion.li>
        ))}
      </motion.ul>
      <div className="mt-5 flex items-end justify-between gap-3">
        <div aria-hidden="true" className="flex h-10 items-end gap-1">
          {signalBars.map((height, index) => (
            <motion.i key={index} className="w-1 origin-bottom bg-primary" style={{ height }} initial={{ scaleY: 0 }} whileInView={{ scaleY: 1 }} viewport={{ once: true }} transition={{ delay: 0.5 + index * 0.06, duration: 0.9, ease }} />
          ))}
        </div>
        <p className="font-mono text-xs text-foreground-muted">Signal 98%</p>
      </div>
    </aside>
  );
}

/** Owns its own ticking progress so the rest of the section doesn't re-render. */
function BufferingOverlay({ running, reduceMotion }: { running: boolean; reduceMotion: boolean }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!running) return;
    const startedAt = performance.now();
    const interval = window.setInterval(() => {
      const next = Math.min(100, Math.round(((performance.now() - startedAt) / bufferDuration) * 100));
      setProgress(next);
      if (next === 100) window.clearInterval(interval);
    }, 50);
    return () => window.clearInterval(interval);
  }, [running]);

  return (
    <div role="status" aria-live="polite" className="absolute inset-0 z-10 grid place-items-center overflow-hidden rounded-panel bg-[#05060f]/70 px-4 text-center text-white">
                    <motion.div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-transparent via-cyan-200/30 to-transparent" animate={reduceMotion ? undefined : { y: ['-120%', '1000%'] }} transition={{ duration: 1.05, ease: 'linear', repeat: Infinity }} />
                    <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-35 [background-image:linear-gradient(rgba(142,224,255,.18)_1px,transparent_1px)] [background-size:100%_5px]" />
                    <span aria-hidden="true" className="absolute left-[18%] top-[35%] h-1 w-1 motion-safe:animate-pulse rounded-full bg-cyan-100 shadow-[0_0_8px_3px_rgba(98,220,255,.8)]" />
                    <span aria-hidden="true" className="absolute right-[20%] top-[62%] h-1 w-1 motion-safe:animate-pulse rounded-full bg-sky-100 shadow-[0_0_8px_3px_rgba(77,170,255,.8)]" />
                    <div className="relative z-[1] flex w-full max-w-[210px] flex-col items-center">
                      <svg viewBox="0 0 72 72" className="mb-3 h-[68px] w-[68px] -rotate-90" aria-hidden="true"><circle cx="36" cy="36" r="30" fill="rgba(4,18,36,.65)" stroke="rgba(162,226,255,.18)" strokeWidth="2"/><circle cx="36" cy="36" r="30" fill="none" stroke="var(--primary)" strokeWidth="2.5" strokeLinecap="round" strokeDasharray={Math.PI * 60} strokeDashoffset={Math.PI * 60 * (1 - progress / 100)} className="transition-[stroke-dashoffset] duration-75" /></svg>
                      <span className="absolute top-[21px] font-mono text-lg font-semibold tabular-nums text-white">{progress}%</span>
                      <span className="font-mono text-[11px] text-white/90">Buffering image…</span>
                      <div className="mt-2.5 h-1 w-full overflow-hidden bg-white/15"><div className="h-full bg-gradient-to-r from-primary to-accent transition-[width] duration-75" style={{ width: `${progress}%` }} /></div>
                      <span className="mt-2 font-mono text-[11px] text-white/70">Retrieving profile frame</span>
                    </div>
                  </div>
  );
}

export default function AboutPage({ ownerInfo, projectCount, skillCount, standalone = false }: { ownerInfo: PortfolioOwner | null; projectCount: number; skillCount: number; standalone?: boolean }) {
  const profileImages = useMemo(() => ownerInfo?.profile_images ?? [], [ownerInfo]);
  const details = ownerInfo ? [
    { title: ownerInfo.university.name, subtitle: `CGPA ${ownerInfo.university.cgpa} · ${new Date(ownerInfo.university.timeline.startDate).getFullYear()} - ${ownerInfo.university.timeline.isCurrent ? 'Present' : ownerInfo.university.timeline.endDate ? new Date(ownerInfo.university.timeline.endDate).getFullYear() : 'Completed'}`, icon: 'education' as const },
    { title: ownerInfo.location, subtitle: 'Location', icon: 'pin' as const },
    { title: ownerInfo.position, subtitle: 'Current position', icon: 'briefcase-business' as const },
    { title: ownerInfo.email, subtitle: 'Email', icon: 'mail' as const },
    { title: ownerInfo.contact_no, subtitle: 'Phone', icon: 'phone' as const },
  ] : [];
  const [flipped, setFlipped] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);
  const [pendingImageIndex, setPendingImageIndex] = useState<number | null>(profileImages.length ? 0 : null);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [audioReady, setAudioReady] = useState(false);
  const [monitorReady, setMonitorReady] = useState(false);
  const monitorRef = useRef<HTMLElement>(null);
  const audioContext = useRef<AudioContext | null>(null);
  const bufferAudio = useRef<{ carrier: OscillatorNode; modulator: OscillatorNode; gain: GainNode } | null>(null);
  const monitorOpened = useRef(false);
  const openingSoundPlayed = useRef(false);
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const AboutHeading = standalone ? 'h1' : 'h2';
  const monitorInView = useInView(monitorRef, { once: false, margin: '100px 0px' });
  const portraitFlipped = flipped || hovered;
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
    const timeout = window.setTimeout(() => {
      setImageIndex(pendingImageIndex);
      setPendingImageIndex(null);
    }, bufferDuration);
    return () => window.clearTimeout(timeout);
  }, [monitorInView, monitorReady, pendingImageIndex]);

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
    <section id="about" data-atmosphere="about" aria-label={`About ${ownerInfo?.full_name ?? 'the portfolio owner'}`} className="relative scroll-mt-16 px-3 py-20 sm:px-8 sm:py-28 lg:px-12">
      <motion.div
        {...monitorEnter}
        onAnimationComplete={handleMonitorOpen}
        className="panel mx-auto w-full max-w-[1440px]"
      >
        <section ref={monitorRef} aria-label="San Station holographic personal profile terminal">
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3.5 sm:px-8">
            <div className="flex min-w-0 items-center gap-3 font-mono text-xs text-foreground-muted">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
              <span className="truncate">user_profile.exe</span>
            </div>
            <button type="button" onClick={toggleSound} aria-pressed={soundEnabled} aria-label={soundEnabled ? 'Disable interface sounds' : 'Enable interface sounds'} className="chip cursor-pointer">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 10v4h4l5 4V6l-5 4H4Z" />{soundEnabled ? <><path d="M17 9a5 5 0 0 1 0 6M19.5 6.5a9 9 0 0 1 0 11" /></> : <path d="m17 9 5 6m0-6-5 6" />}</svg>
              Sound {soundEnabled ? 'on' : 'off'}
            </button>
          </header>

          <div className="grid 2xl:grid-cols-[minmax(0,1fr)_230px]">
            <div className="min-w-0 px-5 py-8 sm:px-8 sm:py-12 lg:px-12">
              <div className="grid items-center gap-10 md:grid-cols-2 lg:gap-16">
                <motion.div initial={{ opacity: 0, scale: 0.94 }} whileInView={{ opacity: 1, scale: 1 }} viewport={inView} transition={{ duration: 1.3, delay: 0.15, ease }} className="relative mx-auto w-full max-w-[560px]">
                <div onMouseEnter={() => { if (window.matchMedia('(hover: hover)').matches) setHovered(true); }} onMouseLeave={() => { if (window.matchMedia('(hover: hover)').matches) setHovered(false); }} className="relative">
                  <button type="button" aria-label="Flip profile card to see the San Station logo" aria-pressed={flipped} onClick={() => setFlipped((current) => !current)} className="group relative block aspect-[4/3] w-full cursor-pointer rounded-panel text-left">
                    <motion.div animate={{ rotateY: portraitFlipped ? 180 : 0 }} transition={{ duration: reduceMotion ? 0 : 0.82, ease: [0.22, 1, 0.36, 1] }} style={{ transformStyle: 'preserve-3d' }} className="relative h-full w-full rounded-panel">
                      <div className="absolute inset-0 overflow-hidden rounded-panel border border-border-strong bg-surface-sunken [backface-visibility:hidden]">
                        <div className={`absolute inset-0 transition-[filter,opacity] duration-300 ${buffering ? 'brightness-[.38] saturate-50' : ''}`}>
                          <AnimatePresence mode="wait">
                            {profileImages.length > 0 && <motion.div key={profileImages[safeImageIndex].file_url} initial={reduceMotion ? false : { opacity: 0, scale: 1.035, filter: 'brightness(1.5) saturate(1.4)' }} animate={{ opacity: 1, scale: 1, filter: 'brightness(1) saturate(1)' }} exit={{ opacity: 0, filter: 'brightness(.5)' }} transition={{ duration: reduceMotion ? 0 : 0.48, ease: 'easeOut' }} className="absolute inset-0">
                              <Image src={profileImages[safeImageIndex].file_url} alt={`${ownerInfo?.full_name ?? 'Profile'} portrait ${safeImageIndex + 1}`} fill sizes="(max-width: 1024px) 90vw, 30vw" unoptimized className="object-cover object-center" />
                            </motion.div>}
                            {profileImages.length === 0 && <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(ellipse_at_50%_35%,rgba(57,190,255,.25),transparent_60%)] font-mono text-xs text-slate-300">No profile images</div>}
                          </AnimatePresence>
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
                  {/* Hover flips the card, so pointing at these controls turns it back to the portrait. */}
                  {monitorReady && profileImages.length > 1 && !flipped && <div onMouseEnter={() => setHovered(false)} onMouseLeave={() => { if (window.matchMedia('(hover: hover)').matches) setHovered(true); }} className="absolute bottom-3 right-3 z-20 flex items-center gap-1 rounded-full border border-white/30 bg-[#070918]/85 px-1.5 py-1">
                    <button type="button" aria-label="Show previous portrait" onClick={() => requestImage(-1)} className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-lg leading-none text-white transition hover:bg-cyan-100/15 -outline-offset-2">‹</button>
                    <span aria-live="polite" className="min-w-11 text-center font-mono text-[11px] text-white/90">{String(safeImageIndex + 1).padStart(2, '0')}/{String(profileImages.length).padStart(2, '0')}</span>
                    <button type="button" aria-label="Show next portrait" onClick={() => requestImage(1)} className="grid h-8 w-8 cursor-pointer place-items-center rounded-full text-lg leading-none text-white transition hover:bg-cyan-100/15 -outline-offset-2">›</button>
                  </div>}
                  {buffering && monitorReady && !portraitFlipped && <BufferingOverlay key={pendingImageIndex} running={monitorInView} reduceMotion={reduceMotion} />}
                </div>
                  <p className="mt-4 text-center text-xs text-foreground-muted">{flipped ? 'Tap to return to profile' : 'Hover or tap to flip'}</p>
                </motion.div>

                <section aria-labelledby="about-profile-title" className="min-w-0">
                  <AboutHeading id="about-profile-title" className="font-display text-[clamp(2rem,3.9vw,3.5rem)] font-semibold leading-[1.04] tracking-[-0.045em]">
                    <MaskText text={`Hello, I'm ${ownerInfo?.full_name ?? 'the portfolio owner'}`} />
                  </AboutHeading>
                  <motion.div initial="hidden" whileInView="visible" viewport={inView} variants={stagger(0.08, 0.25)}>
                    <ul className="mt-8 grid list-none gap-x-8 gap-y-5 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
                      {details.map((item) => (
                        <motion.li key={item.icon} variants={rise} className="flex items-start gap-3.5">
                          <DetailIcon kind={item.icon} />
                          <div className="min-w-0">
                            <p className="break-words text-[0.9375rem] font-medium leading-snug text-foreground">{item.title}</p>
                            <p className="mt-1 text-[0.8125rem] text-foreground-muted">{item.subtitle}</p>
                          </div>
                        </motion.li>
                      ))}
                    </ul>
                    {socials.length > 0 && (
                      <motion.div variants={rise} className="mt-8 flex flex-wrap gap-x-7 gap-y-3 border-t border-border pt-6 text-[0.9375rem]">
                        {socials.map(([label, href]) => (
                          <a key={label} href={href} target={label === 'Email' ? undefined : '_blank'} rel={label === 'Email' ? undefined : 'noreferrer'} className="trace-link text-foreground-accent">{label}</a>
                        ))}
                      </motion.div>
                    )}
                  </motion.div>
                </section>
              </div>

              <section aria-labelledby="about-expanded-title" className="mt-16 sm:mt-24">
                <AboutHeading id="about-expanded-title" className="font-display text-[clamp(1.5rem,2.4vw,2.1rem)] font-semibold tracking-[-0.035em]">
                  <MaskText text="A little more about me" />
                </AboutHeading>
                <ScrollWords
                  text={ownerInfo?.description || 'Profile information is not available yet.'}
                  className="mt-5 max-w-[56ch] text-[clamp(1.1rem,1.65vw,1.5rem)] leading-[1.6] text-foreground"
                />
              </section>

              <div className="mt-14 grid gap-10 border-t border-border pt-10 sm:mt-20 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-20">
                <dl aria-label="Quick stats" className="flex gap-10 sm:gap-16">
                  {[
                    ['CGPA', ownerInfo?.university.cgpa || '—'],
                    ['Skills', String(skillCount)],
                    ['Projects', String(projectCount)],
                  ].map(([label, value], index) => (
                    <div key={label} className="flex flex-col-reverse justify-end">
                      <dt className="mt-2 text-sm text-foreground-muted">{label}</dt>
                      <dd className="font-display text-[clamp(2.4rem,4.4vw,3.75rem)] font-semibold leading-none tracking-[-0.05em] text-foreground"><MaskText by="char" text={value} delay={index * 0.12} /></dd>
                    </div>
                  ))}
                </dl>

                <section aria-labelledby="interests-title">
                  <h3 id="interests-title" className="text-sm font-normal text-foreground-muted [font-family:inherit]">Interests</h3>
                  <motion.ul initial="hidden" whileInView="visible" viewport={inView} variants={stagger(0.05)} className="mt-4 flex list-none flex-wrap gap-2.5">
                    {(ownerInfo?.interests ?? []).map((interest, index) => (
                      <motion.li key={`${interest.interest}-${index}`} variants={rise}>
                        <span className={`chip ${interest.image ? 'py-1.5 pl-1.5' : ''}`}>{interest.image && <span className="logo-plate h-7 w-7"><img src={interest.image} alt="" className="h-[62%] w-[62%] object-contain" /></span>}{interest.interest}</span>
                      </motion.li>
                    ))}
                  </motion.ul>
                </section>
              </div>
            </div>

            <div className="grid content-start gap-10 border-t border-border px-5 py-8 sm:grid-cols-2 sm:px-8 lg:px-12 2xl:grid-cols-1 2xl:border-l 2xl:border-t-0 2xl:px-7 2xl:py-12">
              <SystemStatus />
              <ScanLog />
            </div>
          </div>
        </section>
      </motion.div>
    </section>
  );
}
