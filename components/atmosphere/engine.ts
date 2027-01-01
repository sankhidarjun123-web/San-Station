import { THEME_SWITCH_MS, getTheme, subscribeTheme } from "@/lib/theme";
import { FLOATS_PER_VERTEX, buildMatter } from "./geometry";
import { matterFragment, matterVertex, nebulaFragment, skyFragment, skyVertex } from "./shaders";

/** Where the planet/helix sits while a section is on screen. */
type Pose = {
  x: number; // fraction of half-width from centre
  y: number; // fraction of half-height from centre
  scale: number; // planet radius in half-heights
  space: number; // opacity in each world
  lab: number;
  tiltSpace: number;
  tiltLab: number;
};

const pose = (x: number, y: number, scale: number, space: number, lab: number, tiltSpace: number, tiltLab: number): Pose =>
  ({ x, y, scale, space, lab, tiltSpace, tiltLab });

const WIDE: Record<string, Pose> = {
  home: pose(0.5, 0.0, 0.42, 1, 1, -0.42, -0.34),
  about: pose(1.02, 0.25, 0.5, 0.4, 0.45, -0.7, 0.1),
  skills: pose(0, 0, 0.15, 1, 0, -0.14, -1.57),
  projects: pose(-0.98, -0.72, 0.5, 0.5, 0.5, -0.2, 0.62),
  resume: pose(0.98, -0.1, 0.44, 0.6, 0.6, -0.6, 0),
  experience: pose(0.86, 0.1, 0.4, 0.55, 0.6, 0.35, 0.16),
  contact: pose(-0.56, -1.2, 0.72, 0.9, 0.5, -0.24, 1.15),
};

const NARROW: Record<string, Pose> = {
  home: pose(0.42, 0.5, 0.27, 1, 0.9, -0.42, -1.0),
  about: pose(1.1, 0.5, 0.26, 0.3, 0.3, -0.7, 0),
  skills: pose(0, 0, 0.1, 1, 0, -0.3, 0),
  projects: pose(-1, -0.6, 0.26, 0.3, 0.16, -0.2, 0.5),
  resume: pose(1, 0.6, 0.24, 0.35, 0.35, -0.6, 0),
  experience: pose(1, 0.7, 0.24, 0.35, 0.2, 0.35, 0),
  contact: pose(0.8, 0.72, 0.28, 0.5, 0.45, -0.4, 0.5),
};

const INTRO_MS = 2600;
const SHAPE_MS = 1900;
const MAX_DPR = 1.75;
const NEBULA_SCALE = 1 / 7;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const smooth = (value: number) => value * value * (3 - 2 * value);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function lerpPose(a: Pose, b: Pose, t: number): Pose {
  const keys = Object.keys(a) as (keyof Pose)[];
  return Object.fromEntries(keys.map((key) => [key, lerp(a[key], b[key], t)])) as Pose;
}

function createProgram(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) throw new Error("Unable to create shader");
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const logs = (gl.getAttachedShaders(program) ?? []).map((shader) => gl.getShaderInfoLog(shader)).join("\n");
    throw new Error(`Atmosphere shader failed: ${gl.getProgramInfoLog(program)}\n${logs}`);
  }
  const uniforms: Record<string, WebGLUniformLocation | null> = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
  for (let index = 0; index < count; index += 1) {
    const info = gl.getActiveUniform(program, index);
    if (info) uniforms[info.name] = gl.getUniformLocation(program, info.name);
  }
  return { program, u: uniforms };
}

/**
 * Starts the environment on a canvas. Returns a cleanup function, or null when
 * WebGL2 is unavailable (the CSS background then stands on its own).
 */
