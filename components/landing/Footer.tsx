'use client';

import { useState, type FormEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';

type FormFeedback = { kind: 'ready' | 'error'; message: string } | null;
type SocialName = 'GitHub' | 'LinkedIn' | 'LeetCode' | 'Email';

const socialLinks: { name: SocialName; href: string }[] = [
  { name: 'GitHub', href: 'https://github.com/your-username' },
  { name: 'LinkedIn', href: 'https://www.linkedin.com/in/your-username' },
  { name: 'LeetCode', href: 'https://leetcode.com/your-username' },
  { name: 'Email', href: 'mailto:hello@example.com' },
];

const pageLinks = [
  ['Home', 'home'],
  ['About', 'about'],
  ['Skills', 'skills'],
  ['Projects', 'projects'],
  ['Experience', 'experience'],
  ['Contact', 'contact'],
] as const;

function SocialIcon({ name }: { name: SocialName }) {
  const common = { viewBox: '0 0 24 24', className: 'h-[19px] w-[19px]', fill: 'currentColor', 'aria-hidden': true as const };

  if (name === 'GitHub') {
    return <svg {...common}><path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.67-3.76-1.32-3.76-1.32-.5-1.29-1.24-1.63-1.24-1.63-1.02-.7.08-.69.08-.69 1.13.08 1.73 1.16 1.73 1.16 1 .1.7 2.5 4.31 1.77.1-.73.39-1.23.7-1.52-2.48-.28-5.09-1.24-5.09-5.53 0-1.22.44-2.22 1.16-3-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.05 1.15a10.6 10.6 0 0 1 5.55 0c2.1-1.45 3.04-1.15 3.04-1.15.61 1.55.23 2.7.12 2.98.72.78 1.15 1.78 1.15 3 0 4.3-2.62 5.25-5.11 5.53.4.35.75 1.03.75 2.08v3.08c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z" /></svg>;
  }
  if (name === 'LinkedIn') {
    return <svg {...common}><path d="M5.2 3.2a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2ZM3.4 9h3.7v11.6H3.4V9Zm6 0H13v1.6h.1a4 4 0 0 1 3.6-2c3.8 0 4.5 2.5 4.5 5.7v6.3h-3.7V15c0-1.3 0-3-1.9-3s-2.2 1.4-2.2 2.9v5.7H9.4V9Z" /></svg>;
  }
  if (name === 'LeetCode') {
    return <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m14.5 3.5-7.8 7.8a4 4 0 0 0 0 5.7l2.2 2.2a4 4 0 0 0 5.7 0l6-6M11.5 6.5l3.2-3.2M12.5 14h8" /></svg>;
  }
  return <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>;
}

export default function Footer() {
  const reduceMotion = useReducedMotion();
  const [feedback, setFeedback] = useState<FormFeedback>(null);
  const year = new Date().getFullYear();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;

    if (!form.checkValidity()) {
      form.reportValidity();
      setFeedback({ kind: 'error', message: 'Please check the required fields and enter a valid email address.' });
      return;
    }

    const name = new FormData(form).get('name')?.toString().trim();
    setFeedback({
      kind: 'ready',
      message: `Thanks${name ? `, ${name}` : ''}. Your message is ready, but this demo form is not connected to email, so nothing was sent.`,
    });
  }

  return (
    <footer id="contact" aria-labelledby="contact-title" className="relative z-[3] scroll-mt-20 overflow-hidden rounded-t-[48px] border-t border-primary/25 bg-[linear-gradient(145deg,color-mix(in_srgb,var(--surface)_96%,var(--accent)),var(--surface)_35%,color-mix(in_srgb,var(--background)_88%,var(--primary)))] shadow-[0_-18px_70px_rgba(8,25,45,.12)] sm:rounded-t-[72px] lg:rounded-t-[88px]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_14%_0%,color-mix(in_srgb,var(--accent)_15%,transparent),transparent_40%),radial-gradient(ellipse_at_90%_62%,color-mix(in_srgb,var(--primary)_12%,transparent),transparent_38%)]" />
      <div className="relative mx-auto max-w-[1440px] px-5 pb-7 pt-12 sm:px-8 sm:pb-9 sm:pt-16 lg:px-12 lg:pt-20">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="grid gap-9 border-b border-border/70 pb-12 sm:pb-14 lg:grid-cols-[.9fr_1.1fr] lg:gap-16 lg:pb-16"
        >
          <div className="max-w-xl">
            <p className="mb-3 font-mono text-[10px] tracking-[.24em] text-foreground-accent sm:text-xs">05 / CONTACT</p>
            <h2 id="contact-title" className="font-display text-4xl font-semibold leading-[1.08] tracking-[-.055em] text-foreground sm:text-5xl lg:text-[58px]">Let&apos;s Connect<span className="text-accent">.</span></h2>
            <p className="mt-4 max-w-[48ch] text-sm leading-7 text-foreground-secondary sm:mt-5 sm:text-base">Have a thoughtful idea, an interesting challenge, or just want to say hello? I&apos;d love to hear from you.</p>
            <div className="mt-7 flex items-center gap-3 text-sm text-foreground-secondary sm:mt-9">
              <span aria-hidden="true" className="grid h-10 w-10 place-items-center rounded-full border border-primary/25 bg-primary/10 text-foreground-accent"><svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M4 6h16v12H4z" /><path d="m4 7 8 6 8-6" /></svg></span>
              <a href="mailto:hello@example.com" className="transition hover:text-foreground">hello@example.com</a>
            </div>
          </div>

          <form noValidate onSubmit={handleSubmit} className="rounded-[26px] border border-border bg-background/65 p-4 shadow-panel backdrop-blur-sm sm:p-6 lg:p-7">
            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
              <label className="grid gap-2 text-xs font-medium text-foreground-secondary">
                Name
                <input name="name" type="text" autoComplete="name" required minLength={2} placeholder="Your name" className="h-12 w-full rounded-xl border border-border bg-surface/80 px-4 text-sm text-foreground outline-none transition placeholder:text-foreground-subtle focus:border-primary focus:ring-2 focus:ring-primary/20" />
              </label>
              <label className="grid gap-2 text-xs font-medium text-foreground-secondary">
                Email
                <input name="email" type="email" autoComplete="email" required placeholder="you@example.com" className="h-12 w-full rounded-xl border border-border bg-surface/80 px-4 text-sm text-foreground outline-none transition placeholder:text-foreground-subtle focus:border-primary focus:ring-2 focus:ring-primary/20" />
              </label>
              <label className="grid gap-2 text-xs font-medium text-foreground-secondary sm:col-span-2">
                Message
                <textarea name="message" required minLength={10} rows={4} placeholder="Tell me a little about what you have in mind..." className="w-full resize-y rounded-xl border border-border bg-surface/80 px-4 py-3 text-sm leading-6 text-foreground outline-none transition placeholder:text-foreground-subtle focus:border-primary focus:ring-2 focus:ring-primary/20" />
              </label>
            </div>
            <div className="mt-4 flex flex-col items-start gap-3 sm:mt-5 sm:flex-row sm:items-center sm:justify-between">
              <button type="submit" className="inline-flex min-h-12 items-center gap-3 rounded-xl border border-primary/45 bg-primary px-5 text-sm font-semibold text-foreground-inverted shadow-[0_6px_22px_color-mix(in_srgb,var(--primary)_22%,transparent)] transition duration-300 hover:-translate-y-0.5 hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-primary">
                Send Message <span aria-hidden="true">-&gt;</span>
              </button>
              <p className="text-[11px] leading-5 text-foreground-muted">Demo form only. No email is sent.</p>
            </div>
            {feedback && <p role="status" aria-live="polite" className={`mt-4 rounded-xl border px-3 py-2.5 text-xs leading-5 ${feedback.kind === 'error' ? 'border-danger/30 bg-danger/10 text-danger' : 'border-primary/25 bg-primary/10 text-foreground-secondary'}`}>{feedback.message}</p>}
          </form>
        </motion.div>

        <div className="grid gap-10 border-b border-border/70 py-10 sm:py-12 md:grid-cols-[1fr_auto] md:items-start">
          <div>
            <p className="mb-4 font-mono text-[10px] tracking-[.2em] text-foreground-muted">FIND ME IN ORBIT</p>
            <div className="flex flex-wrap gap-3" aria-label="Social links">
              {socialLinks.map(({ name, href }) => (
                <a key={name} href={href} target={name === 'Email' ? undefined : '_blank'} rel={name === 'Email' ? undefined : 'noreferrer'} aria-label={name} title={name} className="grid h-12 w-12 place-items-center rounded-2xl border border-border bg-background/55 text-foreground-secondary transition duration-300 hover:-translate-y-1 hover:border-primary/50 hover:bg-primary/10 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-primary">
                  <SocialIcon name={name} />
                </a>
              ))}
            </div>
          </div>
          <nav aria-label="Footer navigation" className="md:min-w-[390px]">
            <p className="mb-4 font-mono text-[10px] tracking-[.2em] text-foreground-muted">JUMP TO</p>
            <ul className="grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3">
              {pageLinks.map(([label, id]) => <li key={id}><a href={`#${id}`} className="group inline-flex items-center gap-2 text-sm text-foreground-secondary transition hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-primary"><span aria-hidden="true" className="h-px w-0 bg-accent transition-all duration-300 group-hover:w-3" />{label}</a></li>)}
            </ul>
          </nav>
        </div>

        <div className="flex flex-col gap-5 pt-6 text-xs text-foreground-muted sm:flex-row sm:items-center sm:justify-between sm:pt-7">
          <p>© {year} Arjun. All rights reserved.</p>
          <p>Designed &amp; developed with <span className="text-accent" aria-label="care">care</span> and curiosity.</p>
        </div>
      </div>
    </footer>
  );
}

