import { CLOUD, type Spot } from "./shapes";

interface Particle extends Spot {
  vx: number;
  vy: number;
  size: number;
  stiffness: number;
  seedX: number;
  seedY: number;
  pace: number;
}

const DOT_SIZE = 4;
// A slow frame counts as this many seconds at most, so the springs stay stable.
const LONGEST_STEP = 1 / 30;
// How far particles stray from their places, in pixels: freely in the cloud, barely in shapes that have to be read.
const STRAY_IN_CLOUD = 6;
const STRAY_IN_SHAPE = 1;
// How much further they stray for each pixel they've fallen behind, and the most that can add. Ruffles the tail.
const RUFFLE = 0.15;
const MOST_RUFFLE = 14;

/** Wanders between -1 and 1 without an obvious rhythm. */
const wander = (time: number, seed: number) => (Math.sin(time + seed) + Math.sin(time * 1.7 + seed * 2.3)) / 2;

/** A dot exactly at the pointer, with restless particles on springs that trail behind and gather around it when it stops. */
export class Swarm {
  private readonly context: CanvasRenderingContext2D;
  private readonly fill: string;
  private readonly outline: string;
  // Looser springs fall further behind, which stretches the cloud into a tail.
  private readonly particles: Particle[] = CLOUD.map((_, i) => ({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    size: 0.8 + Math.random() * 1.4,
    stiffness: (1.5 / (0.03 + (i + Math.random() * 3) * 0.006)) ** 2,
    seedX: Math.random() * 100,
    seedY: Math.random() * 100,
    pace: 1 + Math.random() * 2,
  }));
  private shape = CLOUD;
  private pointer: Spot | null = null;
  private frame = 0;
  private last = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.context = canvas.getContext("2d")!;
    const style = getComputedStyle(canvas);
    this.fill = style.getPropertyValue("--accent");
    this.outline = style.getPropertyValue("--background");
    this.resize();
  }

  resize() {
    const ratio = Math.min(2, window.devicePixelRatio);
    const { canvas } = this.context;
    canvas.width = canvas.clientWidth * ratio;
    canvas.height = canvas.clientHeight * ratio;
    this.context.scale(ratio, ratio);
  }

  moveTo(x: number, y: number) {
    // Appears where the pointer is, rather than flying in from the corner.
    if (!this.pointer) for (const particle of this.particles) Object.assign(particle, { x, y, vx: 0, vy: 0 });
    this.pointer = { x, y };
    if (this.frame) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  gather(shape: Spot[]) {
    this.shape = shape;
  }

  scatter() {
    for (const particle of this.particles) {
      const angle = Math.random() * Math.PI * 2;
      // Stiffer springs need a harder push to fly as far.
      const speed = (60 + Math.random() * 80) * Math.sqrt(particle.stiffness);
      particle.vx += Math.cos(angle) * speed;
      particle.vy += Math.sin(angle) * speed;
    }
  }

  hide() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.pointer = null;
    this.clear();
  }

  private readonly tick = (now: number) => {
    const step = Math.min(LONGEST_STEP, Math.max(0, now - this.last) / 1000);
    this.last = now;
    this.particles.forEach((particle, i) => this.pull(particle, this.shape[i], now / 1000, step));
    this.clear();
    // The dark outline keeps it visible over the accent-coloured buttons.
    this.paint(this.outline, 1);
    this.paint(this.fill, 0);
    this.frame = requestAnimationFrame(this.tick);
  };

  private clear() {
    this.context.clearRect(0, 0, this.context.canvas.width, this.context.canvas.height);
  }

  private paint(colour: string, border: number) {
    this.context.fillStyle = colour;
    for (const { x, y, size } of [...this.particles, { ...this.pointer!, size: DOT_SIZE }]) {
      this.context.beginPath();
      this.context.arc(x, y, size + border, 0, Math.PI * 2);
      this.context.fill();
    }
  }

  /** Moves a particle towards its place by the pointer, give or take some straying. */
  private pull(particle: Particle, place: Spot, time: number, step: number) {
    let dx = this.pointer!.x + place.x - particle.x;
    let dy = this.pointer!.y + place.y - particle.y;
    const stray = (this.shape === CLOUD ? STRAY_IN_CLOUD : STRAY_IN_SHAPE) + Math.min(MOST_RUFFLE, Math.hypot(dx, dy) * RUFFLE);
    dx += wander(time * particle.pace, particle.seedX) * stray;
    dy += wander(time * particle.pace, particle.seedY) * stray;
    // Dividing, rather than subtracting drag, keeps the tail the same length at any frame rate.
    const drag = 1 / (1 + 1.5 * Math.sqrt(particle.stiffness) * step);
    particle.vx = (particle.vx + dx * particle.stiffness * step) * drag;
    particle.vy = (particle.vy + dy * particle.stiffness * step) * drag;
    particle.x += particle.vx * step;
    particle.y += particle.vy * step;
  }
}
