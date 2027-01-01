"use client";

import { useEffect, useRef } from "react";
import { motion, useInView } from "motion/react";
import { rise, stagger } from "@/components/motion/tokens";
import { getTheme } from "@/lib/theme";

type Skill = { name: string; image: string };
type Point = { x: number; y: number; z: number };

const TAU = Math.PI * 2;
const MORPH_MS = 1500;
const ROLL = -0.13; // the orbital plane is tipped slightly, like the planet's rings
const smooth = (value: number) => value * value * (3 - 2 * value);
const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** Inner orbits hold fewer bodies than outer ones. */
function assignOrbits(count: number) {
  const weights = [6, 8, 10];
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const inner = Math.round((count * weights[0]) / total);
  const middle = Math.round((count * weights[1]) / total);
  const sizes = [inner, middle, count - inner - middle];
  return sizes.flatMap((size, ring) => Array.from({ length: size }, (_, slot) => ({ ring, angle: (slot / size) * TAU + ring * 0.5 })));
}

/**
 * Every skill is one node with two homes: an orbit around the planet in space,
 * or a nucleotide on a double helix in the lab. Switching theme flies each node
 * from one to the other. Positions are written straight to the DOM.
 */
function AnimatedField({ skills }: { skills: Skill[] }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const inView = useInView(stageRef, { margin: "120px 0px" });
  const entrance = useRef(0);
  const morph = useRef<number | null>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    const nodes = Array.from(listRef.current?.children ?? []) as HTMLElement[];
    if (!inView || !stage || !canvas || !context) return;

    const orbits = assignOrbits(nodes.length);
    const pairs = Math.ceil(nodes.length / 2);
    morph.current ??= getTheme() === "light" ? 1 : 0;

    let width = 0;
    let height = 0;
    let frame = 0;
    let previous = 0;
    let clock = 0;
    let speed = 1;
    let ink = { line: "", primary: "", accent: "" };
    let hovered = -1;

    const resize = () => {
      width = stage.clientWidth;
      height = stage.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, width < 640 ? 1.5 : 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(stage);

    const onOver = (event: Event) => {
      const node = event.target instanceof Element ? event.target.closest("li") : null;
      hovered = node ? nodes.indexOf(node) : -1;
    };
    const onLeave = () => { hovered = -1; };
    stage.addEventListener("pointerover", onOver);
    stage.addEventListener("pointerleave", onLeave);

    const radii = (ring: number) => {
      const tall = width < 640;
      const reach = [0.44, 0.72, 1][ring];
      return tall
        ? { rx: (width / 2 - 44) * reach, ry: (height / 2 - 48) * reach }
        : { rx: Math.min(width / 2 - 60, 640) * reach, ry: Math.min(height / 2 - 70, 310) * reach };
    };
    const onOrbit = (ring: number, angle: number): Point => {
      const { rx, ry } = radii(ring);
      const x = Math.cos(angle) * rx;
      const y = Math.sin(angle) * ry;
      const roll = width < 640 ? 0 : ROLL;
      return { x: width / 2 + x * Math.cos(roll) - y * Math.sin(roll), y: height / 2 + x * Math.sin(roll) + y * Math.cos(roll), z: Math.sin(angle) };
    };
    /** Horizontal helix on wide screens, upright on phones. `along` is 0..1. */
    const onHelix = (along: number, strand: number): Point => {
      const upright = width < 640;
      const twist = along * (upright ? 7.5 : 8.6) + clock * 0.34 + strand * Math.PI * 0.86;
      const swing = Math.cos(twist);
      const radius = upright ? width * 0.33 : Math.min(height * 0.27, 180);
      const length = upright ? height - 110 : Math.min(width - 130, 1240);
      const axis = (along - 0.5) * length;
      return upright
        ? { x: width / 2 + swing * radius, y: height / 2 + axis, z: Math.sin(twist) }
        : { x: width / 2 + axis, y: height / 2 + swing * radius, z: Math.sin(twist) };
    };

    const path = (points: Point[]) => {
      context.beginPath();
      points.forEach((point, index) => (index ? context.lineTo(point.x, point.y) : context.moveTo(point.x, point.y)));
      context.stroke();
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const delta = previous ? Math.min(now - previous, 50) : 16;
      previous = now;
      speed += ((hovered >= 0 ? 0.06 : 1) - speed) * (1 - Math.exp(-delta / 220));
      clock += (delta / 1000) * speed;
      entrance.current = Math.min(1, entrance.current + delta / 2200);

      const goal = getTheme() === "light" ? 1 : 0;
      const at = morph.current ?? goal;
      morph.current = goal > at ? Math.min(1, at + delta / MORPH_MS) : Math.max(0, at - delta / MORPH_MS);
      const lab = morph.current;
      const space = 1 - lab;

      // Theme tokens only change while switching; otherwise keep the cached ink.
      if (!ink.line || "themeSwitching" in document.documentElement.dataset || lab !== goal) {
        const style = getComputedStyle(document.documentElement);
        ink = { line: style.getPropertyValue("--border-strong"), primary: style.getPropertyValue("--primary"), accent: style.getPropertyValue("--accent") };
      }

      context.clearRect(0, 0, width, height);
      context.lineWidth = 1;
      const shown = smooth(entrance.current);

      // Orbits sweep open with the entrance and close as the helix forms.
      const orbitAlpha = clamp01(1 - lab * 2.4);
      if (orbitAlpha > 0) {
        for (let ring = 0; ring < 3; ring += 1) {
          context.strokeStyle = ink.line;
          context.globalAlpha = 0.55 * orbitAlpha;
          const sweep = TAU * clamp01(shown * 1.5 - ring * 0.25);
          path(Array.from({ length: 97 }, (_, index) => onOrbit(ring, -Math.PI / 2 + (index / 96) * sweep)));
        }
      }

      // Backbone strands with signal travelling along them.
      const helixAlpha = clamp01((lab - 0.55) / 0.45) * shown;
      if (helixAlpha > 0) {
        for (let pair = 0; pair < pairs; pair += 1) {
          const along = pairs > 1 ? pair / (pairs - 1) : 0.5;
          const a = onHelix(along, 0);
          const b = onHelix(along, 1);
          const middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: 0 };
          context.lineWidth = 2;
          context.globalAlpha = 0.42 * helixAlpha;
          context.strokeStyle = ink.primary;
          path([a, middle]);
          context.strokeStyle = ink.accent;
          path([middle, b]);
        }
        for (const strand of [0, 1]) {
          context.strokeStyle = strand ? ink.accent : ink.primary;
          context.fillStyle = context.strokeStyle;
          const steps = width < 640 ? 60 : 110;
          for (let step = 0; step < steps; step += 1) {
            const a = onHelix(-0.04 + (step / steps) * 1.08, strand);
            const b = onHelix(-0.04 + ((step + 1) / steps) * 1.08, strand);
            context.globalAlpha = (0.34 + 0.3 * a.z) * helixAlpha;
            context.lineWidth = 1.7 + a.z * 0.7;
            path([a, b]);
          }
          for (let pulse = 0; pulse < 4; pulse += 1) {
            const along = (pulse / 4 + clock * 0.045 * (strand ? 1 : -1) + 10) % 1;
            const point = onHelix(along, strand);
            context.globalAlpha = (0.5 + 0.4 * point.z) * helixAlpha * Math.sin(along * Math.PI);
            context.beginPath();
            context.arc(point.x, point.y, 3.4, 0, TAU);
            context.fill();
          }
        }
      }

      nodes.forEach((node, index) => {
        const { ring, angle } = orbits[index];
        const order = index / nodes.length;
        const go = smooth(clamp01(lab * 1.45 - order * 0.45));
        const orbit = onOrbit(ring, angle + clock * [0.15, -0.1, 0.07][ring]);
        const pair = Math.floor(index / 2);
        const helix = onHelix(pairs > 1 ? pair / (pairs - 1) : 0.5, index % 2);
        // Nodes launch from the centre and bow outward while changing worlds.
        const open = 1 - Math.pow(1 - clamp01(entrance.current * 1.7 - order * 0.7), 4);
        const bow = Math.sin(go * Math.PI) * 70 * (index % 2 ? 1 : -1);
        let x = orbit.x + (helix.x - orbit.x) * go + bow * 0.4;
        let y = orbit.y + (helix.y - orbit.y) * go + bow;
        x = width / 2 + (x - width / 2) * open;
        y = height / 2 + (y - height / 2) * open;
        const z = orbit.z + (helix.z - orbit.z) * go;
        const focus = hovered === index;
        const dim = hovered >= 0 && !focus ? 0.45 : 1;
        const scale = focus ? 1.24 : 0.9 + z * 0.16;

        node.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
        node.style.opacity = String(open * dim * (0.84 + z * 0.16));
        node.style.zIndex = focus ? "60" : String(20 + Math.round(z * 15));
        // At a strand crossing the rear label would collide with the front one.
        const label = node.lastElementChild as HTMLElement;
        label.style.opacity = focus ? "1" : String(1 - go * clamp01(0.35 - z * 1.3));

        if (focus && space > 0.5) {
          context.globalAlpha = 0.7;
          context.lineWidth = 1;
          context.strokeStyle = ink.accent;
          path([{ x: width / 2, y: height / 2, z: 0 }, { x, y, z }]);
        }
      });
      context.globalAlpha = 1;
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      stage.removeEventListener("pointerover", onOver);
      stage.removeEventListener("pointerleave", onLeave);
    };
  }, [inView, skills]);

  return (
    <div ref={stageRef} data-atmosphere-anchor className="relative mx-auto mt-4 h-[760px] w-full sm:-mt-6 sm:h-[max(620px,min(82svh,760px))]">
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
      <ul ref={listRef} className="list-none">
        {skills.map((skill) => (
          <li key={skill.name} className="absolute left-0 top-0 flex cursor-default flex-col items-center gap-1.5 opacity-0 will-change-transform">
            <span className="logo-plate h-11 w-11 border border-border-strong shadow-glow sm:h-14 sm:w-14">
              <img src={skill.image} alt="" draggable={false} className="h-[54%] w-[54%] object-contain" />
            </span>
            <span className="whitespace-nowrap rounded-full bg-background/60 px-2 py-0.5 text-xs font-medium text-foreground sm:text-[0.8125rem]">{skill.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function SkillField({ skills, reducedMotion }: { skills: Skill[]; reducedMotion: boolean }) {
  if (!reducedMotion) return <AnimatedField skills={skills} />;

  return (
    <motion.ul initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger(0.02)} className="mt-14 flex list-none flex-wrap justify-center gap-3">
      {skills.map((skill) => (
        <motion.li key={skill.name} variants={rise} className="chip">
          <span className="logo-plate h-8 w-8"><img src={skill.image} alt="" className="h-[56%] w-[56%] object-contain" /></span>
          {skill.name}
        </motion.li>
      ))}
    </motion.ul>
  );
}
