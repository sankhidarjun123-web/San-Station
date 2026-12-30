
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Particles from "@tsparticles/react";
import type { Container, IOptions, RecursivePartial } from "@tsparticles/engine";

const options = {
    fullScreen: {
        enable: false,
    },

    pauseOnOutsideViewport: false,
    fpsLimit: 60,

    particles: {
        number: {
            value: 65,
            density: {
                enable: true,
            },
        },

        color: {
            value: "#65A9DC",
        },

        shape: {
            type: "circle",
        },

        opacity: {
            value: 0.65,
        },

        size: {
            value: {
                min: 1,
                max: 2.5,
            },
        },

        links: {
            enable: true,
            distance: 140,
            color: "#65A9DC",
            opacity: 0.25,
            width: 1,
        },

        move: {
            enable: true,
            speed: 0.4,
            random: true,
            outModes: {
                default: "bounce",
            },
        },
    },

    interactivity: {
        events: {
            onHover: {
                enable: true,
                mode: "grab",
            },
            onClick: {
                enable: true,
                mode: "push",
            },
        },

        modes: {
            grab: {
                distance: 180,
                links: {
                    opacity: 0.6,
                },
            },
            push: {
                quantity: 4,
            },
        },
    },

    detectRetina: true,
} satisfies RecursivePartial<IOptions>;

export default function StarField() {
    const wrapperRef = useRef<HTMLDivElement>(null);
    const [container, setContainer] = useState<Container>();

    const handleParticlesLoaded = useCallback(
        async (loaded?: Container) => {
            if (loaded) {
                setContainer(loaded);
            }
        },
        []
    );

    useEffect(() => {
        const element = wrapperRef.current;

        if (!element || !container) return;

        let wasVisible = false;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    if (!wasVisible) {
                        wasVisible = true;

                        // Reinitialize the canvas when Hero re-enters view.
                        container.refresh();
                        container.play();
                    }
                } else {
                    wasVisible = false;
                }
            },
            {
                threshold: 0.01,
            }
        );

        observer.observe(element);

        return () => observer.disconnect();
    }, [container]);

    return (
        <div
            ref={wrapperRef}
            className="absolute inset-0 h-full w-full"
        >
            <Particles
                id="constellation"
                className="h-full w-full"
                options={options}
                particlesLoaded={handleParticlesLoaded}
                style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                }}
            />
        </div>
    );
}
