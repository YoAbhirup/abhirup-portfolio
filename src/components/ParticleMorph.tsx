"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshSurfaceSampler } from "three/addons/math/MeshSurfaceSampler.js";

const N = 8000;
const R = 125;
// Rough half-extent of the largest solid shape, used to normalise view-space depth.
const DEPTH_RADIUS = R * 1.35;
// The model is scaled to fit a ball of this radius, whatever its size in the file. A ball (rather than
// the longest side) keeps it in frame as it turns toward the camera.
const MODEL_RADIUS = R * 1.1;
const ROCKET_URL = "/models/rocket.glb";
// The file poses the rocket mid-flight on a diagonal; this is where its nose points.
const ROCKET_UP: THREE.Vector3Tuple = [-0.612, 0.791, 0.011];
// On-screen lean of the rocket, in radians; positive is anticlockwise.
const ROCKET_ROLL = -Math.PI / 4;
// Sentence font size in CSS px: a share of the view's width, clamped.
const TEXT_VW = 0.019;
const TEXT_MIN_PX = 20;
const TEXT_MAX_PX = 28;
const TEXT_WEIGHT = 500;
// Widest a line may run, as a share of the view's width, before the sentence wraps.
const TEXT_MAX_WIDTH = 0.84;
// Gap between the dots that draw a glyph, in CSS px; tight enough that small type stays crisp.
const DOT_SPACING_PX = 0.85;
// Most particles a sentence may claim; the rest always drift as dust around it.
const MAX_INK = Math.floor(N * 0.6);
// How far particles swing off a straight path mid-morph, in world units.
const SCATTER = R * 0.3;
// How far a tap throws particles out, in world units, and how long they spend drifting there (seconds).
const BURST = R * 1.2;
const BURST_OUT = 1.5;
// Damping (1/s) and angular frequency (rad/s) of the spring that snaps them back: home in under half a
// second, with a slight overshoot.
const REGROUP_DAMPING = 3.5;
const REGROUP_FREQ = 5;
const ORIGIN = new THREE.Vector3();

/**
 * A morph target: N points as (x, y, z, ink) plus how they're posed. Flat shapes (text) face the camera and
 * use ink to tell glyph dots (1) from the dust around them (0); solid ones spin and keep ink at 1.
 */
type Shape = { points: Float32Array; flat: boolean; roll: number };
type View = { width: number; height: number; factor: number };

export type ParticleMorphProps = {
  /** Sentences spelled out between the opening sphere and the closing rocket. Keep the array stable (e.g. a module constant). */
  lines: readonly string[];
  /** 0 is the sphere, 1…lines.length the sentences in order, lines.length + 1 the rocket; fractions morph between neighbours. Pass a ref to drive it (e.g. from GSAP) without re-rendering. */
  progress: number | { current: number };
  /** CSS font-family the sentences are set in; may use var(). */
  font?: string;
  /** Element whose visibility gates per-frame work. Defaults to the canvas element. */
  observe?: RefObject<Element | null>;
  /** Increment to burst the particles outward and spring them back. Accepts a ref like `progress`. */
  burst?: number | { current: number };
  /** 1 is full colour, 0 is black; matches dimming the page behind with a black overlay of opacity `1 - brightness`. Accepts a ref like `progress`. */
  brightness?: number | { current: number };
};

const hash = (i: number) => {
  const s = Math.sin(i * 12.9898) * 43758.5453;
  return s - Math.floor(s);
};

/**
 * How far out a burst is `t` seconds after a tap (1 = BURST), having started from `from`: a slow, decelerating
 * spread, then a quick damped spring back that overshoots slightly inward before settling at 0.
 */
function burstAmount(t: number, from: number) {
  if (t < BURST_OUT) return from + (1 - from) * (1 - (1 - t / BURST_OUT) ** 2);
  const u = t - BURST_OUT;
  if (u > 2) return 0;
  // Damped oscillator released from rest at 1; the sine term keeps the turnaround smooth.
  const k = REGROUP_DAMPING;
  const w = REGROUP_FREQ;
  return Math.exp(-k * u) * (Math.cos(w * u) + (k / w) * Math.sin(w * u));
}

