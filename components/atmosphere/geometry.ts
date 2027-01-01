/** Vertex layout: space xyz, lab xyz, kind/seed/size/tone, cluster centre xyz. */
export const FLOATS_PER_VERTEX = 13;

const KIND = { planet: 0, ring: 1, free: 2, cluster: 3 } as const;
const TAU = Math.PI * 2;
const HELIX_RADIUS = 0.62;
const HELIX_HALF_LENGTH = 2.2;
/** Strand offset under half a turn gives DNA its major and minor groove. */
const STRAND_OFFSET = Math.PI * 0.82;

/** Deterministic, so the sky is the same sky on every visit. */
function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Vec3 = [number, number, number];

export function buildMatter(density: number) {
  const random = createRandom(7);
  const between = (min: number, max: number) => min + random() * (max - min);
  const points: number[] = [];
  const lines: number[] = [];
  const push = (to: number[], space: Vec3, lab: Vec3, meta: [number, number, number, number], centre: Vec3 = [0, 0, 0]) =>
    to.push(...space, ...lab, ...meta, ...centre);

  /* Body -------------------------------------------------------------- */
  const planetCount = Math.round(2300 * density);
  const ringCount = Math.round(2900 * density);
  const rungCount = 30;

  const helixSlot = (): { lab: Vec3; tone: number } => {
    if (random() < 0.34) {
      // Base pairs: particles packed along the rung between both strands.
      const y = -HELIX_HALF_LENGTH + ((Math.floor(random() * rungCount) + 0.5) / rungCount) * HELIX_HALF_LENGTH * 2;
      const t = random();
      return rungPoint(y, t);
    }
    const tone = random() < 0.5 ? 0 : 1;
    const y = between(-HELIX_HALF_LENGTH, HELIX_HALF_LENGTH);
    const jitter = Math.pow(random(), 2) * 0.085;
    return {
      lab: [HELIX_RADIUS + (random() - 0.5) * jitter * 2, tone * STRAND_OFFSET + (random() - 0.5) * jitter * 3, y + (random() - 0.5) * jitter],
      tone,
    };
  };

  for (let index = 0; index < planetCount; index += 1) {
    const y = 1 - ((index + 0.5) / planetCount) * 2;
    const { lab, tone } = helixSlot();
    push(points, [Math.sqrt(1 - y * y), index * 2.399963, y], lab, [KIND.planet, random(), between(1.1, 2.2), tone]);
  }

  for (let index = 0; index < ringCount; index += 1) {
    let radius = 1.32 + Math.pow(random(), 0.85) * 1.0;
    if (radius > 1.86 && radius < 1.95) radius += 0.1; // the Cassini gap
    const { lab, tone } = helixSlot();
    push(points, [radius, random() * TAU, (random() - 0.5) * 0.018], lab, [KIND.ring, random(), between(1.1, random() < 0.05 ? 3.8 : 2.2), tone]);
  }

  // Nucleotides: the large atoms where each rung meets its strand.
  for (let rung = 0; rung < rungCount; rung += 1) {
    const y = -HELIX_HALF_LENGTH + ((rung + 0.5) / rungCount) * HELIX_HALF_LENGTH * 2;
    for (const tone of [0, 1]) {
      push(points, [1.3 + random(), random() * TAU, 0], [HELIX_RADIUS, tone * STRAND_OFFSET, y], [KIND.ring, random(), 5.4, tone]);
    }
    const steps = 2;
    for (let step = 0; step < steps; step += 1) {
      for (const t of [step / steps, (step + 1) / steps]) {
        push(lines, [1.5, 0, 0], rungPoint(y, t).lab, [KIND.ring, 0, 1, step]);
      }
    }
  }

  const backbone = 150;
  for (const tone of [0, 1]) {
    for (let index = 0; index < backbone; index += 1) {
      for (const at of [index, index + 1]) {
        const y = -HELIX_HALF_LENGTH + (at / backbone) * HELIX_HALF_LENGTH * 2;
        push(lines, [1.5, 0, 0], [HELIX_RADIUS, tone * STRAND_OFFSET, y], [KIND.ring, 0, 1, tone]);
      }
    }
  }

  for (const radius of [1.3, 1.9, 2.36, 2.95]) {
    for (let index = 0; index < 160; index += 1) {
      for (const at of [index, index + 1]) {
        push(lines, [radius, (at / 160) * TAU, 0], [HELIX_RADIUS, 0, 0], [KIND.ring, 0, 1, 2]);
      }
    }
  }

  /* Free matter ------------------------------------------------------- */
  const freeCount = Math.round(1000 * density);
  for (let index = 0; index < freeCount; index += 1) {
    const depth = Math.pow(random(), 2.2);
    const place: Vec3 = [random(), random(), depth];
    const bright = random() < 0.014;
    push(points, place, place, [KIND.free, random(), bright ? between(5.6, 9) : between(0.8, 1.5 + depth * 1.9), bright ? 1 : random()]);
  }

  /* Constellations / molecules ---------------------------------------- */
  const clusterCount = density > 0.7 ? 8 : 4;
  for (let cluster = 0; cluster < clusterCount; cluster += 1) {
    const centre: Vec3 = [
      (cluster % 2 === 0 ? between(0.03, 0.3) : between(0.7, 0.97)),
      (cluster + between(0.1, 0.9)) / clusterCount,
      random(),
    ];
    const scale = between(0.055, 0.085);
    const atoms: { lab: Vec3; space: Vec3; tone: number; seed: number; size: number }[] = [];
    const bonds: [number, number][] = [];
    const add = (x: number, y: number, z: number, tone: number, size: number) => {
      atoms.push({
        lab: [x * scale, y * scale, z * scale],
        space: [(x * 1.5 + between(-1.1, 1.1)) * scale * 1.35, (y * 1.5 + between(-1.1, 1.1)) * scale * 1.35, 0],
        tone,
        seed: random() * 0.6,
        size,
      });
      return atoms.length - 1;
    };

    // A ring, sometimes fused with a second, trailing a zig-zag chain.
    const ring = Array.from({ length: 6 }, (_, i) => add(Math.cos((i / 6) * TAU), Math.sin((i / 6) * TAU), 0, 0, 3.4));
    ring.forEach((atom, i) => bonds.push([atom, ring[(i + 1) % 6]]));
    if (cluster % 3 === 0) {
      const shift = Math.sqrt(3);
      const extra = [1, 2, 3, 4].map((i) => {
        const angle = (-2 * TAU) / 6 + (i / 6) * TAU + TAU / 12;
        return add(Math.cos(TAU / 12) * shift + Math.cos(angle), Math.sin(TAU / 12) * shift + Math.sin(angle), 0, 0, 3.4);
      });
      bonds.push([ring[0], extra[0]], [extra[0], extra[1]], [extra[1], extra[2]], [extra[2], extra[3]], [extra[3], ring[1]]);
    }
    let tail = ring[3];
    const chain = 2 + Math.floor(random() * 3);
    for (let i = 1; i <= chain; i += 1) {
      const atom = add(-1 - i * 0.87, i % 2 ? 0.5 : 0, (i % 2 ? 1 : -1) * 0.35, i === chain ? 1 : 0, i === chain ? 5 : 3.4);
      bonds.push([tail, atom]);
      tail = atom;
    }
    const branch = add(Math.cos((5 / 6) * TAU) * 1.9, Math.sin((5 / 6) * TAU) * 1.9, 0.3, 1, 4.6);
    bonds.push([ring[5], branch]);

    const emit = (to: number[], atom: (typeof atoms)[number]) =>
      push(to, atom.space, atom.lab, [KIND.cluster, atom.seed, atom.size, atom.tone], centre);
    atoms.forEach((atom) => emit(points, atom));
    bonds.forEach(([from, to]) => {
      emit(lines, atoms[from]);
      emit(lines, atoms[to]);
    });
  }

  return { points: new Float32Array(points), lines: new Float32Array(lines) };
}

/** A point `t` of the way along the chord joining the strands at height `y`. */
function rungPoint(y: number, t: number): { lab: Vec3; tone: number } {
  const x = HELIX_RADIUS * (1 - t) + HELIX_RADIUS * Math.cos(STRAND_OFFSET) * t;
  const z = HELIX_RADIUS * Math.sin(STRAND_OFFSET) * t;
  return { lab: [Math.hypot(x, z), Math.atan2(z, x), y], tone: t < 0.5 ? 0 : 1 };
}
