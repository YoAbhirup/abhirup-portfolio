import { isHeading } from "./locate";

interface Spot {
  x: number;
  y: number;
}

const HOLD_AT_LAST = 7000;

export const prefersStillness = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Where an element is on screen. Headings are measured by their text, as their boxes run the full width. */
export function boundsOf(element: Element): DOMRect {
  if (!isHeading(element)) return element.getBoundingClientRect();
  const range = document.createRange();
  range.selectNodeContents(element);
  return range.getBoundingClientRect();
}

/** The assistant's own cursor. It flies to elements and stays with them as the page scrolls. */
export class Pointer {
  private readonly arrow: HTMLElement;
  private readonly label: HTMLElement;
  private readonly ring: HTMLElement;
  private readonly home: HTMLElement;
  private target: Element | null = null;
  private from: Spot = { x: 0, y: 0 };
  private position: Spot | null = null;
  private startedAt = 0;
  private duration = 1;
  private land: (() => void) | null = null;
  private frame = 0;
  private fading = 0;

  /** `home` is the resting cursor in the chat window, which hides while this one is out. */
  constructor(arrow: HTMLElement, label: HTMLElement, ring: HTMLElement, home: HTMLElement) {
    this.arrow = arrow;
    this.label = label;
    this.ring = ring;
    this.home = home;
  }

  flyTo(target: Element, name: string): Promise<void> {
    window.clearTimeout(this.fading);
    this.land?.();
    const home = this.home.getBoundingClientRect();
    this.from = this.position ?? { x: home.left, y: home.top };
    this.target = target;
    const to = this.tip(boundsOf(target));
    const distance = Math.hypot(to.x - this.from.x, to.y - this.from.y);
    this.duration = prefersStillness() ? 1 : Math.min(950, 350 + distance * 0.7);
    this.startedAt = performance.now();
    this.label.textContent = name;
    this.label.style.opacity = "0";
    this.ring.style.opacity = "0";
    this.arrow.style.opacity = "1";
    this.home.style.opacity = "0";
    cancelAnimationFrame(this.frame);
    this.frame = requestAnimationFrame(this.follow);
    return new Promise((resolve) => {
      this.land = resolve;
    });
  }

  tap() {
    if (prefersStillness()) return;
    this.arrow.firstElementChild?.animate([{ scale: 1 }, { scale: 0.75 }, { scale: 1 }], 220);
  }

  /** Stays at the last thing for a while, then goes home. */
  rest() {
    window.clearTimeout(this.fading);
    this.fading = window.setTimeout(() => this.goHome(), HOLD_AT_LAST);
  }

  goHome() {
    window.clearTimeout(this.fading);
    cancelAnimationFrame(this.frame);
    this.land?.();
    this.land = null;
    this.target = null;
    this.position = null;
    for (const part of [this.arrow, this.label, this.ring]) part.style.opacity = "0";
    this.home.style.opacity = "1";
  }

  private tip({ left, top, width, height }: DOMRect): Spot {
    return { x: left + Math.min(width * 0.6, width - 6), y: top + height * 0.6 };
  }

  private follow = (now: number) => {
    if (!this.target?.isConnected) return this.goHome();
    this.frame = requestAnimationFrame(this.follow);
    const bounds = boundsOf(this.target);
    const to = this.tip(bounds);
    const t = Math.min(1, Math.max(0, (now - this.startedAt) / this.duration));
    const eased = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;

    // Curves gently to one side, like a hand moving a mouse.
    const dx = to.x - this.from.x;
    const dy = to.y - this.from.y;
    const distance = Math.hypot(dx, dy) || 1;
    const bow = Math.sin(eased * Math.PI) * Math.min(60, distance * 0.12);
    const x = this.from.x + dx * eased + (dy / distance) * bow;
    const y = this.from.y + dy * eased - (dx / distance) * bow;
    this.position = { x, y };
    this.arrow.style.transform = `translate(${x}px, ${y}px)`;
    if (t < 1) return;

    const besideX = x + 22 + this.label.offsetWidth > window.innerWidth - 8 ? x - this.label.offsetWidth - 8 : x + 22;
    this.label.style.transform = `translate(${besideX}px, ${y + 20}px)`;
    this.ring.style.transform = `translate(${bounds.left - 6}px, ${bounds.top - 6}px)`;
    this.ring.style.width = `${bounds.width + 12}px`;
    this.ring.style.height = `${bounds.height + 12}px`;
    this.label.style.opacity = "1";
    this.ring.style.opacity = "1";
    this.land?.();
    this.land = null;
  };
}