function createSphere() {
  const out = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    // Fibonacci lattice, ordered top to bottom.
    const y = 1 - (2 * (i + 0.5)) / N;
    const r = Math.sqrt(1 - y * y);
    const a = i * 2.399963;
    out.set([Math.cos(a) * r * R, y * R, Math.sin(a) * r * R, 1], i * 4);
  }
  return out;
}

function createGeometry(sphere: Float32Array) {
  const rand = new Float32Array(N);
  for (let i = 0; i < N; i++) rand[i] = hash(i);
  const g = new THREE.BufferGeometry();
  // Only sets the draw count; the shader reads the pair of shapes being morphed between from aFrom and
  // aTo, which are swapped for the next pair whenever progress crosses a whole number.
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  g.setAttribute("aFrom", new THREE.BufferAttribute(sphere.slice(), 4));
  g.setAttribute("aTo", new THREE.BufferAttribute(sphere.slice(), 4));
  g.setAttribute("aRand", new THREE.BufferAttribute(rand, 1));
  return g;
}

/** Spreads N particles over a model's surface, centred and scaled to MODEL_RADIUS. */
function sampleModel(root: THREE.Object3D, up?: THREE.Vector3Tuple) {
  const fix = new THREE.Matrix4();
  if (up) {
    const nose = new THREE.Vector3(...up).normalize();
    fix.makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(nose, new THREE.Vector3(0, 1, 0)));
  }

  // Bake every mesh into one world-space triangle soup so the sampler weighs all parts by area.
  root.updateMatrixWorld(true);
  const meshes: THREE.Mesh[] = [];
  root.traverse((o) => {
    if (o instanceof THREE.Mesh) meshes.push(o);
  });
  const vertexCount = (g: THREE.BufferGeometry) => g.index?.count ?? g.getAttribute("position").count;
  const soup = new Float32Array(meshes.reduce((n, m) => n + vertexCount(m.geometry), 0) * 3);
  const matrix = new THREE.Matrix4();
  const v = new THREE.Vector3();
  let offset = 0;
  for (const mesh of meshes) {
    const { index } = mesh.geometry;
    const position = mesh.geometry.getAttribute("position");
    matrix.multiplyMatrices(fix, mesh.matrixWorld);
    for (let i = 0; i < vertexCount(mesh.geometry); i++, offset += 3) {
      v.fromBufferAttribute(position, index ? index.getX(i) : i).applyMatrix4(matrix).toArray(soup, offset);
    }
  }

  const surface = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(soup, 3));
  const sampler = new MeshSurfaceSampler(new THREE.Mesh(surface)).build();
  const points = Array.from({ length: N }, () => {
    const p = new THREE.Vector3();
    sampler.sample(p);
    return p;
  });
  surface.dispose();

  // Tail first: text is ordered left to right, and the rocket leans so its tail is bottom-left on screen,
  // so particles fly from each end of the last sentence to the matching end of the rocket.
  points.sort((a, b) => a.y - b.y);
  const center = new THREE.Box3().setFromPoints(points).getCenter(new THREE.Vector3());
  const scale = MODEL_RADIUS / Math.max(...points.map((p) => p.distanceTo(center)));
  const out = new Float32Array(N * 4);
  points.forEach((p, i) => {
    p.sub(center).multiplyScalar(scale).toArray(out, i * 4);
    out[i * 4 + 3] = 1;
  });
  return out;
}

/** Resolves a CSS font-family (which may use var()) to the concrete family list canvas text needs. */
function resolveFontFamily(font: string) {
  const probe = document.createElement("span");
  probe.style.fontFamily = font;
  document.body.append(probe);
  const family = getComputedStyle(probe).fontFamily;
  probe.remove();
  return family;
}

