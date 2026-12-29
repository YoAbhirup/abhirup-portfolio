import type Lenis from "lenis";
import { nameOf } from "./locate";
import { boundsOf, prefersStillness, type Pointer } from "./pointer";

// Supercursor's own list (browser.py): clicking something labelled like this acts for the user, so it asks first.
const ACTS =
  /\b(send|reply|reply all|forward|delete|trash|discard|remove|erase|pay|payment|purchase|buy|book|reserve|place order|order now|checkout|check out|confirm|submit|transfer|subscribe|unsubscribe|sign up|register|donate|publish|post|share|report spam|mark as spam|block|complete booking|cancel \w+)\b/i;

const NAV_HEIGHT = 90;
const GAP = 16;

export interface Message {
  id: number;
  kind: "sent" | "received" | "note" | "question";
  text: string;
  /** For questions: undefined until the visitor answers. */
  allowed?: boolean;
}

export interface View {
  messages: Message[];
  running: boolean;
  docked: boolean;
}

export const FIRST_VIEW: View = {
  messages: [
    {
      id: 0,
      kind: "received",
      text: "Hi. I have my own cursor, so yours stays put. Pick something below, or type what you want to find.",
    },
  ],
  running: false,
  docked: false,
};

export const isUsable = (element: Element) =>
  !element.matches(":disabled") && element.getAttribute("aria-disabled") !== "true";

function leavesPage(element: Element): "email" | "tab" | null {
  if (element instanceof HTMLButtonElement) {
    return element.type === "submit" && element.form?.action.startsWith("mailto:") ? "email" : null;
  }
  return element instanceof HTMLAnchorElement && element.origin !== window.location.origin ? "tab" : null;
}

function isPinnedToScreen(element: Element) {
  for (let e: Element | null = element; e; e = e.parentElement) {
    if (getComputedStyle(e).position === "fixed") return true;
  }
  return false;
}

/** Carries out one request at a time on the real page: scrolls, points, asks and clicks. */
export class Driver {
  private view = FIRST_VIEW;
  private nextId = 1;
  private run: AbortController | null = null;
  private answerQuestion: ((allowed: boolean) => void) | null = null;
  private readonly pointer: Pointer;
  private readonly panel: HTMLElement;
  private readonly getLenis: () => Lenis | undefined;
  private readonly onChange: (view: View) => void;

  constructor(
    pointer: Pointer,
    panel: HTMLElement,
    getLenis: () => Lenis | undefined,
    onChange: (view: View) => void,
  ) {
    this.pointer = pointer;
    this.panel = panel;
    this.getLenis = getLenis;
    this.onChange = onChange;
  }

  get running() {
    return this.run !== null;
  }

  /** Whether it's waiting for the visitor to allow something. */
  get asking() {
    return this.answerQuestion !== null;
  }

  async start(request: string, task: (driver: Driver) => Promise<void>) {
    if (this.run) return;
    const run = new AbortController();
    this.run = run;
    this.add("sent", request);
    this.update({ running: true });
    try {
      await task(this);
      this.pointer.rest();
    } catch (error) {
      if (!run.signal.aborted) throw error;
      this.pointer.goHome();
    } finally {
      this.run = null;
      this.update({ running: false });
    }
  }

  stop(note = "Stopped") {
    if (!this.run) return;
    this.answer(false);
    this.run.abort();
    // Lenis would otherwise carry on to where it was heading.
    this.getLenis()?.scrollTo(window.scrollY, { immediate: true, force: true });
    this.add("note", note);
  }

  answer(allowed: boolean) {
    this.answerQuestion?.(allowed);
  }

  undock() {
    this.pointer.goHome();
    this.update({ docked: false });
  }

  dispose() {
    this.run?.abort();
    this.pointer.goHome();
  }

  /* ------------------------------- What tasks use ------------------------------ */

  async say(text: string) {
    await this.wait(350);
    this.add("received", text);
  }

  wait(milliseconds: number) {
    return this.unlessStopped(new Promise<void>((resolve) => window.setTimeout(resolve, milliseconds)));
  }

  /** Long enough to read something and look at what it's about. */
  read(text: string) {
    return this.wait(1200 + text.length * 35);
  }

