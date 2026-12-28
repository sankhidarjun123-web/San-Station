'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'motion/react';
import StarField from '@/components/ui/StarField';
import { technologies } from '@/components/landing/SkillsSection';
import { projectCount } from '@/components/landing/ProjectSection';

const interests = [
  { name: 'Gaming', icon: 'game' },
  { name: 'Movies', icon: 'movie' },
  { name: 'Reading', icon: 'book' },
  { name: 'Music', icon: 'music' },
  { name: 'Coding', icon: 'code' },
] as const;

const profileImages = [
  { src: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=1100&q=85', alt: 'Temporary portrait placeholder, image one' },
  { src: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1100&q=85', alt: 'Temporary portrait placeholder, image two' },
  { src: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1100&q=85', alt: 'Temporary portrait placeholder, image three' },
];

const bufferDuration = 1250;
const autoAdvanceDelay = 6200;

const details = [
  { title: 'B.Tech – 3rd Year', subtitle: 'Computer Science Engineering', icon: 'education' },
  { title: 'JECRC University', subtitle: 'University', icon: 'education' },
  { title: 'Jaipur, Rajasthan', subtitle: 'Currently living', icon: 'pin' },
  { title: 'Jodhpur, Rajasthan', subtitle: 'Hometown', icon: 'home' },
  { title: 'Full Stack Developer', subtitle: 'Building · Learning · Shipping', icon: 'rocket' },
] as const;

function DetailIcon({ kind }: { kind: (typeof details)[number]['icon'] }) {
  const shared = { viewBox: '0 0 32 32', className: 'h-7 w-7 shrink-0 text-sky-600 dark:text-sky-300', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true as const };
  if (kind === 'education') return <svg {...shared}><path d="m2.5 11 13.5-7 13.5 7L16 18 2.5 11Z" fill="currentColor" stroke="none"/><path d="M8 14v7c4.5 4 11.5 4 16 0v-7M28 12v9"/><circle cx="28" cy="23" r="1.5" fill="currentColor" stroke="none"/></svg>;
  if (kind === 'pin') return <svg {...shared}><path d="M25 13c0 7-9 16-9 16S7 20 7 13a9 9 0 1 1 18 0Z" fill="currentColor" stroke="none"/><circle cx="16" cy="13" r="3" fill="#081629" stroke="none"/></svg>;
  if (kind === 'home') return <svg {...shared}><path d="m3 15 13-11 13 11M7 13v15h18V13M13 28V18h6v10" fill="currentColor" stroke="none"/><path d="m3 15 13-11 13 11" stroke="#b8d9ff"/></svg>;
  return <svg {...shared}><path d="m18 4 10-2-2 10-5-3-3-5ZM18 4 7 15m7-5-7 3-4 6 7-1m4-8-1 7 5-5"/><path d="m8 21-4 4 3 3 4-4m7-11 5 5-5 5-5-5" fill="currentColor" stroke="none"/></svg>;
}

function StatIcon({ kind }: { kind: 'education' | 'code' | 'projects' }) {
  if (kind === 'education') return <svg viewBox="0 0 40 40" className="h-10 w-10 text-sky-600 dark:text-sky-400" fill="currentColor" aria-hidden="true"><path d="m2 13 18-9 18 9-18 9L2 13Zm6 4v10c7 6 17 6 24 0V17l-12 6L8 17Zm26-2v13h3V14l-3 1Z" /></svg>;
  if (kind === 'code') return <svg viewBox="0 0 40 40" className="h-10 w-10 text-sky-700 dark:text-cyan-300" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m14 10-10 10 10 10M26 10l10 10-10 10M23 6l-6 28" /></svg>;
  return <svg viewBox="0 0 40 40" className="h-10 w-10 text-sky-700 dark:text-cyan-300" fill="currentColor" aria-hidden="true"><path d="M20 3 36 12v16l-16 9L4 28V12l16-9Zm0 7L10 16v8l10 6 10-6v-8L20 10Z" /><path d="m20 13 9 5-9 5-9-5 9-5Zm-9 8 9 5 9-5v5l-9 5-9-5v-5Z" /></svg>;
}

function InterestIcon({ kind }: { kind: (typeof interests)[number]['icon'] }) {
  const shared = { viewBox: '0 0 24 24', className: 'h-[17px] w-[17px] text-sky-700 dark:text-cyan-300', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true as const };
  if (kind === 'game') return <svg {...shared}><path d="M7 8h10a5 5 0 0 1 4.8 6.4l-1 3.2a2 2 0 0 1-3.3.9L15 16H9l-2.5 2.5a2 2 0 0 1-3.3-.9l-1-3.2A5 5 0 0 1 7 8Z"/><path d="M7 11v4m-2-2h4m6-1h.01M18 14h.01"/></svg>;
  if (kind === 'movie') return <svg {...shared}><path d="M3 7h18v14H3zM3 7l3-4 3 4 3-4 3 4 3-4 3 4"/><path d="M3 12h18"/></svg>;
  if (kind === 'book') return <svg {...shared}><path d="M12 7c-2-2-5-3-9-2v14c4-1 7 0 9 2m0-14c2-2 5-3 9-2v14c-4-1-7 0-9 2m0-14v16"/></svg>;
  if (kind === 'music') return <svg {...shared}><path d="M9 18V5l12-2v13M9 8l12-2"/><ellipse cx="6" cy="18.5" rx="3" ry="2.5"/><ellipse cx="18" cy="16.5" rx="3" ry="2.5"/></svg>;
  return <svg {...shared}><path d="m8 5-6 7 6 7m8-14 6 7-6 7m-2-16-4 18"/></svg>;
}

const systemReadings = [
  { label: 'Health Check', value: '100%', width: '100%', icon: '♥' },
  { label: 'Connection', value: 'Stable', width: '94%', icon: '⌁' },
  { label: 'Frequency', value: '5.8 GHz', width: '72%', icon: '〰' },
  { label: 'Temperature', value: '36.4 °C', width: '58%', icon: '♨' },
  { label: 'System Load', value: '28%', width: '28%', icon: '▦' },
];

function LeftDiagnostics({ compact = false }: { compact?: boolean }) {
  return (
    <aside aria-label="Fictional system diagnostics" className={compact ? 'grid grid-cols-2 gap-3' : 'hidden border-r border-cyan-700/25 pr-3 xl:block'}>
      <h2 className={compact ? 'col-span-2 mb-1 font-mono text-[10px] tracking-[.16em] text-cyan-700 dark:text-cyan-200' : 'mb-3 font-mono text-[10px] font-semibold tracking-[.16em] text-cyan-700 dark:text-cyan-200'}>SYSTEM STATUS</h2>
      {systemReadings.map((reading) => <div key={reading.label} className={compact ? 'border-t border-cyan-700/15 pt-2 dark:border-cyan-200/15' : 'mb-3 border-b border-cyan-700/15 pb-3 dark:border-cyan-200/15'}>
        <div className="flex items-center gap-2"><span aria-hidden="true" className="w-6 text-center text-lg text-sky-600 dark:text-cyan-300">{reading.icon}</span><div className="min-w-0"><p className="text-[10px] font-medium leading-4 text-[#284e6a] dark:text-cyan-100">{reading.label}</p><p className="font-mono text-[10px] leading-4 text-[#4d667b] dark:text-sky-200/75">{reading.value}</p></div></div>
        <div aria-hidden="true" className="ml-8 mt-1 h-1 overflow-hidden bg-sky-900/10 dark:bg-cyan-100/10"><motion.div className="h-full bg-cyan-500 shadow-[0_0_7px_rgba(54,207,255,.75)] dark:bg-cyan-300" initial={{ width: 0 }} whileInView={{ width: reading.width }} viewport={{ once: true }} transition={{ duration: 0.8, ease: 'easeOut' }} /></div>
      </div>)}
    </aside>
  );
}

function RightDiagnostics({ compact = false }: { compact?: boolean }) {
  const logs = ['PROFILE LOADED', 'STATS SYNCED', 'INFO VERIFIED', 'MODULES ONLINE'];
  return (
    <aside aria-label="Fictional scan log and signal strength" className={compact ? 'grid grid-cols-2 gap-x-4 gap-y-2' : 'hidden border-l border-cyan-700/25 pl-3 xl:block'}>
      <h2 className={compact ? 'col-span-2 mb-1 font-mono text-[10px] tracking-[.16em] text-cyan-700 dark:text-cyan-200' : 'mb-3 font-mono text-[10px] font-semibold tracking-[.16em] text-cyan-700 dark:text-cyan-200'}>SCAN.LOG</h2>
      {logs.map((log, index) => <div key={log} className="flex items-center justify-between gap-1 border-b border-cyan-700/15 py-2 text-[9px] text-[#31566e] dark:border-cyan-200/15 dark:text-cyan-100"><span>{log}</span><motion.span aria-hidden="true" className="text-sky-600 dark:text-cyan-300" initial={{ opacity: 0, scale: 0.5 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: index * 0.1, duration: 0.3 }}>✓</motion.span></div>)}
      <div className={compact ? 'col-span-2 mt-2 flex items-end justify-between gap-4 border-t border-cyan-700/15 pt-3 dark:border-cyan-200/15' : 'mt-4 border-t border-cyan-700/15 pt-3 dark:border-cyan-200/15'}>
        <div aria-hidden="true" className="mb-2 flex h-10 items-end gap-1">{[12, 18, 23, 28, 34, 40, 28, 21].map((height, index) => <motion.i key={height + index} className="w-1.5 bg-cyan-600 shadow-[0_0_6px_rgba(54,207,255,.6)] dark:bg-cyan-300" initial={{ height: 2 }} whileInView={{ height }} viewport={{ once: true }} transition={{ delay: index * 0.06, duration: 0.35 }} />)}</div>
        <p className="font-mono text-[9px] text-[#31566e] dark:text-cyan-100">SIGNAL <span className="font-semibold text-sky-700 dark:text-cyan-300">98%</span></p>
      </div>
    </aside>
  );
}

export default function AboutPage({ standalone = false }: { standalone?: boolean }) {
  const [flipped, setFlipped] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);
  const [pendingImageIndex, setPendingImageIndex] = useState<number | null>(0);
  const [bufferProgress, setBufferProgress] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [audioReady, setAudioReady] = useState(false);
  const [monitorReady, setMonitorReady] = useState(false);
  const monitorRef = useRef<HTMLElement>(null);
  const audioContext = useRef<AudioContext | null>(null);
  const bufferAudio = useRef<{ carrier: OscillatorNode; modulator: OscillatorNode; gain: GainNode } | null>(null);
  const monitorOpened = useRef(false);
  const openingSoundPlayed = useRef(false);
  const reduceMotion = Boolean(useReducedMotion());
  const AboutHeading = standalone ? 'h1' : 'h2';
  const monitorInView = useInView(monitorRef, { once: false, margin: '100px 0px' });
  const portraitFlipped = flipped || hovered;
  const buffering = pendingImageIndex !== null;

  useEffect(() => {
    profileImages.forEach(({ src }) => {
      const image = new window.Image();
      image.src = src;
    });
  }, []);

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
    const fromIndex = pendingImageIndex ?? imageIndex;
    setBufferProgress(0);
    setPendingImageIndex((fromIndex + direction + profileImages.length) % profileImages.length);
  }

  useEffect(() => {
    if (!monitorReady || !monitorInView || buffering) return;
    const timeout = window.setTimeout(() => {
      setBufferProgress(0);
      setPendingImageIndex((imageIndex + 1) % profileImages.length);
    }, autoAdvanceDelay);
    return () => window.clearTimeout(timeout);
  }, [buffering, imageIndex, monitorInView, monitorReady]);

  useEffect(() => {
    if (pendingImageIndex === null || !monitorReady || !monitorInView) return;
    const startedAt = performance.now();
    const interval = window.setInterval(() => {
      const progress = Math.min(100, Math.round(((performance.now() - startedAt) / bufferDuration) * 100));
      setBufferProgress(progress);
      if (progress === 100) {
        window.clearInterval(interval);
        setImageIndex(pendingImageIndex);
        setPendingImageIndex(null);
      }
    }, 32);
    return () => window.clearInterval(interval);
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
  const reveal = (delay = 0) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 22 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.16 },
    transition: { duration: reduceMotion ? 0 : 0.8, delay: reduceMotion ? 0 : delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  const monitorEnter = {
    initial: reduceMotion ? false : { opacity: 0, y: 56, scale: 0.975 },
    whileInView: { opacity: 1, y: 0, scale: 1 },
    viewport: { once: true, amount: 0.12 },
    transition: { duration: reduceMotion ? 0 : 1.85, ease: [0.22, 1, 0.36, 1] as const },
  };

  return (
    <section id="about" aria-label="About Arjun" className="relative isolate min-h-screen overflow-hidden bg-[#edf4fb] pb-8 pt-[108px] text-[#172b43] dark:bg-[#020914] dark:text-[#eaf4ff] sm:pt-[120px]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_17%_22%,rgba(63,104,255,.1),transparent_34%),radial-gradient(ellipse_at_84%_16%,rgba(54,170,255,.1),transparent_32%),radial-gradient(ellipse_at_50%_82%,rgba(23,107,196,.08),transparent_45%)] dark:bg-[radial-gradient(ellipse_at_17%_22%,rgba(63,104,255,.16),transparent_34%),radial-gradient(ellipse_at_84%_16%,rgba(54,170,255,.14),transparent_32%),radial-gradient(ellipse_at_50%_82%,rgba(23,107,196,.12),transparent_45%)]" />
      {monitorInView && <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 opacity-25 dark:opacity-70 [&_canvas]:pointer-events-none"><StarField /></div>}

      <div className="relative z-[1] mx-auto w-full max-w-[1840px] px-3 sm:px-5 lg:px-[3vw]">
        <div aria-hidden="true" className="relative mx-auto mb-1 h-32 w-[min(74%,1000px)] sm:h-40">
          <div className="absolute inset-x-[13%] top-0 h-[75%] bg-gradient-to-b from-cyan-400/20 via-sky-400/10 to-transparent [clip-path:polygon(38%_0,62%_0,100%_100%,0_100%)] dark:from-cyan-300/25 dark:via-sky-400/12" />
          {monitorInView && !reduceMotion && [0, 1, 2, 3].map((particle) => <motion.i key={particle} className="absolute left-1/2 top-[62%] h-1 w-1 rounded-full bg-cyan-400 shadow-[0_0_7px_2px_rgba(54,207,255,.65)]" style={{ marginLeft: `${(particle - 1.5) * 38}px` }} animate={{ y: [12, -48], opacity: [0, 0.75, 0] }} transition={{ duration: 1.7, delay: particle * 0.43, repeat: Infinity, repeatDelay: 1.8, ease: 'easeOut' }} />)}
          {monitorInView && !reduceMotion && <motion.div className="absolute left-1/2 top-[38%] h-20 w-[72%] -translate-x-1/2 rounded-[50%] border border-cyan-500/55 shadow-[0_0_24px_rgba(42,180,255,.28)] dark:border-cyan-300/65 dark:shadow-[0_0_30px_rgba(42,180,255,.45)]" animate={{ scaleX: [0.96, 1.04, 0.96], opacity: [0.45, 0.9, 0.45] }} transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }} />}
          <div className="absolute left-1/2 top-[52%] h-14 w-[82%] -translate-x-1/2 rounded-[50%] border-2 border-sky-500/55 bg-[radial-gradient(ellipse,rgba(46,178,255,.2),rgba(4,20,38,.12)_58%,transparent_70%)] shadow-[0_0_20px_rgba(44,175,255,.3)] dark:border-cyan-300/70 dark:bg-[radial-gradient(ellipse,rgba(46,178,255,.28),rgba(4,20,38,.2)_58%,transparent_70%)] dark:shadow-[0_0_24px_rgba(44,175,255,.5)]" />
          <div className="absolute bottom-2 left-1/2 h-7 w-[92%] -translate-x-1/2 border border-sky-600/60 bg-gradient-to-b from-[#174c76] to-[#071629] shadow-[0_8px_22px_rgba(4,18,36,.28)] [clip-path:polygon(8%_0,92%_0,100%_100%,0_100%)] dark:border-cyan-300/55 dark:from-[#0b3453] dark:to-[#030b16]" />
          <div className="absolute bottom-3 left-1/2 h-1 w-[58%] -translate-x-1/2 bg-cyan-400 shadow-[0_0_12px_4px_rgba(54,207,255,.65)]" />
        </div>
        <motion.section
          {...monitorEnter}
          ref={monitorRef}
          onAnimationComplete={handleMonitorOpen}
          aria-label="San Station holographic personal profile terminal"
          className="relative overflow-hidden rounded-[17px] border border-sky-500/70 bg-[#f4faff]/85 p-2 shadow-[0_0_22px_rgba(23,148,235,.22),inset_0_0_38px_rgba(48,164,235,.08)] dark:border-cyan-300/75 dark:bg-[#04172a]/90 dark:shadow-[0_0_30px_rgba(20,166,255,.42),inset_0_0_50px_rgba(31,167,255,.1)] sm:rounded-[22px] sm:p-3 lg:p-4"
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(23,115,174,.14)_1px,transparent_1px),linear-gradient(90deg,rgba(23,115,174,.12)_1px,transparent_1px)] [background-size:36px_36px] dark:opacity-35" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-cyan-400/10 to-transparent dark:from-cyan-300/10" />

          <header className="relative z-[1] mb-3 flex flex-wrap items-center justify-between gap-3 border-b border-sky-700/20 px-2 pb-3 dark:border-cyan-200/20 sm:px-4 sm:pb-4">
            <div className="flex min-w-0 items-center gap-3 font-mono text-[10px] font-semibold tracking-[.14em] text-sky-800 dark:text-cyan-200 sm:text-xs">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-cyan-500 shadow-[0_0_9px_3px_rgba(54,207,255,.55)] dark:bg-cyan-200" />
              <span className="truncate">{'//'} USER_PROFILE.EXE</span>
              <span aria-hidden="true" className="hidden gap-1 sm:flex"><i className="h-2 w-4 skew-x-[-30deg] bg-sky-500"/><i className="h-2 w-4 skew-x-[-30deg] bg-sky-400/65"/><i className="h-2 w-4 skew-x-[-30deg] bg-cyan-300/40"/></span>
            </div>
            <div className="flex items-center gap-3 sm:gap-5">
              <div className="hidden border-x border-sky-700/20 px-5 py-1 font-mono text-[10px] tracking-[.18em] text-sky-700 dark:border-cyan-200/20 dark:text-cyan-200 sm:block">{'//'} ABOUT_ME</div>
              <button type="button" onClick={toggleSound} aria-pressed={soundEnabled} aria-label={soundEnabled ? 'Disable interface sounds' : 'Enable interface sounds'} className="inline-flex items-center gap-2 border border-sky-700/30 bg-white/60 px-2.5 py-1.5 font-mono text-[9px] tracking-[.1em] text-[#38536d] transition hover:border-sky-500/70 hover:text-[#17344d] dark:border-cyan-200/30 dark:bg-[#071426]/70 dark:text-cyan-100/80 dark:hover:border-cyan-100 dark:hover:text-white">
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 10v4h4l5 4V6l-5 4H4Z" />{soundEnabled ? <><path d="M17 9a5 5 0 0 1 0 6M19.5 6.5a9 9 0 0 1 0 11" /></> : <path d="m17 9 5 6m0-6-5 6" />}</svg>
                SOUND {soundEnabled ? 'ON' : 'OFF'}
              </button>
            </div>
          </header>

          <div className="relative z-[1] grid gap-4 xl:grid-cols-[142px_minmax(0,1fr)_142px] xl:gap-4">
            <LeftDiagnostics />

            <div className="min-w-0">
              <div className="mb-3 inline-flex items-center gap-2 border border-sky-600/35 bg-sky-100/55 px-3 py-1 font-mono text-[10px] tracking-[.15em] text-sky-800 dark:border-cyan-300/35 dark:bg-cyan-300/[.06] dark:text-cyan-200">{'//'} ABOUT_ME <span aria-hidden="true" className="text-cyan-500">›</span></div>

              <div className="grid items-center gap-5 md:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)] xl:gap-6">
                <motion.div {...reveal(0.16)} className="relative mx-auto w-full max-w-[480px]">
                  {!reduceMotion && <motion.div aria-hidden="true" className="pointer-events-none absolute inset-[-2%] rounded-[48%] border border-cyan-500/55 shadow-[0_0_16px_rgba(66,183,255,.24),inset_0_0_18px_rgba(66,183,255,.1)] dark:border-cyan-300/60 dark:shadow-[0_0_18px_rgba(66,183,255,.35),inset_0_0_18px_rgba(66,183,255,.14)]" animate={{ rotate: 360 }} transition={{ duration: 28, repeat: Infinity, ease: 'linear' }} />}
                  <div aria-hidden="true" className="pointer-events-none absolute inset-[-5%] rounded-[50%] border border-sky-500/25 [transform:rotate(-22deg)] dark:border-cyan-100/25" />
                  <div onMouseEnter={() => { if (window.matchMedia('(hover: hover)').matches) setHovered(true); }} onMouseLeave={() => { if (window.matchMedia('(hover: hover)').matches) setHovered(false); }} className="relative">
                    <button type="button" aria-label="Flip profile card to see the San Station logo" aria-pressed={flipped} onClick={() => setFlipped((current) => !current)} className="group relative block aspect-[4/3] w-full cursor-pointer rounded-[25px] bg-gradient-to-br from-[#a9eaff] via-[#3b9ddc] to-[#1d5ba8] p-[3px] text-left shadow-[0_0_24px_rgba(63,159,255,.38)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-cyan-500 dark:shadow-[0_0_28px_rgba(63,159,255,.48)]">
                      <motion.div animate={{ rotateY: portraitFlipped ? 180 : 0 }} transition={{ duration: reduceMotion ? 0 : 0.82, ease: [0.22, 1, 0.36, 1] }} style={{ transformStyle: 'preserve-3d' }} className="relative h-full w-full rounded-[22px]">
                        <div className="absolute inset-0 overflow-hidden rounded-[22px] border border-white/55 bg-[#101b3b] [backface-visibility:hidden]">
                          <div className={`absolute inset-0 transition-[filter,opacity] duration-300 ${buffering ? 'brightness-[.38] saturate-50' : ''}`}>
                            <AnimatePresence mode="wait">
                              <motion.div key={profileImages[imageIndex].src} initial={reduceMotion ? false : { opacity: 0, scale: 1.035, filter: 'brightness(1.5) saturate(1.4)' }} animate={{ opacity: 1, scale: 1, filter: 'brightness(1) saturate(1)' }} exit={{ opacity: 0, filter: 'brightness(.5)' }} transition={{ duration: reduceMotion ? 0 : 0.48, ease: 'easeOut' }} className="absolute inset-0">
                                <Image src={profileImages[imageIndex].src} alt={profileImages[imageIndex].alt} fill sizes="(max-width: 1024px) 90vw, 30vw" unoptimized className="object-cover object-center" />
                              </motion.div>
                            </AnimatePresence>
                          </div>
                          <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,13,35,.02),rgba(6,13,35,.08)_48%,rgba(5,9,24,.68)),radial-gradient(ellipse_at_55%_4%,rgba(57,190,255,.28),transparent_58%)]" />
                          {monitorInView && monitorReady && !buffering && !reduceMotion && <motion.span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-8 bg-gradient-to-b from-transparent via-cyan-200/15 to-transparent" animate={{ y: ['-120%', '1500%'], opacity: [0, 0.75, 0] }} transition={{ duration: 1.2, delay: 3.5, repeat: Infinity, repeatDelay: 6.5, ease: 'linear' }} />}
                          <span aria-hidden="true" className="absolute left-3 top-3 h-8 w-8 rounded-tl-lg border-l-2 border-t-2 border-cyan-100 shadow-[-3px_-3px_16px_rgba(72,184,255,.8)]" />
                          <span aria-hidden="true" className="absolute right-3 top-3 h-8 w-8 rounded-tr-lg border-r-2 border-t-2 border-cyan-100" />
                          <span className="absolute bottom-5 left-4 font-mono text-[9px] tracking-[.2em] text-white/90">SAN STATION / PROFILE</span>
                        </div>
                        <div className="absolute inset-0 grid place-items-center overflow-hidden rounded-[22px] border border-white/40 bg-[radial-gradient(ellipse_at_50%_20%,rgba(45,104,184,.4),transparent_55%),linear-gradient(145deg,#101b38,#030914_75%)] [backface-visibility:hidden] [transform:rotateY(180deg)]">
                          <div className="flex flex-col items-center gap-4 text-center">
                            <svg viewBox="0 0 90 70" className="h-20 w-24 text-[#d8efff] drop-shadow-[0_0_12px_rgba(99,196,255,.85)]" fill="none" aria-hidden="true"><ellipse cx="45" cy="35" rx="40" ry="14" stroke="currentColor" strokeWidth="2" transform="rotate(-24 45 35)"/><ellipse cx="45" cy="35" rx="22" ry="22" stroke="currentColor" strokeWidth="2"/><path d="m11 51 68-31" stroke="currentColor" strokeWidth="2"/><circle cx="45" cy="35" r="4" fill="currentColor"/></svg>
                            <span className="font-mono text-[10px] tracking-[.3em] text-white">SAN STATION</span>
                            <span className="h-px w-24 bg-gradient-to-r from-transparent via-cyan-200 to-transparent" />
                            <span className="text-[9px] tracking-[.1em] text-slate-300">BUILDING BEYOND THE HORIZON</span>
                          </div>
                        </div>
                      </motion.div>
                    </button>
                    {monitorReady && !portraitFlipped && <div className="absolute bottom-3 right-3 z-20 flex items-center gap-1 rounded-full border border-cyan-100/60 bg-[#03101e]/80 px-1.5 py-1 backdrop-blur-sm">
                      <button type="button" aria-label="Show previous portrait" onClick={() => requestImage(-1)} className="grid h-7 w-7 place-items-center rounded-full text-lg leading-none text-white transition hover:bg-cyan-100/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-200">‹</button>
                      <span aria-live="polite" className="min-w-8 text-center font-mono text-[8px] text-white/90">{String(imageIndex + 1).padStart(2, '0')}/{String(profileImages.length).padStart(2, '0')}</span>
                      <button type="button" aria-label="Show next portrait" onClick={() => requestImage(1)} className="grid h-7 w-7 place-items-center rounded-full text-lg leading-none text-white transition hover:bg-cyan-100/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-200">›</button>
                    </div>}
                    {buffering && monitorReady && !portraitFlipped && <div role="status" aria-live="polite" className="absolute inset-0 z-10 grid place-items-center overflow-hidden rounded-[22px] bg-[#020713]/68 px-4 text-center text-cyan-100 backdrop-blur-[2px]">
                      <motion.div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-transparent via-cyan-200/30 to-transparent" animate={reduceMotion ? undefined : { y: ['-120%', '1000%'] }} transition={{ duration: 1.05, ease: 'linear', repeat: Infinity }} />
                      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-35 [background-image:linear-gradient(rgba(142,224,255,.18)_1px,transparent_1px)] [background-size:100%_5px]" />
                      <span aria-hidden="true" className="absolute left-[18%] top-[35%] h-1 w-1 motion-safe:animate-pulse rounded-full bg-cyan-100 shadow-[0_0_8px_3px_rgba(98,220,255,.8)]" />
                      <span aria-hidden="true" className="absolute right-[20%] top-[62%] h-1 w-1 motion-safe:animate-pulse rounded-full bg-sky-100 shadow-[0_0_8px_3px_rgba(77,170,255,.8)]" />
                      <div className="relative z-[1] flex w-full max-w-[210px] flex-col items-center">
                        <svg viewBox="0 0 72 72" className="mb-3 h-[68px] w-[68px] -rotate-90" aria-hidden="true"><circle cx="36" cy="36" r="30" fill="rgba(4,18,36,.65)" stroke="rgba(162,226,255,.18)" strokeWidth="2"/><circle cx="36" cy="36" r="30" fill="none" stroke="#70e1ff" strokeWidth="2.5" strokeLinecap="round" strokeDasharray={Math.PI * 60} strokeDashoffset={Math.PI * 60 * (1 - bufferProgress / 100)} className="transition-[stroke-dashoffset] duration-75 drop-shadow-[0_0_5px_rgba(74,210,255,.9)]" /></svg>
                        <span className="absolute top-[21px] font-mono text-lg font-semibold tabular-nums text-white">{bufferProgress}%</span>
                        <span className="font-mono text-[8px] tracking-[.2em] text-cyan-100/85">BUFFERING IMAGE...</span>
                        <div className="mt-2.5 h-1 w-full overflow-hidden bg-white/15"><div className="h-full bg-gradient-to-r from-sky-400 to-cyan-200 shadow-[0_0_8px_rgba(94,205,255,.85)] transition-[width] duration-75" style={{ width: `${bufferProgress}%` }} /></div>
                        <span className="mt-2 font-mono text-[8px] tracking-[.12em] text-sky-100/55">RETRIEVING PROFILE FRAME</span>
                      </div>
                    </div>}
                  </div>
                  <p className="mt-3 text-center font-mono text-[9px] tracking-[.14em] text-sky-800/70 dark:text-cyan-100/55">{flipped ? 'TAP TO RETURN TO PROFILE' : 'HOVER OR TAP TO FLIP'}</p>
                </motion.div>

                <motion.section {...reveal(0.25)} aria-labelledby="about-profile-title" className="min-w-0 rounded-[15px] border border-sky-500/45 bg-white/70 p-4 shadow-[inset_0_0_25px_rgba(56,165,225,.05)] dark:border-cyan-300/35 dark:bg-[#06182b]/65 sm:p-5 lg:p-6">
                  <div>
                      <AboutHeading id="about-profile-title" className="mb-3 font-display text-[clamp(26px,2.7vw,40px)] font-semibold tracking-[-.04em] text-sky-900 dark:text-cyan-100">HELLO, I&apos;M <span className="text-sky-600 dark:text-sky-300">ARJUN</span> <span aria-hidden="true">👋</span></AboutHeading>
                    </div>
                    <div className="mt-4 grid content-start gap-3 border-t border-sky-600/20 pt-4 dark:border-cyan-200/25 sm:grid-cols-2">
                      {details.map((item) => <div key={item.title} className="flex items-center gap-3"><DetailIcon kind={item.icon} /><div className="min-w-0"><p className="text-[12px] font-semibold text-[#173d5c] dark:text-cyan-50 sm:text-[13px]">{item.title}</p><p className="mt-0.5 text-[10px] leading-4 text-[#52677f] dark:text-sky-100/70 sm:text-[11px]">{item.subtitle}</p></div></div>)}
                    </div>
                </motion.section>
              </div>

              <motion.section {...reveal(0.32)} aria-labelledby="about-expanded-title" className="mt-5 min-w-0 rounded-[15px] border border-sky-500/45 bg-white/70 p-4 shadow-[inset_0_0_25px_rgba(56,165,225,.05)] dark:border-cyan-300/35 dark:bg-[#06182b]/65 sm:p-5 lg:p-6">
                <AboutHeading id="about-expanded-title" className="mb-3 font-display text-[clamp(26px,2.7vw,40px)] font-semibold tracking-[-.04em] text-sky-900 dark:text-cyan-100">A LITTLE MORE <span className="text-sky-600 dark:text-sky-300">ABOUT ME</span></AboutHeading>
                <div className="grid gap-x-8 gap-y-3 text-[13px] leading-[1.65] text-[#354f67] dark:text-[#c9e2f4] sm:text-sm lg:grid-cols-2">
                  <p>I enjoy working across the full stack and seeing how each layer contributes to the finished product. On the frontend, I care about clear interfaces, thoughtful details and responsive behavior. On the backend, I like shaping APIs, data flows and services so an application feels dependable as it grows.</p>
                  <p>Turning an early idea into something people can use is one of my favorite parts of development. I like breaking a larger problem into smaller pieces, exploring a few possible approaches and steadily connecting them into a useful product.</p>
                  <p>My curiosity goes beyond writing code that works. I want to understand why it works, what tradeoffs a design makes and how a system behaves when its needs change. That curiosity draws me toward backend architecture, databases, real-time systems, cloud technologies and DevOps.</p>
                  <p>I&apos;m also exploring areas like AI and system design while continuing to strengthen the fundamentals I use every day. I learn by building, reading, testing assumptions and revisiting solutions when I find a clearer way to solve a problem.</p>
                  <p>Whether I&apos;m working on a web experience, a mobile application or the services behind it, I aim to keep the result useful, maintainable and easy to understand. I value clean implementation, practical design choices and steady improvement over unnecessary complexity.</p>
                  <p>My goal is to grow into a well-rounded software engineer who can understand a problem from end to end, make sound technical decisions and build meaningful products that solve real-world needs.</p>
                </div>
              </motion.section>

              <div className="mt-4 grid gap-3 2xl:grid-cols-[minmax(0,.95fr)_minmax(0,1.05fr)]">
                <motion.section {...reveal(0.34)} aria-label="Quick stats" className="grid grid-cols-3 gap-2 sm:gap-3">
                  {[
                    { label: 'CGPA', value: '8.9', icon: 'education' as const },
                    { label: 'SKILLS', value: `${technologies.length}+`, icon: 'code' as const },
                    { label: 'PROJECTS', value: `${projectCount}+`, icon: 'projects' as const },
                  ].map((stat) => <div key={stat.label} className="flex min-h-[78px] flex-col items-center justify-center gap-1 rounded-[10px] border border-sky-500/50 bg-white/60 px-1.5 py-2 shadow-[0_0_12px_rgba(45,151,255,.08)] dark:border-cyan-300/50 dark:bg-[#062039]/65 dark:shadow-[0_0_14px_rgba(45,151,255,.13)] sm:min-h-[88px] sm:flex-row sm:gap-2 sm:px-3">
                    <StatIcon kind={stat.icon} /><div className="text-center sm:text-left"><p className="font-mono text-[8px] tracking-[.12em] text-sky-700 dark:text-cyan-200 sm:text-[9px]">{stat.label}</p><p className="font-display text-xl font-semibold leading-none text-[#173d5c] dark:text-cyan-100 sm:mt-1 sm:text-2xl">{stat.value}</p></div>
                  </div>)}
                </motion.section>

                <motion.section {...reveal(0.42)} aria-labelledby="interests-title" className="rounded-[10px] border border-sky-500/40 bg-white/55 p-3 dark:border-cyan-300/40 dark:bg-[#061a2e]/60 sm:p-4">
                  <h2 id="interests-title" className="mb-3 flex items-center gap-2 font-mono text-[10px] font-semibold tracking-[.12em] text-sky-800 dark:text-cyan-200"><span aria-hidden="true" className="text-cyan-600 dark:text-cyan-300">{'//'}</span> INTERESTS</h2>
                  <ul className="flex list-none flex-wrap gap-2 p-0">
                    {interests.map((interest) => <li key={interest.name} className="inline-flex items-center gap-1.5 rounded-full border border-sky-600/40 bg-sky-100/55 px-2.5 py-1.5 text-[10px] text-[#244965] dark:border-cyan-200/40 dark:bg-cyan-100/[.04] dark:text-cyan-50 sm:text-[11px]"><InterestIcon kind={interest.icon} />{interest.name}</li>)}
                  </ul>
                </motion.section>
              </div>
            </div>

            <RightDiagnostics />
          </div>

          <div className="relative z-[1] mt-4 grid grid-cols-1 gap-3 border-t border-sky-700/15 px-2 pt-3 dark:border-cyan-200/15 xl:hidden sm:grid-cols-2 sm:px-4">
            <LeftDiagnostics compact />
            <RightDiagnostics compact />
          </div>
          <div className="relative z-[1] mt-3 flex items-center justify-between border-t border-sky-700/20 px-2 pt-2 font-mono text-[8px] tracking-[.14em] text-sky-800/80 dark:border-cyan-200/20 dark:text-cyan-200/80 sm:px-4 sm:text-[9px]">
            <span>ABOUT MODULE // ONLINE</span><span>SECURE LINK <i aria-hidden="true" className="ml-1 inline-block h-1.5 w-1.5 rounded-full bg-cyan-500 shadow-[0_0_7px_2px_rgba(34,211,238,.6)]" /></span>
          </div>
        </motion.section>

      </div>
    </section>
  );
}