/** Splits words into `k` lines, keeping the widest line as narrow as possible. */
function balanceLines(words: string[], k: number, measure: (s: string) => number) {
  const n = words.length;
  const widths = new Map<number, number>();
  const width = (i: number, j: number) => {
    const key = i * (n + 1) + j;
    if (!widths.has(key)) widths.set(key, measure(words.slice(i, j).join(" ")));
    return widths.get(key)!;
  };
  // widest[m][j]: the narrowest the widest line can be when the first j words fill m lines; cut[m][j]: where the last of those lines starts.
  const widest = Array.from({ length: k + 1 }, () => new Array<number>(n + 1).fill(Infinity));
  const cut = Array.from({ length: k + 1 }, () => new Array<number>(n + 1).fill(0));
  widest[0][0] = 0;
  for (let m = 1; m <= k; m++) {
    for (let j = m; j <= n; j++) {
      for (let i = m - 1; i < j; i++) {
        const w = Math.max(widest[m - 1][i], width(i, j));
        if (w < widest[m][j]) {
          widest[m][j] = w;
          cut[m][j] = i;
        }
      }
    }
  }
  const lines: string[] = [];
  for (let m = k, j = n; m > 0; m--) {
    const i = cut[m][j];
    lines.unshift(words.slice(i, j).join(" "));
    j = i;
  }
  return lines;
}

/** Points scattered over the view in a few soft clumps and a faint haze, kept clear of the text's box. Ordered left to right. */
function dustField(count: number, view: View, keepOut: { halfWidth: number; halfHeight: number }, seed: number) {
  const h = (k: number) => hash(seed * 7919 + k);
  // Spread out from the centre so the clumps frame the sentence rather than sit on it.
  const clumps = Array.from({ length: 6 }, (_, c) => ({
    x: (h(c * 3.1) - 0.5) * view.width * 0.85,
    y: (h(c * 5.7) - 0.5) * view.height * 0.75,
    spreadX: (0.05 + 0.07 * h(c * 9.3)) * view.width,
    spreadY: (0.04 + 0.06 * h(c * 11.9)) * view.width,
  }));
  const points: THREE.Vector3[] = [];
  for (let j = 0; j < count; j++) {
    const p = new THREE.Vector3();
    // Retry points that land on the text, so it reads against a clear patch.
    for (let attempt = 0; attempt < 8; attempt++) {
      const r = (k: number) => h(j * 13.37 + attempt * 101.9 + k * 0.617 + 50);
      if (r(1) < 0.18) {
        p.set((r(2) - 0.5) * view.width * 1.05, (r(3) - 0.5) * view.height * 0.95, 0);
      } else {
        const c = clumps[Math.floor(r(4) * clumps.length)];
        // Box–Muller, for a soft-edged Gaussian clump.
        const d = Math.sqrt(-2 * Math.log(Math.max(r(5), 1e-6)));
        const a = r(6) * Math.PI * 2;
        p.set(c.x + Math.cos(a) * d * c.spreadX, c.y + Math.sin(a) * d * c.spreadY, 0);
      }
      if (Math.abs(p.x) > keepOut.halfWidth || Math.abs(p.y) > keepOut.halfHeight) break;
    }
    p.z = (h(j * 3.91 + 17) - 0.5) * R * 1.6;
    points.push(p);
  }
  return points.sort((a, b) => a.x - b.x);
}

/**
 * Sets `text` at a fixed size (world units, like everything in `layout`) and draws it in tightly packed dots;
 * every particle the glyphs don't need becomes dust around it.
 */