  /** Waits for something to turn up. Null if it doesn't. */
  async until<T>(check: () => T | null | false, seconds: number): Promise<T | null> {
    for (const deadline = performance.now() + seconds * 1000; ; ) {
      const result = check();
      if (result) return result;
      if (performance.now() > deadline) return null;
      await this.wait(100);
    }
  }

  /** Flies to something. `atTop` scrolls it to the top of the screen, to show what comes after it too. */
  async point(element: Element, name = nameOf(element), atTop = false) {
    await this.bringIntoView(element, atTop);
    await this.unlessStopped(this.pointer.flyTo(element, name));
  }

  /** Clicks something, asking first when it would act for the visitor or leave the page. False if it wasn't allowed. */
  async click(element: HTMLElement): Promise<boolean> {
    const name = nameOf(element);
    await this.point(element, name);
    const leaves = leavesPage(element);
    if (leaves || ACTS.test(name)) {
      const effect = leaves === "email" ? " It opens your email app." : leaves === "tab" ? " It opens a new tab." : "";
      if (!(await this.ask(`Click “${name}”?${effect}`))) return false;
    } else {
      await this.wait(350);
    }
    this.pointer.tap();
    if (element.matches("input, textarea, select")) element.focus({ preventScroll: true });
    else element.click();
    this.add("note", `Clicked “${name}”`);
    return true;
  }

  private async ask(question: string): Promise<boolean> {
    const id = this.add("question", `🛑 ${question}`);
    const allowed = await new Promise<boolean>((resolve) => {
      this.answerQuestion = resolve;
    });
    this.answerQuestion = null;
    this.update({ messages: this.view.messages.map((m) => (m.id === id ? { ...m, allowed } : m)) });
    this.run?.signal.throwIfAborted();
    return allowed;
  }

  /** Scrolls until the element is clear of the header and the chat window. */
  private async bringIntoView(element: Element, atTop: boolean) {
    this.update({ docked: true });
    await this.wait(50);
    if (isPinnedToScreen(element)) return;
    // Exhibits load as they come near and can push things down, so check again after arriving.
    for (let attempt = 0; attempt < 4; attempt++) {
      const { left, right, top, bottom, height } = boundsOf(element);
      const panel = this.panel.getBoundingClientRect();
      const behindPanel = right > panel.left - GAP && left < panel.right + GAP;
      const floor = (behindPanel ? panel.top : window.innerHeight) - GAP;
      const centred = !atTop && height <= floor - NAV_HEIGHT;
      if (centred ? top >= NAV_HEIGHT && bottom <= floor : Math.abs(top - NAV_HEIGHT) < 4) return;

      const move = centred ? (top + bottom) / 2 - (NAV_HEIGHT + floor) / 2 : top - NAV_HEIGHT;
      const furthest = document.documentElement.scrollHeight - window.innerHeight;
      const y = Math.min(furthest, Math.max(0, window.scrollY + move));
      if (Math.abs(y - window.scrollY) < 2) return;
      await this.scrollTo(y);
      await this.wait(120);
    }
  }

  private scrollTo(y: number) {
    const lenis = this.getLenis();
    if (!lenis || prefersStillness()) {
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
      else window.scrollTo(0, y);
      return Promise.resolve();
    }
    const duration = Math.min(1.8, 0.6 + Math.abs(y - window.scrollY) / 3000);
    const arrived = new Promise<void>((resolve) => {
      lenis.scrollTo(y, {
        duration,
        easing: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2),
        onComplete: () => resolve(),
      });
    });
    return Promise.race([this.unlessStopped(arrived), this.wait(duration * 1000 + 1500)]);
  }

  private unlessStopped<T>(work: Promise<T>): Promise<T> {
    const signal = this.run?.signal;
    if (!signal) return work;
    return new Promise((resolve, reject) => {
      const stopped = () => reject(signal.reason);
      if (signal.aborted) return stopped();
      signal.addEventListener("abort", stopped, { once: true });
      work.then(resolve, reject).finally(() => signal.removeEventListener("abort", stopped));
    });
  }

  private add(kind: Message["kind"], text: string) {
    const id = this.nextId++;
    this.update({ messages: [...this.view.messages, { id, kind, text }] });
    return id;
  }

  private update(change: Partial<View>) {
    this.view = { ...this.view, ...change };
    this.onChange(this.view);
  }
}
