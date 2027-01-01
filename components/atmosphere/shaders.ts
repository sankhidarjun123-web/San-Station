/**
 * Two programs draw the whole environment:
 *  - sky:    nebula (space) / pearl field, grid and density contours (lab)
 *  - matter: every star, ring particle, nucleotide, bond and orbit line
 *
 * `uShape` moves particles between worlds (staggered, slow).
 * `uPaint` switches colour and blending (fast, in step with the CSS tokens).
 */

const noise = /* glsl */ `
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}`;

export const skyVertex = /* glsl */ `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

/** Expensive fbm, rendered to a tiny target and upsampled: clouds are soft anyway. */
export const nebulaFragment = /* glsl */ `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform float uTime, uScroll;
out vec4 color;
${noise}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= 0.5; }
  return v;
}
void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = vec2(uv.x * uRes.x / uRes.y, uv.y) * 1.5;
  p.y -= uScroll * 0.14;
  float t = uTime * 0.012;
  vec2 warp = vec2(fbm(p + t), fbm(p + vec2(5.2, 1.3) - t));
  float gas = fbm(p + warp * 1.7 + vec2(t * 0.6, 0.0));
  float dust = fbm(p * 2.1 - warp * 1.2 + 8.0);
  // r: violet gas, g: blue gas, b: dust lanes, a: bright filaments
  color = vec4(
    smoothstep(0.42, 0.88, gas) * smoothstep(0.2, 0.75, warp.x),
    smoothstep(0.38, 0.85, gas) * smoothstep(0.25, 0.8, 1.0 - warp.x),
    smoothstep(0.4, 0.75, dust),
    smoothstep(0.62, 0.95, gas));
}`;

export const skyFragment = /* glsl */ `#version 300 es
precision highp float;
uniform sampler2D uNebula;
uniform vec2 uRes, uOrigin;
uniform vec3 uGlow;              // xy in ndc, z radius (half-heights)
uniform vec2 uTilt;
uniform float uTime, uScroll, uPaint, uDpr, uRipple, uGlowAlpha, uPlanet;
out vec4 color;
${noise}
float gridLine(vec2 p, float cell, float width) {
  vec2 d = abs(fract(p / cell + 0.5) - 0.5) * cell;
  return 1.0 - smoothstep(0.0, width, min(d.x, d.y));
}
void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;
  vec2 ndc = (uv * 2.0 - 1.0) * vec2(aspect, 1.0);
  float glowDist = length(ndc - uGlow.xy * vec2(aspect, 1.0)) / max(uGlow.z, 0.001);
  vec3 space = vec3(0.0), lab = vec3(1.0);

  if (uPaint < 1.0) {
    vec4 n = texture(uNebula, uv);
    space = mix(vec3(0.014, 0.017, 0.045), vec3(0.022, 0.026, 0.07), uv.y);
    space += vec3(0.20, 0.10, 0.42) * n.r * 0.62;
    space += vec3(0.05, 0.15, 0.40) * n.g * 0.60;
    space += vec3(0.34, 0.20, 0.34) * n.a * n.r * 0.5;
    space *= 1.0 - n.b * 0.42;
    space += vec3(0.17, 0.16, 0.40) * exp(-glowDist * 1.35) * uGlowAlpha * 0.85;

    // The planet's body: banded, lit from the upper left, with a thin atmosphere.
    // Particles and rings are drawn over it by the matter pass.
    float r = glowDist * 1.9;
    vec2 local = (ndc - uGlow.xy * vec2(aspect, 1.0)) / max(uGlow.z / 1.9, 0.001);
    float limb = exp(-abs(r - 1.0) * 16.0) * smoothstep(-0.5, 1.0, dot(local, vec2(-0.72, 0.64)));
    if (r < 1.02) {
      vec3 n = vec3(local, sqrt(max(0.0, 1.0 - r * r)));
      float light = max(dot(n, normalize(vec3(-0.66, 0.58, 0.48))), 0.0);
      float c = cos(uTilt.x), s = sin(uTilt.x);
      vec2 axis = vec2(local.x * c + local.y * s, -local.x * s + local.y * c);
      float lat = axis.y + 0.30 * n.z;
      float bands = noise(vec2(lat * 9.0, 2.0)) * 0.6 + noise(vec2(lat * 22.0, axis.x * 1.3 + uTime * 0.02)) * 0.4;
      vec3 body = mix(vec3(0.13, 0.12, 0.42), vec3(0.42, 0.50, 0.92), bands);
      body = mix(body, vec3(1.0, 0.82, 0.66), pow(light, 2.2) * 0.55);
      body = body * (pow(light, 1.15) * 0.95 + 0.012);
      space = mix(space, body, smoothstep(1.01, 0.985, r) * uPlanet);
    }
    space += vec3(0.50, 0.58, 1.0) * limb * 0.6 * uPlanet;
    space *= 1.0 - 0.38 * smoothstep(0.55, 1.5, length(uv - 0.5) * 1.7);
  }

  if (uPaint > 0.0) {
    vec2 px = gl_FragCoord.xy / uDpr;
    vec2 q = vec2(uv.x * aspect, uv.y);
    float drift = uTime * 0.018;
    float a = noise(q * 1.1 + vec2(drift, -uScroll * 0.1));
    float b = noise(q * 1.4 + vec2(-drift, 7.0 - uScroll * 0.16));
    lab = vec3(0.968, 0.980, 0.990);
    lab = mix(lab, vec3(0.868, 0.942, 0.985), smoothstep(0.45, 1.0, a) * 0.85);
    lab = mix(lab, vec3(0.925, 0.915, 0.988), smoothstep(0.5, 1.0, b) * 0.85);
    lab = mix(lab, vec3(1.0), exp(-glowDist * 1.1) * uGlowAlpha * 0.8);

    // Electron-density contours around slow-moving centres.
    float field = noise(q * 1.25 + vec2(drift * 1.6, 3.0 - uScroll * 0.22)) * 0.7
                + noise(q * 2.5 - vec2(drift, uScroll * 0.44)) * 0.3;
    float level = field * 13.0;
    float contour = 1.0 - smoothstep(0.0, 1.4, abs(fract(level) - 0.5) / max(fwidth(level), 1e-4));
    contour *= smoothstep(0.52, 0.72, field);

    vec2 g = px + vec2(0.0, -uScroll * 60.0);
    float fine = gridLine(g, 36.0, 0.9);
    float coarse = gridLine(g, 180.0, 1.0);
    // A scan front travels down the sheet and lifts the grid as it passes.
    float scan = fract(uTime * 0.075) * 1.7 - 0.35;
    float front = 1.0 - uv.y - scan;
    float trail = smoothstep(-0.34, 0.0, front) * step(front, 0.0);
    vec3 ink = vec3(0.07, 0.42, 0.62);
    lab = mix(lab, ink, fine * (0.030 + trail * 0.075));
    lab = mix(lab, ink, coarse * (0.050 + trail * 0.10));
    lab = mix(lab, ink, contour * 0.13);
    lab = mix(lab, vec3(0.45, 0.80, 0.94), exp(-abs(front) * 420.0) * 0.16);
  }

  // The new world spreads outward from the switch that was pressed.
  vec2 fromOrigin = (uv - uOrigin) * vec2(aspect, 1.0);
  float reach = length(fromOrigin) / length(vec2(aspect, 1.0));
  float paint = smoothstep(0.0, 1.0, clamp(uPaint * 1.5 - reach * 0.5, 0.0, 1.0));
  vec3 c = mix(space, lab, paint);

  float ring = exp(-pow((reach - uRipple * 1.25) * 22.0, 2.0)) * (1.0 - uRipple) * step(0.001, uRipple);
  c += mix(vec3(0.42, 0.40, 0.85), vec3(-0.16, -0.06, 0.0), paint) * ring * 0.26;

  c += (hash(gl_FragCoord.xy + fract(uTime)) - 0.5) / 255.0;
  color = vec4(c, 1.0);
}`;

export const matterVertex = /* glsl */ `#version 300 es
precision highp float;
layout(location = 0) in vec3 aSpace;   // body: radius, angle, height | free: xy, depth | cluster: local xyz
layout(location = 1) in vec3 aLab;
layout(location = 2) in vec4 aMeta;    // kind, seed, size, tone
layout(location = 3) in vec3 aCenter;  // cluster centre xy, depth