function textShape(
  text: string,
  family: string,
  layout: { font: number; maxWidth: number; spacing: number; view: View },
  seed: number,
): Shape {
  // Canvas pixels per em while rasterising.
  const F = 120;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const font = `${TEXT_WEIGHT} ${F}px ${family}`;
  ctx.font = font;
  const measure = (s: string) => ctx.measureText(s).width;
  const cap = ctx.measureText("H").actualBoundingBoxAscent;
  const pitch = F * 1.3;
  const words = text.split(/\s+/).filter(Boolean);

  // The fewest lines that fit the width, balanced so they're of similar length.
  let scale = layout.font / F; // World units per canvas pixel.
  let lines = [words.join(" ")];
  for (let k = 1; k <= Math.min(words.length, 4); k++) {
    lines = balanceLines(words, k, measure);
    if (Math.max(...lines.map(measure)) * scale <= layout.maxWidth) break;
  }
  const blockWidth = Math.max(...lines.map(measure));
  // Shrink a sentence too long to fit even on four lines.
  if (blockWidth > 0) scale = Math.min(scale, layout.maxWidth / blockWidth);
  const blockHeight = cap + (lines.length - 1) * pitch;
  // Room for anything below the baseline.
  const pad = Math.ceil(F * 0.4);
  canvas.width = Math.ceil(blockWidth) + pad * 2;
  canvas.height = Math.ceil(blockHeight) + pad * 2;
  // Resizing the canvas resets its state.
  ctx.font = font;
  ctx.textAlign = "center";
  ctx.fillStyle = "#fff";
  lines.forEach((line, i) => ctx.fillText(line, canvas.width / 2, pad + cap + i * pitch));

  const { width: W, height: H } = canvas;
  const pixels = ctx.getImageData(0, 0, W, H).data;
  // Dots on a hexagonal grid read as cleaner, more even type than random scatter.
  const grid = (step: number, out?: number[]) => {
    let count = 0;
    const rowStep = step * 0.866;
    for (let row = 0, y = rowStep / 2; y < H; row++, y += rowStep) {
      for (let x = row % 2 ? step : step / 2; x < W; x += step) {
        if (pixels[(Math.floor(y) * W + Math.floor(x)) * 4 + 3] > 127) {
          count++;
          out?.push(x, y);
        }
      }
    }
    return count;
  };
  let step = layout.spacing / scale;
  // Open the grid up for a sentence that would otherwise take more than its share of particles.
  if (grid(step) > MAX_INK) {
    let lo = step;
    let hi = F;
    for (let i = 0; i < 20; i++) {
      const mid = (lo + hi) / 2;
      if (grid(mid) > MAX_INK) lo = mid;
      else hi = mid;
    }
    step = hi;
  }
  const dots: number[] = [];
  const ink = grid(step, dots);

  const cx = W / 2;
  const cy = pad + blockHeight / 2;
  const glyphs = Array.from({ length: ink }, (_, i) => {
    const x = dots[i * 2] + (hash(i + 0.37) - 0.5) * 0.3 * step;
    const y = dots[i * 2 + 1] + (hash(i + 0.71) - 0.5) * 0.3 * step;
    return new THREE.Vector3((x - cx) * scale, (cy - y) * scale, 0);
  }).sort((a, b) => a.x - b.x);
  const margin = layout.font * 1.5;
  const dust = dustField(
    N - ink,
    layout.view,
    { halfWidth: (blockWidth * scale) / 2 + margin, halfHeight: (blockHeight * scale) / 2 + margin },
    seed,
  );

  // Glyph dots are spread evenly through the index range rather than bunched at one end, so every part
  // of the previous shape feeds the text and the rest of it disperses into dust.
  const points = new Float32Array(N * 4);
  for (let i = 0, g = 0, d = 0; i < N; i++) {
    const isInk = Math.floor(((i + 1) * ink) / N) > Math.floor((i * ink) / N);
    const p = isInk ? glyphs[g++] : dust[d++];
    points.set([p.x, p.y, p.z, isInk ? 1 : 0], i * 4);
  }
  return { points, flat: true, roll: 0 };
}

