"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useAnimationControls, useInView, useReducedMotion } from "motion/react";
import BrightStarField from "@/components/ui/BrightStarField";
import type { PortfolioSkill } from "@/features/portfolioTypes";

type MeteorTechnology = { name: string; color: string; image: string };

export type TechId =
    | "node" | "express" | "react" | "react-native" | "redis" | "mongodb"
    | "postgresql" | "mysql" | "java" | "python" | "next" | "css"
    | "html" | "javascript" | "typescript" | "c" | "cpp" | "spring"
    | "docker" | "aws" | "jenkins" | "git" | "github" | "gitlab";

export type Technology = { id: TechId; name: string; color: string };
type Meteor = {
    id: number;
    technology: MeteorTechnology;
    startX: number;
    startY: number;
    targetX: number;
    targetY: number;
    size: number;
    trail: number;
    angle: number;
    duration: number;
};

export const technologies: Technology[] = [
    { id: "node", name: "Node.js", color: "#68c84a" },
    { id: "express", name: "Express.js", color: "#dedee8" },
    { id: "react", name: "React", color: "#61dafb" },
    { id: "react-native", name: "React Native", color: "#61dafb" },
    { id: "redis", name: "Redis", color: "#ff4b4b" },
    { id: "mongodb", name: "MongoDB", color: "#39a95a" },
    { id: "postgresql", name: "PostgreSQL", color: "#82b9ee" },
    { id: "mysql", name: "MySQL", color: "#55c8ec" },
    { id: "java", name: "Java", color: "#f06252" },
    { id: "python", name: "Python", color: "#ffd34f" },
    { id: "next", name: "Next.js", color: "#f4f7ff" },
    { id: "css", name: "CSS", color: "#3598ed" },
    { id: "html", name: "HTML", color: "#fa7047" },
    { id: "javascript", name: "JavaScript", color: "#f7df1e" },
    { id: "typescript", name: "TypeScript", color: "#3178c6" },
    { id: "c", name: "C", color: "#6aa5db" },
    { id: "cpp", name: "C++", color: "#579bd5" },
    { id: "spring", name: "Spring Boot", color: "#74bd43" },
    { id: "docker", name: "Docker", color: "#2496ed" },
    { id: "aws", name: "AWS", color: "#ffad42" },
    { id: "jenkins", name: "Jenkins", color: "#e95b4f" },
    { id: "git", name: "Git", color: "#f05233" },
    { id: "github", name: "GitHub", color: "#f1f4fa" },
    { id: "gitlab", name: "GitLab", color: "#fc6d26" },
];