uniform vec2 uRes, uPointer;
uniform vec4 uBody;                    // ndc x, ndc y, scale (half-heights), alpha
uniform vec2 uTilt;                    // z-rotation in space, in lab
uniform float uTime, uScroll, uShape, uPaint, uDpr, uIntro, uLines, uSpin;

out vec3 vColor;
out float vAlpha, vSize, vFlare;

mat2 rot(float a) { float s = sin(a), c = cos(a); return mat2(c, s, -s, c); }
vec3 cyl(vec3 p) { return vec3(p.x * cos(p.y), p.z, p.x * sin(p.y)); }

void main() {
  float kind = aMeta.x, seed = aMeta.y, size = aMeta.z, tone = aMeta.w;
  float aspect = uRes.x / uRes.y;
  float go = smoothstep(seed * 0.42, seed * 0.42 + 0.58, uShape);
  float arc = sin(go * 3.14159);
  vec3 wild = normalize(vec3(sin(seed * 91.7), cos(seed * 57.3), sin(seed * 33.1 + 1.0)) + 1e-3);
  vec3 cSpace, cLab;
  float aS = 1.0, aL = 1.0;
  vFlare = 0.0;

  if (kind < 1.5) {
    // --- The body: a ringed planet that re-forms into a double helix ---
    vec3 s = aSpace;
    float orbit = kind < 0.5 ? 0.06 : 0.34 / pow(s.x, 1.5);
    s.y += uTime * orbit + uSpin;
    vec3 ps = cyl(s);
    vec3 n = ps;
    ps.yz = rot(0.36 + uPointer.y * 0.12) * ps.yz;
    n = ps;
    ps.xy = rot(uTilt.x) * ps.xy;

    vec3 l = aLab;
    float along = l.z;
    l.y += along * 3.35 + uTime * 0.32 + uSpin * 1.6;
    vec3 pl = cyl(l);
    float front = pl.z / 0.62 * 0.5 + 0.5;
    pl.xy = rot(uTilt.y) * pl.xy;
    pl.xz = rot(uPointer.x * 0.25) * pl.xz;

    vec3 p = mix(ps, pl * 1.3, go);
    p += wild * arc * (0.55 + seed * 0.9);
    p.xz = rot(arc * 1.4) * p.xz;
    float intro = smoothstep(seed * 0.5, seed * 0.5 + 0.5, uIntro);
    p += wild * (1.0 - intro) * (2.0 + seed * 3.0);

    float w = 1.0 - p.z * 0.16;
    vec2 pos = uBody.xy + uPointer * vec2(0.018, 0.018) + p.xy * uBody.z / w * vec2(1.0 / aspect, 1.0);
    gl_Position = vec4(pos, 0.0, 1.0);

    if (kind < 0.5) {
      float lit = max(dot(n, normalize(vec3(-0.62, 0.55, 0.56))), 0.0);
      float band = 0.5 + 0.5 * sin(aSpace.z * 15.0 + sin(aSpace.y * 3.0) * 0.6);
      cSpace = mix(vec3(0.30, 0.32, 0.86), vec3(0.72, 0.80, 1.0), band);
      cSpace = mix(cSpace, vec3(1.0, 0.86, 0.70), pow(lit, 3.0) * 0.75);
      float rim = pow(1.0 - abs(n.z), 3.0) * smoothstep(-0.3, 0.4, n.y - n.x);
      aS = (0.02 + pow(lit, 1.4) * 0.42 + rim * 0.3) * smoothstep(-0.12, 0.1, n.z);
    } else {
      float behind = step(n.z, 0.0) * (1.0 - smoothstep(0.94, 1.02, length(n.xy)));
      float warm = smoothstep(2.35, 1.3, aSpace.x);
      cSpace = mix(vec3(0.50, 0.46, 0.94), vec3(1.0, 0.78, 0.54), warm);
      aS = (0.55 + 0.45 * tone) * (1.0 - behind);
    }

    cLab = tone < 0.5 ? vec3(0.03, 0.46, 0.70) : vec3(0.42, 0.36, 0.83);
    if (abs(aLab.x) < 0.5) cLab = mix(cLab, vec3(0.20, 0.70, 0.84), 0.45);
    aL = mix(0.30, 1.0, front);
    size *= mix(1.0, mix(0.95, 1.85, front), uPaint);
    aS *= uBody.w; aL *= uBody.w;
    aS *= intro; aL *= intro;
    size *= uBody.z / 0.42 / w;

    if (uLines > 0.5) {
      // tone 2: ring orbit (space only). Otherwise: backbone or rung (lab only).
      if (tone > 1.5) { aS *= 0.38; aL = 0.0; } else { aS = 0.0; aL *= 0.8; }
      float still = tone > 1.5 ? 1.0 - smoothstep(0.0, 0.25, uShape) : smoothstep(0.8, 1.0, uShape);
      aS *= still; aL *= still;
    }
  } else if (kind < 2.5) {
    // --- Free matter: stars, or particles suspended in solution ---
    float depth = aSpace.z;
    vec2 p = aSpace.xy;
    p.y = fract(p.y + uScroll * mix(0.03, 0.20, depth));
    vec2 flow = vec2(sin(uTime * 0.21 + seed * 40.0 + p.y * 5.0), cos(uTime * 0.17 + seed * 63.0)) * 0.022;
    p += mix(vec2(0.0, 0.0), flow, go);
    p.x = fract(p.x + uTime * 0.0012 * depth);
    vec2 pos = (p * 2.0 - 1.0) * 1.06 + uPointer * depth * 0.035;
    // Matter parts around the cursor.
    vec2 away = (pos - uPointer * vec2(1.0, 1.0)) * vec2(aspect, 1.0);
    float near = exp(-dot(away, away) * 26.0);
    pos += normalize(away + 1e-4) * near * 0.035 * vec2(1.0 / aspect, 1.0);
    gl_Position = vec4(pos, 0.0, 1.0);

    float twinkle = 0.68 + 0.32 * sin(uTime * (0.6 + seed * 1.9) + seed * 90.0);
    cSpace = tone < 0.12 ? vec3(1.0, 0.80, 0.60) : mix(vec3(0.70, 0.76, 1.0), vec3(1.0), tone);
    aS = (0.25 + 0.75 * tone * tone) * twinkle * smoothstep(0.0, 0.6, uIntro);
    cLab = seed < 0.55 ? vec3(0.06, 0.52, 0.74) : vec3(0.44, 0.38, 0.84);
    aL = step(seed, 0.34) * (0.16 + 0.34 * depth) * uIntro;
    vFlare = step(5.5, size) * (1.0 - uPaint);
  } else {
    // --- Constellations that fold into molecules along the same edges ---
    vec3 c = aCenter;
    float cy = fract(c.y + uScroll * mix(0.10, 0.26, c.z)) * 1.5 - 0.25;
    vec2 centre = vec2(c.x, cy) * 2.0 - 1.0;
    vec3 ps = aSpace, pl = aLab;
    float turn = uTime * 0.16 + c.x * 9.0;
    ps.xy = rot(sin(uTime * 0.05 + c.x * 6.0) * 0.07) * ps.xy;
    pl.xz = rot(turn) * pl.xz;
    pl.xy = rot(c.y * 6.0 + uTime * 0.03) * pl.xy;
    vec3 p = mix(ps, pl, go);
    p.xy = rot(arc * 0.9) * p.xy;
    vec2 pos = centre + p.xy * vec2(1.0 / aspect, 1.0) / (1.0 - p.z * 0.8) + uPointer * c.z * 0.05;
    gl_Position = vec4(pos, 0.0, 1.0);
    cSpace = vec3(0.76, 0.82, 1.0);
    aS = (uLines > 0.5 ? 0.20 : 0.9) * smoothstep(0.3, 1.0, uIntro);
    cLab = tone < 0.5 ? vec3(0.05, 0.47, 0.70) : vec3(0.43, 0.37, 0.82);
    aL = (uLines > 0.5 ? 0.20 : 0.34) * mix(0.45, 1.0, smoothstep(0.45, 0.85, abs(centre.x))) * smoothstep(0.3, 1.0, uIntro);
    size *= mix(1.0, 1.7, uPaint);
  }

  vColor = mix(cSpace, cLab, uPaint);
  vAlpha = mix(aS, aL, uPaint);
  vSize = size * uDpr * clamp(uRes.y / uDpr / 900.0, 0.75, 1.3);
  gl_PointSize = clamp(vSize * mix(2.1, 1.35, uPaint), 1.0, 64.0);
  // Lines must keep both endpoints, so only points are culled.
  if (vAlpha < 0.004 && uLines < 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;

export const matterFragment = /* glsl */ `#version 300 es
precision highp float;
uniform float uPaint, uLines;
in vec3 vColor;
in float vAlpha, vSize, vFlare;
out vec4 color;
void main() {
  float a = vAlpha;
  vec3 c = vColor;
  if (uLines < 0.5) {
    vec2 q = gl_PointCoord * 2.0 - 1.0;
    float d = length(q);
    float glow = smoothstep(0.52, 0.0, d) + exp(-d * d * 5.0) * 0.28 * smoothstep(1.0, 0.6, d);
    glow += vFlare * exp(-abs(q.x) * 26.0) * smoothstep(1.0, 0.0, abs(q.y)) * 0.7;
    glow += vFlare * exp(-abs(q.y) * 26.0) * smoothstep(1.0, 0.0, abs(q.x)) * 0.7;
    float edge = 3.0 / max(vSize, 3.0);
    float disc = smoothstep(1.0, 1.0 - edge, d);
    // Larger atoms are drawn as lit spheres with a crisp outline.
    float atom = smoothstep(7.0, 11.0, vSize) * uPaint;
    float shade = smoothstep(1.1, 0.0, length(q - vec2(-0.32, -0.36)));
    c = mix(c, mix(c, vec3(1.0), shade * 0.85), atom);
    a *= mix(glow, disc, uPaint);
  }
  // Additive light in space, ordinary ink on paper in the lab.
  color = vec4(c * a, a * uPaint);
}`;