const vertexShader = /* glsl */ `
  uniform float uMix;
  uniform mat3 uFromRot;
  uniform mat3 uToRot;
  uniform float uFromFlat;
  uniform float uToFlat;
  uniform float uScatter;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uDepthRadius;
  uniform vec3 uNear;
  uniform vec3 uFar;
  uniform vec3 uInk;
  // Half the view's size in world units, for fading dust out before it reaches the edges.
  uniform vec2 uHalfView;
  // How far out the tap burst currently is: 0 at rest, 1 at its peak, briefly negative as it springs back.
  uniform float uBurst;

  attribute vec4 aFrom;
  attribute vec4 aTo;
  attribute float aRand;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    // Per-particle stagger: each particle departs and arrives at a slightly different time.
    float e = smoothstep(0.4 * aRand, 0.6 + 0.4 * aRand, uMix);
    vec3 pos = mix(uFromRot * aFrom.xyz, uToRot * aTo.xyz, e);
    float flatness = mix(uFromFlat, uToFlat, e);
    // On text, 1 for the dots that draw glyphs and 0 for the dust around them.
    float ink = mix(aFrom.w, aTo.w, e);
    float dust = flatness * (1.0 - ink);
    // A second random per particle, for variety in the dust.
    float r2 = fract(aRand * 7.31);

    // Swing out mid-flight so morphs swirl rather than slide along straight lines.
    vec3 dir = normalize(vec3(fract(aRand * 113.1), fract(aRand * 241.7), fract(aRand * 317.3)) - 0.5 + 0.001);
    pos += dir * sin(3.14159265 * e) * uScatter * (0.3 + 0.7 * fract(aRand * 57.9));

    // Tap burst: away from the centre, roughened by each particle's own direction, and further for some
    // particles than others so the cloud explodes unevenly.
    vec3 away = normalize(pos / max(length(pos), 1.0) + dir * 0.9 + 0.001);
    pos += away * uBurst * ${BURST.toFixed(1)} * (0.35 + 0.65 * fract(aRand * 29.7));

    // Dust drifts slowly; glyph dots hold still so the type stays sharp.
    pos += vec3(sin(uTime * 0.31 + aRand * 40.0), cos(uTime * 0.23 + aRand * 70.0), sin(uTime * 0.17 + aRand * 90.0)) * 6.0 * dust;

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;

    // Solid shapes shade by depth: 0 = nearest edge of the cloud, 1 = farthest, relative to the object's centre.
    float centerDepth = -(modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0)).z;
    float far = clamp((-mv.z - centerDepth) / (2.0 * uDepthRadius) + 0.5, 0.0, 1.0);

    // Text is plain off-white: solid glyphs, with fine dust of varying faintness around them.
    vColor = mix(mix(uNear, uFar, far), uInk, flatness);
    vec2 edge = abs(pos.xy) / max(uHalfView, vec2(1.0));
    float fade = (1.0 - smoothstep(0.7, 1.0, edge.x)) * (1.0 - smoothstep(0.6, 1.0, edge.y));
    float dustAlpha = (0.15 + 0.55 * r2) * mix(1.0, fade, dust);
    vAlpha = mix(mix(1.0, 0.4, far), mix(dustAlpha, 1.0, ink), flatness);
    gl_PointSize = mix(mix(3.4, 1.4, far), mix(1.0 + 0.9 * r2, 1.6, ink), flatness) * uPixelRatio;
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uBrightness;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    // Round, soft-edged dots rather than GL's default squares.
    float edge = 1.0 - smoothstep(0.3, 0.5, length(gl_PointCoord - 0.5));
    if (edge <= 0.0) discard;
    gl_FragColor = vec4(vColor, vAlpha * edge);
    #include <colorspace_fragment>
    // After encoding, so it darkens in step with a black overlay on the DOM rather than on a linear curve.
    gl_FragColor.rgb *= uBrightness;
  }
`;

