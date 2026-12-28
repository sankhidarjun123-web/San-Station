"use client";

import { useId, useMemo } from "react";
import Particles from "@tsparticles/react";
import { useReducedMotion } from "motion/react";

type BrightStarFieldProps = {
    className?: string;
};

export default function BrightStarField({ className = "h-full w-full" }: BrightStarFieldProps) {
    const reactId = useId();
    const reducedMotion = useReducedMotion();
    const id = `bright-stars-${reactId.replace(/:/g, "")}`;
    const options = useMemo(() => ({
        fullScreen: { enable: false },
        fpsLimit: 45,
        particles: {
            number: { value: 76, density: { enable: true, width: 800, height: 700 } },
            color: { value: ["#f4fbff", "#8fdcff", "#b8a5ff"] },
            shape: { type: "circle" },
            opacity: {
                value: { min: 0.2, max: 0.92 },
                animation: {
                    enable: !reducedMotion,
                    speed: { min: 0.35, max: 1.2 },
                    sync: false,
                    count: { min: 1, max: 3 },
                    delay: { min: 0, max: 2.5 },
                    mode: "auto",
                    startValue: "random",
                },
            },
            size: { value: { min: 0.6, max: 2.1 } },
            move: { enable: false },
        },
        detectRetina: true,
    }), [reducedMotion]);

    return <Particles id={id} className={className} options={options} />;
}
