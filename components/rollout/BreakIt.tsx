"use client";

import { useEffect, useRef, useState } from "react";
import { work } from "@/lib/content";
import { ExhibitHeader } from "../ExhibitHeader";
import { createLooks, drawRollout } from "./draw";
import { canShip, FIRST_PHASE, Rollout, SERVERS, type Bug, type Phase } from "./simulation";

const count = (n: number) => n.toLocaleString("en");

const UPDATES: { bug: Bug | null; name: string; detail: string }[] = [
  { bug: null, name: "Ship a good update", detail: "Nothing wrong with it" },
  { bug: "obvious", name: "Ship an obvious bug", detail: "Crashes every order" },
  { bug: "sneaky", name: "Ship a sneaky bug", detail: "Crashes only five-item orders" },
];

function describe({ name, version, previous, bug, checked, updated, failed, total }: Phase) {
  switch (name) {
    case "ready":
      return `${SERVERS} healthy servers. Can you make a customer see an error?`;
    case "first":
      return checked
        ? `Trying v${version} on one server. No customers reach it until it passes two health checks.`
        : `Putting v${version} on one server. Nobody is checking it.`;
    case "failed":
      return "Three failed health checks. The rollout stops here.";
    case "restoring":
      return `Putting v${previous} back on that server.`;
    case "caught":
      return `Nice try. v${version} never reached a customer. ${count(failed)} of ${count(total)} requests failed.`;
    case "rolling":
      return `v${version} is on ${updated} of ${SERVERS} servers, two at a time.`;
    case "shipped":
      return `v${version} is live everywhere. ${count(total)} requests came in during the update and ${count(failed)} failed.`;
    case "broken":
      if (bug === "obvious") return "You broke it. Every order crashes, and with health checks off, nothing stopped it.";
      return checked
        ? "You broke it. The health check only orders one item, so it never saw that five-item orders crash."
        : "You broke it. Five-item orders crash, and with health checks off, nobody looked.";
    case "undoing":
      return `Rolling back to v${version}: ${updated} of ${SERVERS} servers done.`;
    case "undone":
      return `Back on v${version}. ${count(failed)} requests failed before the rollback finished.`;
  }
}

export function BreakIt() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const failedText = useRef<HTMLSpanElement>(null);
  const totalText = useRef<HTMLSpanElement>(null);
  const rollout = useRef<Rollout>(null);
  const running = useRef(true);
  const [phase, setPhase] = useState<Phase>(FIRST_PHASE);
  const [checked, setChecked] = useState(true);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const element = canvas.current!;
    const c = element.getContext("2d")!;
    const font = getComputedStyle(element).fontFamily;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const looks = createLooks();
    let previous = FIRST_PHASE.previous;
    const simulation = new Rollout((next) => {
      // Once a good version is everywhere, it's the normal colour.
      if (next.name === "shipped") previous = next.version;
      setPhase(next);
    });
    rollout.current = simulation;

    let frame = 0;
    let last = 0;
    const paint = (now: number) => {
      frame = requestAnimationFrame(paint);
      const elapsed = last ? Math.min(50, now - last) : 0;
      last = now;
      if (running.current) simulation.advance(elapsed);
      const ratio = Math.min(2, window.devicePixelRatio);
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      drawRollout(c, element.clientWidth, element.clientHeight, simulation, looks, previous, elapsed / 1000, calm.matches, font);
      failedText.current!.textContent = count(simulation.failed);
      totalText.current!.textContent = count(simulation.total);
    };
    const resize = new ResizeObserver(() => {
      const ratio = Math.min(2, window.devicePixelRatio);
      element.width = Math.round(element.clientWidth * ratio);
      element.height = Math.round(element.clientHeight * ratio);
    });
    resize.observe(element);
    // Nothing runs while it's off screen.
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry.isIntersecting) frame = requestAnimationFrame(paint);
    });
    visibility.observe(element);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      visibility.disconnect();
    };
  }, []);

  const pause = (value: boolean) => {
    running.current = !value;
    setPaused(value);
  };
  const ready = canShip(phase);
  const broken = phase.name === "broken";
  const { invitation, title, description, stack } = work.rollout;

  // Buttons use aria-disabled rather than disabled, so keyboard focus stays put while a release runs.
  return (
    <article aria-labelledby="rollout-title" className="mt-28 md:mt-40">
      <ExhibitHeader id="rollout-title" number="02" {...{ invitation, title, description, stack }} />

      <div className="mx-auto mt-8 max-w-6xl overflow-hidden rounded-2xl border border-line bg-[#0e1016]">
        <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3 border-b border-line p-4 md:p-6">
          <p aria-live="polite" className="min-h-[4.5rem] max-w-xl flex-1 basis-64 text-base font-semibold leading-snug md:min-h-[3.5rem] md:text-xl">
            {describe(phase)}
          </p>
          <p data-failed-count className="text-sm text-muted md:text-right">
            <span ref={failedText} className="mr-2 text-2xl font-semibold tabular-nums text-foreground md:mr-0 md:block md:text-4xl">
              0
            </span>
            failed of <span ref={totalText} className="tabular-nums">0</span> requests
          </p>
        </div>

        <canvas
          ref={canvas}
          role="img"
          aria-label={`Requests flowing through a load balancer to ${SERVERS} servers`}
          className="block h-[clamp(15rem,34svh,25rem)] w-full md:h-[clamp(17rem,42svh,25rem)]"
        />

        <div className="border-t border-line p-4 md:p-6">
          <div className="grid gap-2 sm:grid-cols-3">
            {UPDATES.map(({ bug, name, detail }) => (
              <button
                key={name}
                type="button"
                aria-disabled={!ready}
                onClick={() => {
                  if (!ready) return;
                  pause(false);
                  rollout.current?.ship(bug, checked);
                }}
                className="rounded-xl border border-line px-4 py-2.5 text-left md:py-3 transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent aria-disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:hover:border-line"
              >
                <span className="block font-semibold">{name}</span>
                <span className="mt-0.5 block text-sm text-muted">{detail}</span>
              </button>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
            <button
              type="button"
              role="switch"
              aria-checked={checked}
              aria-disabled={!ready}
              onClick={() => ready && setChecked(!checked)}
              className="group inline-flex min-h-10 items-center gap-3 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent aria-disabled:cursor-not-allowed aria-disabled:opacity-40"
            >
              <span className="flex h-6 w-11 items-center rounded-full border border-line p-0.5 transition-colors group-aria-checked:bg-accent">
                <span className="size-4.5 rounded-full bg-foreground transition-transform group-aria-checked:translate-x-5" />
              </span>
              Health checks {checked ? "on" : "off"}
            </button>
            <button
              type="button"
              aria-disabled={!broken}
              onClick={() => {
                if (!broken) return;
                pause(false);
                rollout.current?.rollBack();
              }}
              className="min-h-10 rounded-full bg-accent px-5 font-semibold text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent aria-disabled:cursor-not-allowed aria-disabled:bg-transparent aria-disabled:text-muted aria-disabled:ring-1 aria-disabled:ring-line"
            >
              Roll back
            </button>
            <button
              type="button"
              onClick={() => pause(!paused)}
              className="min-h-10 rounded-full border border-line px-5 hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              {paused ? "Resume" : "Pause"}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