export function ParticleMorph({
  lines,
  progress,
  font = "sans-serif",
  observe,
  burst = 0,
  brightness = 1,
}: ParticleMorphProps) {
  const points = useRef<THREE.Points>(null);
  const material = useRef<THREE.ShaderMaterial>(null);
  // Pose of solid shapes (x, y) and of flat ones (tiltX, tiltY), all in radians.
  const motion = useRef({ autoY: 0, time: 0, x: 0.35, y: 0, tiltX: 0, tiltY: 0 });
  // The last `burst` count seen, when the current burst started (s), how far out it was at that moment,
  // and a running clock for it.
  const bursting = useRef<{ seen: number | null; start: number; from: number; now: number }>({
    seen: null,
    start: -Infinity,
    from: 0,
    now: 0,
  });
  // The progress actually on screen; trails `progress` while easing in.
  const shown = useRef(0);
  const reducedMotion = useRef(false);
  const onScreen = useRef(true);
  const catchingUp = useRef(false);
  // Null until the sentences are laid out; the rocket stays null if its model fails, leaving the sphere in its place.
  const texts = useRef<Shape[] | null>(null);
  const rocket = useRef<Shape | null>(null);
  const rocketSettled = useRef(false);
  // Bumped whenever a shape changes, so the GPU copies of the current pair are refreshed.
  const version = useRef(0);
  const uploaded = useRef({ from: -1, version: -1 });
  const gl = useThree((s) => s.gl);
  const dpr = useThree((s) => s.viewport.dpr);
  // World-space size of the view at the object's depth (and CSS px per world unit), measured from the live
  // camera each frame (the store's viewport can be left describing the default camera), and only updated
  // when it really changes.
  const viewRef = useRef<View>({ width: 0, height: 0, factor: 0 });
  const [view, setView] = useState<View>({ width: 0, height: 0, factor: 0 });

  const sphere = useMemo<Shape>(() => ({ points: createSphere(), flat: false, roll: 0 }), []);
  const geometry = useMemo(() => createGeometry(sphere.points), [sphere]);
  const uniforms = useMemo(
    () => ({
      uMix: { value: 0 },
      uFromRot: { value: new THREE.Matrix3() },
      uToRot: { value: new THREE.Matrix3() },
      uFromFlat: { value: 0 },
      uToFlat: { value: 0 },
      uScatter: { value: SCATTER },
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uDepthRadius: { value: DEPTH_RADIUS },
      uNear: { value: new THREE.Color("#FF5B3A") },
      uFar: { value: new THREE.Color("#4CC9F0") },
      uInk: { value: new THREE.Color("#F2F2F0") },
      uHalfView: { value: new THREE.Vector2(1, 1) },
      uBurst: { value: 0 },
      uBrightness: { value: 1 },
    }),
    [],
  );
  const scratch = useMemo(() => ({ euler: new THREE.Euler(), matrix: new THREE.Matrix4() }), []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useEffect(() => {
    let cancelled = false;
    new GLTFLoader()
      .loadAsync(ROCKET_URL)
      .then(({ scene }) => {
        if (cancelled) return;
        rocket.current = { points: sampleModel(scene, ROCKET_UP), flat: false, roll: ROCKET_ROLL };
        version.current++;
      })
      .catch((error) => console.error("ParticleMorph: model failed to load", error))
      .finally(() => {
        if (!cancelled) rocketSettled.current = true;
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!view.width || !view.height || !view.factor) return;
    let cancelled = false;
    // Debounced on resize so dragging the window doesn't re-rasterise every sentence each frame.
    const timer = setTimeout(
      async () => {
        const family = resolveFontFamily(font);
        // Rasterising before the web font arrives would bake in the fallback face.
        await document.fonts.load(`${TEXT_WEIGHT} 100px ${family}`).catch(() => {});
        if (cancelled) return;
        const fontPx = THREE.MathUtils.clamp(view.width * view.factor * TEXT_VW, TEXT_MIN_PX, TEXT_MAX_PX);
        const layout = {
          font: fontPx / view.factor,
          maxWidth: view.width * TEXT_MAX_WIDTH,
          spacing: DOT_SPACING_PX / view.factor,
          view,
        };
        texts.current = lines.map((line, i) => textShape(line, family, layout, i + 1));
        version.current++;
      },
      texts.current ? 150 : 0,
    );
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [lines, font, view]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => (reducedMotion.current = mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const target = observe?.current ?? gl.domElement;
    const io = new IntersectionObserver(([entry]) => (onScreen.current = entry.isIntersecting));
    io.observe(target);
    return () => io.disconnect();
  }, [gl, observe]);

  useFrame((state, dt) => {
    const p = points.current;
    const m = material.current;
    if (!onScreen.current || !p || !m) return;
    const u = m.uniforms;

    const size = state.viewport.getCurrentViewport(state.camera, ORIGIN, state.size);
    const prev = viewRef.current;
    const moved = (a: number, b: number) => Math.abs(a - b) > b * 0.01;
    if (moved(size.width, prev.width) || moved(size.height, prev.height) || moved(size.factor, prev.factor)) {
      viewRef.current = { width: size.width, height: size.height, factor: size.factor };
      setView(viewRef.current);
    }
    u.uHalfView.value.set(size.width / 2, size.height / 2);
    u.uBrightness.value = typeof brightness === "number" ? brightness : brightness.current;
    u.uPixelRatio.value = dpr;

    const reduced = reducedMotion.current;
    const r = motion.current;
    if (!reduced) {
      r.autoY += dt * 0.35;
      r.time += dt;
    }
    const { x: px, y: py } = state.pointer;
    r.x = THREE.MathUtils.damp(r.x, 0.35 + py * 0.6, 4, dt);
    r.y = THREE.MathUtils.damp(r.y, r.autoY + px * 1.2, 4, dt);
    // Text only leans toward the pointer, staying readable.
    r.tiltX = THREE.MathUtils.damp(r.tiltX, -py * 0.12, 4, dt);
    r.tiltY = THREE.MathUtils.damp(r.tiltY, px * 0.18, 4, dt);
    u.uTime.value = r.time;

    const pop = bursting.current;
    pop.now += dt;
    const taps = typeof burst === "number" ? burst : burst.current;
    if (pop.seen === null) pop.seen = taps;
    if (taps !== pop.seen) {
      pop.seen = taps;
      // A tap mid-burst carries on from wherever the particles are rather than snapping back first.
      if (!reduced) {
        pop.from = THREE.MathUtils.clamp(u.uBurst.value, 0, 1);
        pop.start = pop.now;
      }
    }
    u.uBurst.value = burstAmount(pop.now - pop.start, pop.from);

    // Hold the sphere until the sentences and model are ready, then ease into wherever `progress` has got to.
    const raw = typeof progress === "number" ? progress : progress.current;
    const ready = texts.current !== null && rocketSettled.current;
    if (!ready) catchingUp.current = !reduced;
    const target = !ready ? 0 : reduced ? Math.round(raw) : raw;
    if (catchingUp.current) {
      shown.current = THREE.MathUtils.damp(shown.current, target, 5, dt);
      if (Math.abs(shown.current - target) < 0.002) catchingUp.current = false;
    } else {
      shown.current = target;
    }

    const last = lines.length + 1;
    const at = THREE.MathUtils.clamp(shown.current, 0, last);
    const from = Math.min(Math.floor(at), last - 1);
    const shapeAt = (i: number) =>
      i === 0 ? sphere : i === last ? (rocket.current ?? sphere) : (texts.current?.[i - 1] ?? sphere);
    const a = shapeAt(from);
    const b = shapeAt(from + 1);
    if (uploaded.current.from !== from || uploaded.current.version !== version.current) {
      const fromAttr = geometry.getAttribute("aFrom") as THREE.BufferAttribute;
      const toAttr = geometry.getAttribute("aTo") as THREE.BufferAttribute;
      fromAttr.copyArray(a.points);
      toAttr.copyArray(b.points);
      fromAttr.needsUpdate = true;
      toAttr.needsUpdate = true;
      uploaded.current = { from, version: version.current };
    }
    u.uMix.value = at - from;

    // Solid shapes spin on their own (rolled) axis under the pointer's tilt; flat ones keep facing the camera.
    const orient = (shape: Shape, out: THREE.Matrix3) => {
      if (shape.flat) scratch.euler.set(r.tiltX, r.tiltY, 0, "XYZ");
      else scratch.euler.set(r.x, r.y, shape.roll, "XZY");
      out.setFromMatrix4(scratch.matrix.makeRotationFromEuler(scratch.euler));
    };
    orient(a, u.uFromRot.value);
    orient(b, u.uToRot.value);
    u.uFromFlat.value = a.flat ? 1 : 0;
    u.uToFlat.value = b.flat ? 1 : 0;
  });

  return (
    // Shapes are morphed on the GPU, so the CPU-side bounding sphere is meaningless for culling.
    <points ref={points} geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        blending={THREE.NormalBlending}
      />
    </points>
  );
}
