"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import ActionLink from "@/components/motion/ActionLink";
import MaskText from "@/components/motion/MaskText";
import { ease } from "@/components/motion/tokens";
import type { PortfolioOwner } from "@/features/portfolioTypes";

function Icon({
    name,
    size = 20,
}: {
    name: "rocket" | "file" | "download" | "arrow";
    size?: number;
}) {
    const common = {
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.7,
        strokeLinecap: "round" as const,
        strokeLinejoin: "round" as const,
        "aria-hidden": true as const,
    };

    if (name === "rocket") {
        return (
            <svg {...common}>
                <path d="M4.5 15.5c-1.5 1.3-1.7 4-1.7 4s2.7-.2 4-1.7" />
                <path d="M9 15l-2.5-2.5C8 7 13 3.5 20.5 3.5c0 7.5-3.5 12.5-9 14L9 15Z" />
                <path d="m13 11 0 0" />
                <path d="M7 12H4l-2 3 5 .5M12 17v3l-3 2-.5-5" />
            </svg>
        );
    }

    if (name === "file") {
        return (
            <svg {...common}>
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <path d="M14 2v6h6M8 13h8M8 17h8" />
            </svg>
        );
    }

    if (name === "download") {
        return (
            <svg {...common}>
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
            </svg>
        );
    }

    return (
        <svg {...common}>
            <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
    );
}

export default function Hero({
    ownerInfo,
}: {
    ownerInfo: PortfolioOwner | null;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });

    // The title recedes as you leave, while the planet/helix travels onward.
    const y = useTransform(scrollYProgress, [0, 1], [0, 160]);
    const scale = useTransform(scrollYProgress, [0, 1], [1, 0.9]);
    const opacity = useTransform(scrollYProgress, [0.1, 0.75], [1, 0]);

    const settle = (delay: number) => ({
        initial: { opacity: 0, y: 24 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 1.2, delay, ease },
    });

    return (
        <div ref={ref} className="mx-auto flex min-h-svh w-full max-w-[1440px] flex-col justify-end pb-10 pt-[38svh] md:justify-center md:pb-24 md:pt-32">
            <motion.div style={{ y, scale, opacity }} className="origin-left">
                {/* Greeting */}
                <motion.p {...settle(0.35)} className="mb-5 flex items-center gap-3.5 text-lg text-foreground-secondary sm:mb-7 sm:text-xl">
                    <motion.span
                        initial={{ scale: 0, rotate: -90 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", stiffness: 160, damping: 15, delay: 0.4 }}
                        className="relative block h-11 w-11 overflow-hidden rounded-full border border-border-strong sm:h-13 sm:w-13"
                    >
                        <Image src="/icon.png" alt="San Station app icon" fill priority sizes="52px" className="object-cover" />
                    </motion.span>
                    Hello, I&apos;m
                </motion.p>

                {/* Name */}
                <h1 id="hero-name" className="max-w-[6.5ch] font-display text-[clamp(3.5rem,10.2vw,10rem)] font-semibold leading-[0.92] tracking-[-0.055em] text-foreground">
                    <MaskText immediate by="char" delay={0.5} text={ownerInfo?.full_name || "Welcome"} />
                </h1>

                {/* Profession: a drawn rule that hands over to the title */}
                <p className="mt-7 flex items-center gap-4 font-display text-xl font-medium tracking-[-0.02em] text-foreground-accent sm:mt-9 sm:gap-5 sm:text-[1.75rem]">
                    <motion.span
                        aria-hidden="true"
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 1.3, delay: 1.05, ease }}
                        className="h-px w-10 origin-left bg-current sm:w-20"
                    />
                    <MaskText immediate delay={1.25} text={ownerInfo?.position || "Developer"} />
                </p>

                {/* Description */}
                <motion.p {...settle(1.4)} className="mt-4 max-w-[46ch] text-base leading-relaxed text-foreground-secondary sm:mt-5 sm:text-lg">
                    I build scalable, real-time and user-focused web &amp; mobile applications with modern technologies.
                </motion.p>

                {/* Action buttons */}
                <motion.div {...settle(1.55)} className="mt-8 flex flex-col items-start gap-3 sm:mt-10 sm:flex-row sm:gap-4">
                    <ActionLink href="/#projects">
                        <span className="transition-transform duration-500 ease-cinematic group-hover/action:-translate-y-0.5 group-hover/action:translate-x-0.5"><Icon name="rocket" /></span>
                        View Projects
                        <span className="transition-transform duration-500 ease-cinematic group-hover/action:translate-x-1"><Icon name="arrow" size={18} /></span>
                    </ActionLink>

                    {ownerInfo?.resume && (
                        <ActionLink variant="outline" href={ownerInfo.resume.file_url} target="_blank" rel="noopener noreferrer">
                            <Icon name="file" />
                            Download Resume
                            <span className="transition-transform duration-500 ease-cinematic group-hover/action:translate-y-0.5"><Icon name="download" size={18} /></span>
                        </ActionLink>
                    )}
                </motion.div>
            </motion.div>

            <motion.span
                aria-hidden="true"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1.5, delay: 2.2 }}
                className="absolute bottom-0 left-1/2 hidden h-16 w-px overflow-hidden bg-border md:block"
            >
                <i className="ambient-motion block h-1/2 w-full animate-[cue-fall_2.6s_cubic-bezier(.16,1,.3,1)_infinite] bg-primary" />
            </motion.span>
        </div>
    );
}