const randomBetween = (min: number, max: number) => min + Math.random() * (max - min);
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function shuffleTechnologies(technologies: MeteorTechnology[]) {
    const deck = [...technologies];
    for (let i = deck.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    return deck;
}

function createMeteor(technology: MeteorTechnology, width: number, height: number, small: boolean, id: number): Meteor {
    const sides = ["top", "right", "bottom", "left"] as const;
    const side = sides[Math.floor(Math.random() * sides.length)];
    const size = randomBetween(small ? 48 : 58, small ? 68 : 88);
    const trail = randomBetween(small ? 76 : 105, small ? 142 : 215);
    const edgeBias = Math.random() < 0.24;
    const spread = (extent: number) => edgeBias
        ? randomBetween(extent * 0.025, extent * 0.975)
        : randomBetween(extent * 0.1, extent * 0.9);
    const sideOffset = size + trail + 24;

    let startX = 0;
    let startY = 0;
    let targetX = 0;
    let targetY = 0;

    if (side === "left") {
        startX = -sideOffset;
        startY = randomBetween(height * 0.06, height * 0.94);
        targetX = width + sideOffset;
        targetY = spread(height);
    } else if (side === "right") {
        startX = width + sideOffset;
        startY = randomBetween(height * 0.06, height * 0.94);
        targetX = -sideOffset;
        targetY = spread(height);
    } else if (side === "top") {
        startX = randomBetween(width * 0.06, width * 0.94);
        startY = -sideOffset;
        targetX = spread(width);
        targetY = height + sideOffset;
    } else {
        startX = randomBetween(width * 0.06, width * 0.94);
        startY = height + sideOffset;
        targetX = spread(width);
        targetY = -sideOffset;
    }

    const distance = Math.hypot(targetX - startX, targetY - startY);
    const speed = randomBetween(170, 360);
    return {
        id,
        technology,
        startX: startX - width / 2,
        startY: startY - height / 2,
        targetX: targetX - width / 2,
        targetY: targetY - height / 2,
        size,
        trail,
        angle: Math.atan2(targetY - startY, targetX - startX) * (180 / Math.PI),
        duration: clamp(distance / speed, 4, 10),
    };
}
export function TechLogo({ id, color }: { id: TechId; color: string }) {
    const common = { viewBox: "0 0 48 48", className: "h-[58%] w-[58%] overflow-visible", "aria-hidden": true as const };
    const stroke = { fill: "none", stroke: color, strokeWidth: 2.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

    switch (id) {
        case "node":
            return <svg {...common}><path d="m24 3 17 9.5v19L24 41 7 31.5v-19L24 3Z" fill="none" stroke={color} strokeWidth="3"/><text x="24" y="28.5" textAnchor="middle" fontSize="12" fontWeight="700" fill={color}>JS</text></svg>;
        case "express":
            return <svg {...common}><circle cx="24" cy="24" r="20" fill="rgba(8,13,25,.65)" stroke={color} strokeOpacity=".55" strokeWidth="1.5"/><text x="24" y="29" textAnchor="middle" fontFamily="Arial,sans-serif" fontSize="19" fontWeight="500" fill={color}>ex</text></svg>;
        case "react":
            return <svg {...common} {...stroke}><ellipse cx="24" cy="24" rx="21" ry="8.5"/><ellipse cx="24" cy="24" rx="21" ry="8.5" transform="rotate(60 24 24)"/><ellipse cx="24" cy="24" rx="21" ry="8.5" transform="rotate(120 24 24)"/><circle cx="24" cy="24" r="3.2" fill={color}/></svg>;
        case "react-native":
            return <svg {...common} {...stroke}><ellipse cx="22" cy="20" rx="16" ry="6.5"/><ellipse cx="22" cy="20" rx="16" ry="6.5" transform="rotate(60 22 20)"/><ellipse cx="22" cy="20" rx="16" ry="6.5" transform="rotate(120 22 20)"/><circle cx="22" cy="20" r="2.4" fill={color}/><rect x="29" y="26" width="13" height="19" rx="2.5" fill="#091421" stroke={color}/><path d="M33 29h5m-3 13h1"/></svg>;
        case "redis":
            return <svg {...common}><path d="m5 14 19-9 19 9-19 9-19-9Zm0 7 19 9 19-9M5 28l19 10 19-10" fill="none" stroke={color} strokeWidth="4" strokeLinejoin="round"/><path d="m12 11 5 2m14 3 5-2" stroke="#ffd3d3" strokeWidth="2" strokeLinecap="round"/></svg>;
        case "mongodb":
            return <svg {...common}><path d="M24 4c-1.8 8.5-9.5 13.2-8.3 22.6.7 5.4 4 9.3 8.3 12.4 4.4-3.3 7.8-7.2 8.4-12.8C33.4 17 25.9 12.2 24 4Z" fill={color}/><path d="M24 13v22" stroke="#145a34" strokeWidth="1.7"/></svg>;
        case "postgresql":
            return <svg {...common} {...stroke}><path d="M12 21c0-8 5-13 12-13 8 0 12 5 12 12v9c0 5-3 8-7 8h-3v-7c0-3-2-5-5-5h-2c-2 0-4 2-4 4v5c-4-2-6-6-6-13Z"/><path d="M31 18c0 2-1 3-3 3m8-5 5-3m-5 8 5 1m-18-3 1 1m-4 8c-2 1-2 3-1 5"/><circle cx="26" cy="16" r="1.4" fill={color}/></svg>;
        case "mysql":
            return <svg {...common} {...stroke}><path d="M7 30c7 2 10-1 13-8 2-5 5-7 10-6 4 1 6 4 8 7 2 3 4 4 6 3-2 5-6 7-11 4-4-2-6-2-9 1-4 4-8 5-14 3"/><path d="M28 16c2-5 6-7 11-6m-4-3 5 3-4 4M11 34l-3 5m8-5-1 6"/></svg>;
        case "java":
            return <svg {...common} {...stroke}><path d="M18 31h17l-2 7H20l-2-7Zm-3-2h22m-1 0c5 0 6-5 2-7"/><path d="M25 8c-5 5 6 6 0 12m8-15c-6 6 5 8 0 13m-15-8c-4 4 4 5 0 9" stroke="#f06c58" strokeWidth="3"/><path d="M16 42h22"/></svg>;
        case "python":
            return <svg {...common}><path d="M24 5c-9 0-10 4-10 9v6h12v3H10c-5 0-7 4-7 9s3 10 8 10h5v-7c0-5 3-8 8-8h9c4 0 6-3 6-7v-5c0-7-5-10-15-10Z" fill="#3776ab"/><path d="M24 43c9 0 10-4 10-9v-6H22v-3h16c5 0 7-4 7-9s-3-10-8-10h-5v7c0 5-3 8-8 8h-9c-4 0-6 3-6 7v5c0 7 5 10 15 10Z" fill="#ffd343"/><circle cx="19" cy="12" r="1.7" fill="#fff"/><circle cx="29" cy="36" r="1.7" fill="#fff"/></svg>;
        case "next":
            return <svg {...common}><circle cx="24" cy="24" r="20" fill="#090d14" stroke={color} strokeWidth="2"/><path d="M16 33V15l16 18V15" fill="none" stroke={color} strokeWidth="3.2" strokeLinejoin="round"/></svg>;
        case "css":
            return <svg {...common}><path d="m8 5 32 0-3 33-13 5-13-5L8 5Z" fill={color}/><path d="m14 14 20 0-1 5H19l1 4h12l-2 10-6 2-7-2-.5-5h5l.3 2 2.2.7 2-.7.6-3H16l-2-13Z" fill="#eef7ff"/></svg>;
        case "html":
            return <svg {...common}><path d="m8 5 32 0-3 33-13 5-13-5L8 5Z" fill={color}/><path d="M15 14h19l-.6 5H20l.5 4h12l-2 10-6 2-7-2-.5-5h5l.3 2 2.2.7 2-.7.5-3H16l-1-13Z" fill="#fff4ec"/></svg>;
        case "javascript":
            return <svg {...common}><rect x="4" y="4" width="40" height="40" rx="3" fill={color}/><text x="39" y="37" textAnchor="end" fontFamily="Arial,sans-serif" fontSize="16" fontWeight="700" fill="#17202a">JS</text></svg>;
        case "typescript":
            return <svg {...common}><rect x="4" y="4" width="40" height="40" rx="3" fill={color}/><text x="39" y="35" textAnchor="end" fontFamily="Arial,sans-serif" fontSize="15" fontWeight="700" fill="#fff">TS</text></svg>;
        case "c":
            return <svg {...common}><path d="M36 11a19 19 0 1 0 0 26l-5-6a11 11 0 1 1 0-14l5-6Z" fill={color}/><text x="24" y="31" textAnchor="middle" fontFamily="Arial,sans-serif" fontSize="20" fontWeight="700" fill="#0b1420">C</text></svg>;
        case "cpp":
            return <svg {...common}><path d="m24 3 18 10v22L24 45 6 35V13L24 3Z" fill={color}/><text x="23" y="30" textAnchor="middle" fontFamily="Arial,sans-serif" fontSize="18" fontWeight="700" fill="#10213a">C</text><text x="36" y="27" textAnchor="middle" fontFamily="Arial,sans-serif" fontSize="8" fontWeight="700" fill="#10213a">++</text></svg>;
        case "spring":
            return <svg {...common}><path d="M39 8C22 7 10 14 9 27c-.5 8 5 13 12 12 14-2 17-17 18-31Z" fill={color}/><path d="M12 38c8-9 14-15 23-23m-17 18 0-8m7 2 5-1m-1-7 0-5" fill="none" stroke="#15391f" strokeWidth="2.1" strokeLinecap="round"/></svg>;
        case "docker":
            return <svg {...common}><path d="M5 27h33c2 0 4-1 5-3 2 3 1 7-2 9-4 7-10 10-20 9-9-1-14-6-16-15Z" fill={color}/><path d="M10 22h6v5h-6zm7 0h6v5h-6zm7 0h6v5h-6zm-7-6h6v5h-6zm7 0h6v5h-6zm7 6h5v5h-5z" fill={color}/><path d="M4 31c-2-1-3-3-3-5m42-4c3-1 4-3 4-5" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round"/></svg>;
        case "aws":
            return <svg {...common} {...stroke}><path d="M8 29c-5-1-6-8-2-11 2-2 5-2 7-1 2-8 13-10 18-4 5-1 9 3 9 8 4 1 5 8 0 10H15"/><path d="M12 35c8 5 18 5 26 0m-5-4 6 4-6 3" stroke="#ffad42" strokeWidth="3"/></svg>;
        case "jenkins":
            return <svg {...common}><path d="M13 18c0-8 5-12 11-12s11 4 11 12v9c0 8-5 13-11 13s-11-5-11-13v-9Z" fill="#ef725c"/><path d="M17 21c2-3 5-3 7 0m2 0c2-3 5-3 7 0m-13 8c3 3 7 3 10 0" fill="none" stroke="#17202b" strokeWidth="2.2" strokeLinecap="round"/><path d="m20 33 4 3 4-3" fill="#fff"/><path d="M18 8 13 4m17 4 5-4" stroke="#ef725c" strokeWidth="3" strokeLinecap="round"/></svg>;
        case "git":
            return <svg {...common}><rect x="8" y="8" width="32" height="32" rx="3" fill={color} transform="rotate(45 24 24)"/><path d="m17 16 15 15m-8-8v10m-5-15 7-7" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round"/><circle cx="17" cy="16" r="2.5" fill="#fff"/><circle cx="32" cy="31" r="2.5" fill="#fff"/><circle cx="24" cy="33" r="2.5" fill="#fff"/></svg>;
        case "github":
            return <svg {...common}><path d="M24 5a19 19 0 0 0-6 37c1 .2 1.5-.4 1.5-1v-3.7c-6 1.3-7.3-2.5-7.3-2.5-1-2.4-2.4-3-2.4-3-2-1.4.2-1.4.2-1.4 2.2.2 3.3 2.2 3.3 2.2 1.9 3.3 5 2.4 6.2 1.9.2-1.4.7-2.4 1.3-2.9-4.8-.5-9.9-2.4-9.9-10.7 0-2.4.9-4.3 2.2-5.8-.2-.5-1-2.8.2-5.8 0 0 1.8-.6 6 2.2a20 20 0 0 1 10.9 0c4.1-2.8 6-2.2 6-2.2 1.2 3 .4 5.3.2 5.8 1.4 1.5 2.2 3.4 2.2 5.8 0 8.3-5.1 10.2-10 10.7.8.7 1.5 2 1.5 4v5.4c0 .6.4 1.2 1.5 1A19 19 0 0 0 24 5Z" fill={color}/></svg>;
        case "gitlab":
            return <svg {...common}><path d="m24 41 18-13-5-21c-.3-1-1.7-1-2 0l-3 10H16l-3-10c-.3-1-1.7-1-2 0L6 28l18 13Z" fill="#fc6d26"/><path d="m24 41-7-24h14l-7 24Z" fill="#e24329"/><path d="M6 28h11l7 13L6 28Zm36 0H31l-7 13 18-13Z" fill="#fca326"/></svg>;
    }
}

function MeteorFlight({ meteor, reducedMotion, onComplete }: {
    meteor: Meteor;
    reducedMotion: boolean;
    onComplete: (id: number) => void;
}) {
    const controls = useAnimationControls();

    useEffect(() => {
        if (reducedMotion) {
            const timer = window.setTimeout(() => onComplete(meteor.id), 2400);
            return () => window.clearTimeout(timer);
        }

        let cancelled = false;
        controls.set({ x: meteor.startX, y: meteor.startY, rotate: 0 });
        controls.start({
            x: [meteor.startX, meteor.targetX],
            y: [meteor.startY, meteor.targetY],
            rotate: [0, 8, -5],
            transition: {
                x: { duration: meteor.duration, ease: "linear" },
                y: { duration: meteor.duration, ease: "linear" },
                rotate: { duration: meteor.duration, ease: "easeInOut" },
            },
        }).then(() => {
            if (!cancelled) onComplete(meteor.id);
        });

        return () => {
            cancelled = true;
            controls.stop();
        };
    }, [controls, meteor, onComplete, reducedMotion]);

    const staticX = (meteor.startX + meteor.targetX) / 2;
    const staticY = (meteor.startY + meteor.targetY) / 2;

    return (
        <motion.div
            aria-label={`${meteor.technology.name} meteor`}
            role="img"
            className="pointer-events-none absolute left-1/2 top-1/2 z-[1]"
            style={{ width: meteor.size, height: meteor.size, marginLeft: -meteor.size / 2, marginTop: -meteor.size / 2 }}
            initial={{ x: reducedMotion ? staticX : meteor.startX, y: reducedMotion ? staticY : meteor.startY }}
            animate={controls}
        >
            {!reducedMotion && (
                <span
                    aria-hidden="true"
                    className="absolute right-1/2 top-1/2 h-[5px] -translate-y-1/2 rounded-full blur-[2px]"
                    style={{
                        width: meteor.trail,
                        transform: `translateY(-50%) rotate(${meteor.angle}deg)`,
                        transformOrigin: "right center",
                        background: `linear-gradient(90deg, transparent 0%, ${meteor.technology.color}44 48%, ${meteor.technology.color} 100%)`,
                        boxShadow: `0 0 12px ${meteor.technology.color}99`,
                    }}
                />
            )}
            {!reducedMotion && <motion.i aria-hidden="true" className="absolute left-1/2 top-1/2 z-0 h-1.5 w-1.5 rounded-full" style={{ backgroundColor: meteor.technology.color, boxShadow: `0 0 9px 3px ${meteor.technology.color}99`, rotate: `${meteor.angle}deg` }} animate={{ opacity: [0, 0.9, 0], scale: [0.3, 1.2, 0.2], x: [-meteor.trail * 0.3, -meteor.trail * 0.52, -meteor.trail * 0.75], y: [4, -3, 5] }} transition={{ duration: 0.8, repeat: Math.max(1, Math.round(meteor.duration / 0.8)), ease: "linear" }} />}
            <motion.div
                className="relative z-[1] grid h-full w-full place-items-center"
                animate={reducedMotion ? undefined : { rotate: [0, 6, -5, 0], scale: [0.96, 1.04, 0.98, 0.96] }}
                transition={reducedMotion ? undefined : { duration: meteor.duration, ease: "easeInOut" }}
            >
                <div
                    className="absolute inset-[5%] grid place-items-center border border-white/50"
                    style={{
                        clipPath: "polygon(22% 3%, 73% 0%, 98% 25%, 90% 72%, 64% 98%, 18% 89%, 0% 48%)",
                        background: `radial-gradient(circle at 38% 30%, ${meteor.technology.color}55, rgba(7,15,30,.96) 65%), conic-gradient(from 35deg, ${meteor.technology.color}88, #101a2b, ${meteor.technology.color}55, #081321, ${meteor.technology.color}88)`,
                        boxShadow: `0 0 12px ${meteor.technology.color}cc, 0 0 30px ${meteor.technology.color}88, inset 0 0 13px ${meteor.technology.color}99`,
                    }}
                >
                    <span aria-hidden="true" className="absolute inset-[8%] border border-white/10" style={{ clipPath: "polygon(22% 3%, 73% 0%, 98% 25%, 90% 72%, 64% 98%, 18% 89%, 0% 48%)" }} />
                    <span aria-hidden="true" className="absolute left-[18%] top-[18%] h-1 w-4 rotate-[-28deg] rounded-full bg-white/55 blur-[1px]" />
                    <img src={meteor.technology.image} alt={meteor.technology.name} className="relative z-[1] h-[58%] w-[58%] object-contain drop-shadow-[0_0_8px_rgba(255,255,255,.45)]" />
                </div>
            </motion.div>
        </motion.div>
    );
}
export default function SkillsSection({ skills }: { skills: PortfolioSkill[] }) {
    const sectionRef = useRef<HTMLElement>(null);
    const isInView = useInView(sectionRef, { margin: "100px 0px", once: false });
    const reducedMotion = Boolean(useReducedMotion());
    const availableTechnologies = useMemo(() => {
        const colors = ["#61dafb", "#8b5cf6", "#39a95a", "#82b9ee", "#f06252", "#ffd34f"];
        return skills.filter((skill) => skill.name && skill.image).map((skill, index) => ({
            name: skill.name,
            image: skill.image,
            color: colors[index % colors.length],
        }));
    }, [skills]);
    const [meteors, setMeteors] = useState<Meteor[]>([]);
    const nextId = useRef(0);
    const deck = useRef<MeteorTechnology[]>([]);

    const removeMeteor = useCallback((id: number) => {
        setMeteors((current) => current.filter((meteor) => meteor.id !== id));
    }, []);

    useEffect(() => {
        if (availableTechnologies.length === 0) {
            deck.current = [];
            setMeteors([]);
            return;
        }
        if (!isInView) return;
        let timeout = 0;
        let cancelled = false;

        const scheduleSpawn = () => {
            timeout = window.setTimeout(() => {
                if (cancelled) return;
                const bounds = sectionRef.current?.getBoundingClientRect();
                if (!bounds || bounds.width === 0 || bounds.height === 0) {
                    scheduleSpawn();
                    return;
                }

                if (deck.current.length === 0) deck.current = shuffleTechnologies(availableTechnologies);
                const technology = deck.current.pop();
                if (!technology) return;

                const small = bounds.width < 640;
                const limit = reducedMotion ? 1 : small ? 2 : 5;
                const meteor = createMeteor(technology, bounds.width, bounds.height, small, nextId.current++);
                setMeteors((current) => current.length >= limit ? current : [...current, meteor]);
                scheduleSpawn();
            }, reducedMotion ? randomBetween(1400, 2400) : randomBetween(850, 1900));
        };

        scheduleSpawn();
        return () => {
            cancelled = true;
            window.clearTimeout(timeout);
        };
    }, [availableTechnologies, isInView, reducedMotion]);

    return (
        <section
            id="skills"
            ref={sectionRef}
            aria-label={availableTechnologies.length ? "Technology meteor field" : "No skills added"}
            className="relative left-1/2 isolate min-h-[clamp(480px,72svh,900px)] w-[110vw] max-w-none -translate-x-1/2 scroll-mt-24 overflow-hidden border-t border-[#58a0d0]/10 bg-[#080d15]"
        >
            <BrightStarField className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-85" />
            {meteors.map((meteor) => (
                <MeteorFlight
                    key={meteor.id}
                    meteor={meteor}
                    reducedMotion={reducedMotion}
                    onComplete={removeMeteor}
                />
            ))}
        </section>
    );
}







