'use client';

import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ActionFill, actionClass, useMagnetic } from '@/components/motion/ActionLink';
import MaskText from '@/components/motion/MaskText';
import { ease, inView, rise, stagger } from '@/components/motion/tokens';
import type { PortfolioOwner } from '@/features/portfolioTypes';

type FormFeedback = { kind: 'success' | 'error'; message: string } | null;
type SocialName = 'GitHub' | 'LinkedIn' | 'LeetCode' | 'Email';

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

export default function Footer({ ownerInfo }: { ownerInfo: PortfolioOwner | null }) {
  const magnetic = useMagnetic(0.16);
  const [feedback, setFeedback] = useState<FormFeedback>(null);
  const [sending, setSending] = useState(false);
  const year = new Date().getFullYear();
  const socialLinks: { name: SocialName; href: string }[] = [
    ...(ownerInfo?.github_link ? [{ name: 'GitHub' as const, href: ownerInfo.github_link }] : []),
    ...(ownerInfo?.linkedin_link ? [{ name: 'LinkedIn' as const, href: ownerInfo.linkedin_link }] : []),
    ...(ownerInfo?.leetcode_url ? [{ name: 'LeetCode' as const, href: ownerInfo.leetcode_url }] : []),
    ...(ownerInfo?.email ? [{ name: 'Email' as const, href: `mailto:${ownerInfo.email}` }] : []),
  ];

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;

    if (!form.checkValidity()) {
      form.reportValidity();
      setFeedback({ kind: 'error', message: 'Please check the required fields and enter a valid email address.' });
      return;
    }

    const formData = new FormData(form);
    const name = formData.get('name')?.toString().trim() ?? '';
    setSending(true);
    setFeedback(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email: formData.get('email')?.toString().trim(),
          subject: formData.get('subject')?.toString().trim(),
          message: formData.get('message')?.toString().trim(),
        }),
      });
      const result: { success?: boolean; message?: string } = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Unable to send your message. Please try again.');
      }

      form.reset();
      setFeedback({ kind: 'success', message: `Thanks${name ? `, ${name}` : ''}. Your message has been sent.` });
    } catch (error) {
      setFeedback({
        kind: 'error',
        message: error instanceof Error ? error.message : 'Unable to send your message. Please try again.',
      });
    } finally {
      setSending(false);
    }
  }

  return (
    <footer id="contact" data-atmosphere="contact" aria-labelledby="contact-title" className="relative scroll-mt-16 overflow-x-clip px-5 pb-28 pt-24 sm:px-8 sm:pb-10 sm:pt-32 lg:px-12">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-14 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
          <motion.div initial="hidden" whileInView="visible" viewport={inView} variants={stagger(0.12)}>
            <motion.p variants={rise} className="mb-4 text-base text-foreground-accent sm:text-lg">Contact</motion.p>
            <h2 id="contact-title" className="max-w-[7ch] font-display text-[clamp(3.5rem,9vw,8.5rem)] font-semibold leading-[0.92] tracking-[-0.055em]">
              <MaskText by="char" text="Let's Connect" />
            </h2>
            <motion.p variants={rise} className="mt-8 max-w-[38ch] text-lg leading-relaxed text-foreground-secondary sm:text-xl">Have a thoughtful idea, an interesting challenge, or just want to say hello? I&apos;d love to hear from you.</motion.p>
            {ownerInfo?.email && <motion.p variants={rise} className="mt-7"><a href={`mailto:${ownerInfo.email}`} className="trace-link text-lg text-foreground-accent sm:text-xl">{ownerInfo.email}</a></motion.p>}
          </motion.div>

          <motion.form
            noValidate
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 90 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 1.3, ease }}
            className="panel p-6 sm:p-10 lg:p-12"
          >
            <h3 className="font-display text-2xl font-semibold tracking-[-0.035em] sm:text-[2rem]">Tell me what&apos;s on your mind</h3>
            <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-foreground-secondary">Share a few details and I&apos;ll get back to you.</p>
            <div className="mt-8 grid gap-x-8 gap-y-7 text-sm font-medium text-foreground-secondary sm:grid-cols-2">
              <label>
                Name
                <input name="name" type="text" autoComplete="name" required minLength={2} maxLength={120} placeholder="Your name" className="field" />
              </label>
              <label>
                Email
                <input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" className="field" />
              </label>
              <label className="sm:col-span-2">
                Subject
                <input name="subject" type="text" required minLength={2} maxLength={160} placeholder="What would you like to talk about?" className="field" />
              </label>
              <label className="sm:col-span-2">
                Message
                <textarea name="message" required minLength={10} maxLength={10000} rows={5} placeholder="Tell me a little about what you have in mind..." className="field resize-y leading-relaxed" />
              </label>
            </div>
            <div className="mt-9 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <motion.button {...magnetic} type="submit" disabled={sending} whileTap={{ scale: 0.96 }} className={actionClass('solid')}>
                <ActionFill variant="solid" />
                {sending ? 'Sending…' : 'Send Message'}
                <svg aria-hidden="true" viewBox="0 0 24 24" className={`h-[18px] w-[18px] transition-transform duration-500 ease-cinematic ${sending ? '-translate-y-1 translate-x-1' : 'group-hover/action:-translate-y-0.5 group-hover/action:translate-x-1'}`} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round"><path d="M21 3 10 14M21 3l-6.5 18-4.5-7-7-4.5L21 3Z" /></svg>
              </motion.button>
              <p className="text-[0.8125rem] text-foreground-muted">Your message will be sent directly to Arjun.</p>
            </div>
            <AnimatePresence mode="wait">
              {feedback && (
                <motion.p
                  key={feedback.message}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5, ease }}
                  role={feedback.kind === 'error' ? 'alert' : 'status'}
                  className={`mt-6 border-l-2 pl-4 text-sm leading-relaxed ${feedback.kind === 'error' ? 'border-danger text-danger' : 'border-success text-foreground'}`}
                >
                  {feedback.message}
                </motion.p>
              )}
            </AnimatePresence>
          </motion.form>
        </div>

        <div className="mt-24 grid gap-10 border-t border-border pt-10 sm:mt-32 md:grid-cols-[1fr_auto] md:items-start">
          <div>
            <p className="mb-4 text-sm text-foreground-muted">Find me in orbit</p>
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger(0.08)} className="flex flex-wrap gap-3" aria-label="Social links" role="group">
              {socialLinks.map(({ name, href }) => (
                <motion.a
                  key={name}
                  variants={rise}
                  href={href}
                  target={name === 'Email' ? undefined : '_blank'}
                  rel={name === 'Email' ? undefined : 'noreferrer'}
                  aria-label={name}
                  title={name}
                  whileTap={{ scale: 0.9 }}
                  className="group/action relative isolate grid h-12 w-12 place-items-center overflow-hidden rounded-control border border-border-strong bg-panel text-foreground-secondary transition-colors duration-500 hover:text-foreground-inverted"
                >
                  <ActionFill variant="outline" />
                  <span className="transition-transform duration-500 ease-cinematic group-hover/action:-rotate-6 group-hover/action:scale-110"><SocialIcon name={name} /></span>
                </motion.a>
              ))}
            </motion.div>
          </div>
          <nav aria-label="Footer navigation">
            <p className="mb-4 text-sm text-foreground-muted">Jump to</p>
            <ul className="grid list-none grid-cols-2 gap-x-12 gap-y-3 sm:grid-cols-3">
              {pageLinks.map(([label, id]) => (
                <li key={id}>
                  <a href={`#${id}`} className="group inline-flex items-center text-[0.9375rem] text-foreground-secondary transition-colors duration-300 hover:text-foreground">
                    <span aria-hidden="true" className="h-px w-5 origin-left scale-x-0 bg-primary transition-transform duration-500 ease-cinematic group-hover:scale-x-100" />
                    <span className="-translate-x-5 transition-transform duration-500 ease-cinematic group-hover:translate-x-2">{label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-border pt-6 text-[0.8125rem] text-foreground-muted sm:flex-row sm:justify-between sm:pr-24">
          <p>© {year} Arjun. All rights reserved.</p>
          <p>Designed &amp; developed with care and curiosity.</p>
        </div>
      </div>
    </footer>
  );
}
