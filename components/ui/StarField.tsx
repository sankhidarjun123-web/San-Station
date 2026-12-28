"use client";

import Particles from "@tsparticles/react";

export default function StarField() {
  return (
    <Particles
      id="constellation"
      className="h-full w-full"
      options={{
        fullScreen: { enable: false },
        fpsLimit: 60,
        particles: {
          number: {
            value: 65,
            density: { enable: true },
          },
          color: { value: "#65A9DC" },
          shape: { type: "circle" },
          opacity: { value: 0.65 },
          size: { value: { min: 1, max: 2.5 } },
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
            outModes: { default: "out" },
          },
        },
        interactivity: {
          events: {
            onHover: { enable: true, mode: "grab" },
            onClick: { enable: true, mode: "push" },
          },
          modes: {
            grab: {
              distance: 180,
              links: { opacity: 0.6 },
            },
            push: { quantity: 4 },
          },
        },
        detectRetina: true,
      }}
    />
  );
}