export function startAtmosphere(canvas: HTMLCanvasElement): (() => void) | null {
  const context = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
  if (!context) return null;
  const gl = context;

  const compact = window.matchMedia("(max-width: 767px)");
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");

  const sky = createProgram(gl, skyVertex, skyFragment);
  const nebula = createProgram(gl, skyVertex, nebulaFragment);
  const matter = createProgram(gl, matterVertex, matterFragment);

  /* Buffers ------------------------------------------------------------ */
  const data = buildMatter(compact.matches ? 0.5 : 1);
  const empty = gl.createVertexArray();
  const buffers: WebGLBuffer[] = [];
  const upload = (vertices: Float32Array) => {
    const array = gl.createVertexArray();
    const buffer = gl.createBuffer();
    buffers.push(buffer);
    gl.bindVertexArray(array);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    let offset = 0;
    [3, 3, 4, 3].forEach((size, location) => {
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, FLOATS_PER_VERTEX * 4, offset * 4);
      offset += size;
    });
    return { array, count: vertices.length / FLOATS_PER_VERTEX };
  };
  const points = upload(data.points);
  const lines = upload(data.lines);

  const nebulaTexture = gl.createTexture();
  const nebulaTarget = gl.createFramebuffer();
  let nebulaWidth = 1;
  let nebulaHeight = 1;

  /* State --------------------------------------------------------------- */
  let quality = 1;
  let dpr = 1;
  let width = 1;
  let height = 1;
  let sections: { id: string; top: number; bottom: number }[] = [];
  let anchor: Element | null = null;
  let frame = 0;
  let previous = 0;
  let clock = 0;
  let intro = still.matches ? 1 : 0;
  let frameCount = 0;
  let slowFrames = 0;
  let current: Pose | null = null;
  let scroll = window.scrollY;
  let spin = 0;
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  const lab = getTheme() === "light" ? 1 : 0;
  const theme = { target: lab, shape: lab, paint: lab, ripple: 1, x: 0.95, y: 0.97 };

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, compact.matches ? 1.5 : MAX_DPR) * quality;
    width = Math.max(1, Math.round(canvas.clientWidth * dpr));
    height = Math.max(1, Math.round(canvas.clientHeight * dpr));
    canvas.width = width;
    canvas.height = height;
    nebulaWidth = Math.max(1, Math.round(canvas.clientWidth * NEBULA_SCALE));
    nebulaHeight = Math.max(1, Math.round(canvas.clientHeight * NEBULA_SCALE));
    gl.bindTexture(gl.TEXTURE_2D, nebulaTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, nebulaWidth, nebulaHeight, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [key, value] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ]) gl.texParameteri(gl.TEXTURE_2D, key, value);
    gl.bindFramebuffer(gl.FRAMEBUFFER, nebulaTarget);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, nebulaTexture, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    frameCount = 0;
    measure();
  }

  function measure() {
    anchor = document.querySelector("[data-atmosphere-anchor]");
    sections = Array.from(document.querySelectorAll<HTMLElement>("[data-atmosphere]"), (element) => {
      const box = element.getBoundingClientRect();
      return { id: element.dataset.atmosphere ?? "", top: box.top + window.scrollY, bottom: box.bottom + window.scrollY };
    }).sort((a, b) => a.top - b.top);
  }

  /**
   * Pose for the current scroll position, blending across section boundaries.
   * `pin` is how strongly the body is locked to the skills stage it sits inside.
   */
  function targetPose(): { target: Pose; pin: number } {
    const poses = compact.matches ? NARROW : WIDE;
    const view = window.innerHeight;
    const centre = window.scrollY + view / 2;
    let index = sections.findIndex((section) => centre < section.bottom);
    if (index < 0) index = sections.length - 1;
    if (sections.length === 0) return { target: poses.home, pin: 0 };
    const blend = (from: number, to: number, t: number) => {
      const a = sections[from].id;
      const b = sections[to].id;
      return {
        target: lerpPose(poses[a] ?? poses.home, poses[b] ?? poses.home, t),
        pin: anchor ? (a === "skills" ? 1 - t : 0) + (b === "skills" ? t : 0) : 0,
      };
    };
    const { top, bottom } = sections[index];
    const reach = view * 0.42;
    if (index > 0 && centre - top < reach) return blend(index - 1, index, smooth(0.5 + (centre - top) / reach / 2));
    if (index < sections.length - 1 && bottom - centre < reach) return blend(index, index + 1, smooth(0.5 - (bottom - centre) / reach / 2));
    return blend(index, index, 0);
  }

  /* Frame ---------------------------------------------------------------- */
  function draw(now: number) {
    const elapsed = previous ? now - previous : 16;
    const delta = Math.min(elapsed, 50);
    previous = now;
    const instant = still.matches;
    if (!instant) clock += delta / 1000;
    intro = instant ? 1 : clamp01(intro + delta / INTRO_MS);

    const ease = (rate: number) => (instant ? 1 : 1 - Math.exp(-rate * (delta / 1000)));
    const towards = (value: number, duration: number) =>
      instant ? theme.target : theme.target > value ? Math.min(1, value + delta / duration) : Math.max(0, value - delta / duration);
    theme.shape = towards(theme.shape, SHAPE_MS);
    theme.paint = towards(theme.paint, THEME_SWITCH_MS);
    theme.ripple = instant ? 1 : Math.min(1, theme.ripple + delta / 1500);

    pointer.x += (pointer.targetX - pointer.x) * ease(3.2);
    pointer.y += (pointer.targetY - pointer.y) * ease(3.2);
    const before = scroll;
    scroll += (window.scrollY - scroll) * ease(9);
    spin += ((scroll - before) / window.innerHeight) * 0.55;

    const { target, pin } = targetPose();
    current = current ? lerpPose(current, target, ease(4.2)) : target;
    // The skill orbits circle the planet itself, so there it tracks their stage
    // exactly instead of easing behind the scroll.
    let { x, y } = current;
    if (pin > 0 && anchor) {
      const box = anchor.getBoundingClientRect();
      x = lerp(x, ((box.left + box.width / 2) / window.innerWidth) * 2 - 1, pin);
      y = lerp(y, 1 - ((box.top + box.height / 2) / canvas.clientHeight) * 2, pin);
    }
    const aspect = width / height;
    const fit = Math.min(1, aspect / 1.35 + (compact.matches ? 1 : 0));
    const scale = current.scale * fit;
    const scrolled = instant ? 0 : scroll / window.innerHeight;
    const time = clock + 40;

    gl.disable(gl.BLEND);
    gl.bindVertexArray(empty);

    // Clouds move slowly: refresh the low-res nebula every other frame.
    if (theme.paint < 1 && frameCount % 2 === 0) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, nebulaTarget);
      gl.viewport(0, 0, nebulaWidth, nebulaHeight);
      gl.useProgram(nebula.program);
      gl.uniform2f(nebula.u.uRes, nebulaWidth, nebulaHeight);
      gl.uniform1f(nebula.u.uTime, time);
      gl.uniform1f(nebula.u.uScroll, scrolled);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }

    const visibility = lerp(current.space, current.lab, smooth(theme.paint));
    gl.viewport(0, 0, width, height);
    gl.useProgram(sky.program);
    gl.bindTexture(gl.TEXTURE_2D, nebulaTexture);
    gl.uniform2f(sky.u.uRes, width, height);
    gl.uniform2f(sky.u.uOrigin, theme.x, theme.y);
    gl.uniform3f(sky.u.uGlow, x, y, scale * 1.9);
    gl.uniform2f(sky.u.uTilt, current.tiltSpace, current.tiltLab);
    gl.uniform1f(sky.u.uPlanet, current.space * smooth(intro) * (1 - smooth(clamp01(theme.shape * 2.2))));
    gl.uniform1f(sky.u.uGlowAlpha, visibility * smooth(intro));
    gl.uniform1f(sky.u.uTime, time);
    gl.uniform1f(sky.u.uScroll, scrolled);
    gl.uniform1f(sky.u.uPaint, theme.paint);
    gl.uniform1f(sky.u.uDpr, dpr);
    gl.uniform1f(sky.u.uRipple, theme.ripple >= 1 ? 0 : theme.ripple);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(matter.program);
    gl.uniform2f(matter.u.uRes, width, height);
    gl.uniform2f(matter.u.uPointer, pointer.x, pointer.y);
    gl.uniform4f(matter.u.uBody, x, y, scale, visibility);
    gl.uniform2f(matter.u.uTilt, current.tiltSpace, current.tiltLab);
    gl.uniform1f(matter.u.uTime, time);
    gl.uniform1f(matter.u.uScroll, scrolled);
    gl.uniform1f(matter.u.uShape, theme.shape);
    gl.uniform1f(matter.u.uPaint, smooth(theme.paint));
    gl.uniform1f(matter.u.uDpr, dpr);
    gl.uniform1f(matter.u.uIntro, 1 - Math.pow(1 - intro, 3));
    gl.uniform1f(matter.u.uSpin, instant ? 0 : spin);
    gl.uniform1f(matter.u.uLines, 1);
    gl.bindVertexArray(lines.array);
    gl.drawArrays(gl.LINES, 0, lines.count);
    gl.uniform1f(matter.u.uLines, 0);
    gl.bindVertexArray(points.array);
    gl.drawArrays(gl.POINTS, 0, points.count);

    // Trade resolution for smoothness on slower GPUs.
    frameCount += 1;
    if (frameCount > 30 && elapsed < 200) {
      slowFrames = elapsed > 22 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      if (slowFrames > 40 && quality > 0.5) {
        quality = Math.max(0.5, quality - 0.2);
        slowFrames = 0;
        resize();
      }
    }
  }

  function loop(now: number) {
    frame = requestAnimationFrame(loop);
    draw(now);
  }

  /** Animates continuously, or paints a single still frame for reduced motion. */
  function run() {
    cancelAnimationFrame(frame);
    previous = 0;
    if (document.hidden) return;
    frame = requestAnimationFrame(still.matches ? draw : loop);
  }

  const redrawIfStill = () => {
    if (still.matches) run();
  };
  const onResize = () => {
    resize();
    redrawIfStill();
  };
  const onPointer = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || still.matches) return;
    pointer.targetX = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.targetY = 1 - (event.clientY / window.innerHeight) * 2;
  };
  const onLost = (event: Event) => {
    event.preventDefault();
    cancelAnimationFrame(frame);
    canvas.style.visibility = "hidden";
  };

  const unsubscribe = subscribeTheme((next, origin) => {
    theme.target = next === "light" ? 1 : 0;
    if (origin) {
      theme.x = origin.x / window.innerWidth;
      theme.y = 1 - origin.y / window.innerHeight;
      theme.ripple = 0;
    }
    redrawIfStill();
  });

  // Images and streamed content change section offsets after load.
  const observer = new ResizeObserver(() => {
    measure();
    redrawIfStill();
  });
  observer.observe(document.body);
  window.addEventListener("resize", onResize);
  window.addEventListener("scroll", redrawIfStill, { passive: true });
  window.addEventListener("pointermove", onPointer, { passive: true });
  document.addEventListener("visibilitychange", run);
  still.addEventListener("change", run);
  canvas.addEventListener("webglcontextlost", onLost);

  resize();
  run();

  return () => {
    cancelAnimationFrame(frame);
    unsubscribe();
    observer.disconnect();
    window.removeEventListener("resize", onResize);
    window.removeEventListener("scroll", redrawIfStill);
    window.removeEventListener("pointermove", onPointer);
    document.removeEventListener("visibilitychange", run);
    still.removeEventListener("change", run);
    canvas.removeEventListener("webglcontextlost", onLost);
    buffers.forEach((buffer) => gl.deleteBuffer(buffer));
    [empty, points.array, lines.array].forEach((array) => gl.deleteVertexArray(array));
    [sky, nebula, matter].forEach(({ program }) => gl.deleteProgram(program));
    gl.deleteTexture(nebulaTexture);
    gl.deleteFramebuffer(nebulaTarget);
  };
}
