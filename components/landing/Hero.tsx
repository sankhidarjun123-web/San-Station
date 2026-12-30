
"use client";

import Image from "next/image";
import { useRef } from "react";
import {
    motion,
    useReducedMotion,
    useScroll,
    useMotionValue,
    useMotionValueEvent,
    animate,
} from "motion/react";

import type { PortfolioOwner } from "@/features/portfolioTypes";

const container =
    "mx-auto w-full max-w-[1440px] px-6 sm:px-8 lg:px-12";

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
    const reduceMotion = useReducedMotion();

    const lastScrollY = useRef(0);
    const { scrollY } = useScroll();

    const scale = useMotionValue(1);
    const opacity = useMotionValue(1);
    const y = useMotionValue(0);

    const reveal = (delay: number) =>
        reduceMotion
            ? {
                  initial: false as const,
                  animate: { opacity: 1, y: 0 },
              }
            : {
                  initial: { opacity: 0, y: 18 },
                  animate: { opacity: 1, y: 0 },
                  transition: {
                      duration: 1.05,
                      delay,
                      ease: [0.22, 1, 0.36, 1] as const,
                  },
              };

    useMotionValueEvent(scrollY, "change", (latest) => {
        if (reduceMotion) return;

        const scrollingDown = latest > lastScrollY.current;
        lastScrollY.current = latest;

        if (latest < 10) {
            animate(scale, 1, { duration: 0.3 });
            animate(opacity, 1, { duration: 0.3 });
            animate(y, 0, { duration: 0.3 });
            return;
        }

        if (scrollingDown) {
            animate(scale, 0.7, {
                duration: 1.2,
                ease: "easeOut",
            });

            animate(opacity, 0, {
                duration: 1.2,
                ease: "easeOut",
            });

            animate(y, -70, {
                duration: 1.2,
                ease: "easeOut",
            });
        } else {
            animate(scale, 1, {
                duration: 0.3,
                ease: "easeOut",
            });

            animate(opacity, 1, {
                duration: 0.3,
                ease: "easeOut",
            });

            animate(y, 0, {
                duration: 0.3,
                ease: "easeOut",
            });
        }
    });

    return (
        <section className="relative isolate min-h-[80svh] w-full max-w-full overflow-x-clip">

            {/* Hero information */}
            <motion.div
                style={{
                    scale,
                    opacity,
                    y,
                    transformOrigin: "center center",
                }}
                className={`${container} relative z-10 flex max-w-[1200px] flex-col items-center text-center`}
            >
                <div className="relative z-[2] flex w-full max-w-[1200px] flex-col items-center text-center">

                    {/* App icon */}
                    <motion.div
                        initial={reduceMotion ? false : { rotate: 0 }}
                        animate={{ rotate: 360 }}
                        transition={
                            reduceMotion
                                ? { duration: 0 }
                                : {
                                      duration: 1.3,
                                      ease: [0.22, 1, 0.36, 1],
                                  }
                        }
                        className="relative mb-5 h-[64px] w-[64px] shrink-0 overflow-hidden rounded-full border border-cyan-300/40 shadow-[0_0_22px_rgba(53,175,250,.3)] sm:h-[76px] sm:w-[76px]"
                    >
                        <Image
                            src="/icon.png"
                            alt="San Station app icon"
                            fill
                            priority
                            sizes="76px"
                            className="rounded-full object-cover"
                        />
                    </motion.div>

                    {/* Greeting */}
                    <motion.p
                        {...reveal(0.12)}
                        className="mb-5 flex items-center justify-center gap-[18px] text-[17px] tracking-[.14em] text-foreground-secondary sm:text-[22px]"
                    >
                        <span className="font-mono text-[27px] leading-none text-[#183b58] dark:text-[#dff2ff]">
                            ⌜
                        </span>

                        Hello, I&apos;m

                        <span className="font-mono text-[27px] leading-none text-[#183b58] dark:text-[#dff2ff]">
                            ⌟
                        </span>
                    </motion.p>

                    {/* Name and orbital ring */}
                    <div className="relative mx-auto mb-2 grid h-[112px] w-full max-w-[780px] place-items-center sm:h-[148px]">

                        <motion.h1
                            {...reveal(0.32)}
                            id="hero-name"
                            className="relative z-[2] m-0 max-w-full break-words px-2 font-display text-[clamp(38px,8vw,90px)] font-medium leading-none tracking-[.08em] text-[#183b58] [text-shadow:0_0_12px_rgba(174,221,255,.28),0_0_36px_rgba(69,175,242,.2)] dark:text-[#dff2ff] sm:text-[clamp(52px,6vw,90px)] sm:tracking-[.12em]"
                        >
                            {ownerInfo?.full_name || "Welcome"}
                        </motion.h1>

                        <span
                            aria-hidden="true"
                            className="pointer-events-none absolute z-[1] h-[74px] w-[min(88vw,690px)] rotate-[-9deg] rounded-[50%] border border-[#53baff]/90 shadow-[0_0_9px_rgba(48,172,251,.28),inset_0_0_5px_rgba(48,172,251,.1)] sm:h-[105px]"
                        />

                        <span
                            aria-hidden="true"
                            className="pointer-events-none absolute left-[calc(50%+min(28vw,215px))] top-2 z-[3] text-[29px] leading-none text-[#e1f7ff] [text-shadow:0_0_6px_white,0_0_17px_#33baff,0_0_28px_#1688ff] sm:top-0 sm:text-[39px]"
                        >
                            ✦
                        </span>
                    </div>

                    {/* Profession */}
                    <motion.p
                        {...reveal(0.62)}
                        className="my-3 flex items-center justify-center gap-4 text-[23px] tracking-[.025em] text-[#087ca5] [text-shadow:0_0_15px_rgba(72,191,255,.19)] dark:text-[#79d8ff] sm:my-4 sm:mb-[30px] sm:gap-10 sm:text-[clamp(24px,2.2vw,34px)]"
                    >
                        <span
                            aria-hidden="true"
                            className="h-[30px] w-px bg-[#183b58] opacity-90 dark:bg-[#dff2ff] sm:h-10"
                        />

                        {ownerInfo?.position || "Developer"}

                        <span
                            aria-hidden="true"
                            className="h-[30px] w-px bg-[#183b58] opacity-90 dark:bg-[#dff2ff] sm:h-10"
                        />
                    </motion.p>

                    {/* Description */}
                    <motion.p
                        {...reveal(0.86)}
                        className="mx-auto mb-6 max-w-[760px] text-base leading-[1.55] text-foreground-secondary sm:mb-[34px] sm:text-xl"
                    >
                        I build scalable, real-time and user-focused web &amp;
                        mobile applications
                        <br className="hidden sm:block" />
                        with modern technologies.
                    </motion.p>

                    {/* Action buttons */}
                    <motion.div
                        {...reveal(1.08)}
                        className="flex flex-wrap items-center justify-center gap-3 sm:gap-[34px]"
                    >
                        <a
                            className="group inline-flex min-h-[53px] min-w-[min(270px,calc(100vw-48px))] items-center justify-center gap-[13px] border-2 border-primary bg-[linear-gradient(145deg,rgba(8,22,37,.8),rgba(11,25,41,.5))] px-[18px] py-[13px] text-[15px] font-medium text-foreground no-underline shadow-[0_0_12px_rgba(53,175,250,.48),inset_0_0_13px_rgba(38,145,215,.13)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_25px_rgba(53,175,250,.4)] dark:bg-[linear-gradient(145deg,rgba(8,22,37,.8),rgba(11,25,41,.5))] sm:min-h-[58px] sm:min-w-[280px] sm:text-[17px]"
                            href="/#projects"
                        >
                            <Icon name="rocket" />
                            <span>View Projects</span>
                            <Icon name="arrow" size={19} />
                        </a>

                        {ownerInfo?.resume && (
                            <a
                                className="inline-flex min-h-[53px] min-w-[min(270px,calc(100vw-48px))] items-center justify-center gap-[13px] border border-primary bg-white/75 px-[18px] py-[13px] text-[15px] font-medium text-foreground no-underline transition duration-300 hover:-translate-y-0.5 hover:bg-primary/10 hover:shadow-[0_0_21px_rgba(60,178,249,.24)] dark:bg-[linear-gradient(145deg,rgba(8,22,37,.8),rgba(11,25,41,.5))] sm:min-h-[58px] sm:min-w-[280px] sm:text-[17px]"
                                href={ownerInfo.resume.file_url}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <Icon name="file" />
                                <span>Download Resume</span>
                                <Icon name="download" size={19} />
                            </a>
                        )}
                    </motion.div>
                </div>
            </motion.div>

            {/* Decorative orbital surface */}
            <motion.div
                aria-hidden="true"
                initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                    duration: 1.5,
                    delay: 0.75,
                    ease: [0.22, 1, 0.36, 1],
                }}
                className="pointer-events-none absolute left-1/2 top-[calc(100%+32px)] z-0 h-[clamp(120px,18svh,270px)] w-[120vw] max-w-none -translate-x-1/2 rounded-t-[50%] border-t-2 border-[#4b9bc5] bg-[radial-gradient(ellipse_at_50%_0%,rgba(94,185,229,.24),rgba(197,224,242,.5)_36%,rgba(226,239,248,.9)_76%)] shadow-[0_-3px_10px_rgba(47,163,250,.35),0_-12px_30px_rgba(14,107,207,.14)] dark:border-[#4bbaff] dark:bg-[radial-gradient(ellipse_at_50%_0%,rgba(18,70,121,.35),rgba(3,14,29,.7)_36%,#030a12_76%)] dark:shadow-[0_-3px_14px_rgba(47,163,250,.74),0_-14px_37px_rgba(14,107,207,.28)]"
            />
        </section>
    );
}
