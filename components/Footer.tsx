"use client";

import { useRef, useState } from "react";
import { site, tools } from "@/lib/content";
import { SpinView, type SpinInput } from "./three";
import { useScrollTo } from "./SmoothScroll";

const pill =
  "rounded-full border border-line px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] transition-colors hover:border-accent hover:text-accent";

function Marquee() {
  const row = [...tools, ...tools];
  return (
    <div className="overflow-hidden border-y border-line py-5" aria-label={`Tools: ${tools.join(", ")}`}>
      <div className="flex w-max animate-marquee gap-12" aria-hidden>
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-12 font-display text-3xl uppercase text-muted md:text-5xl">
            {t}
            <span className="text-accent">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function SignupForm() {
  const [status, setStatus] = useState<"idle" | "done">("idle");
  return (
    <form
      className="flex max-w-md overflow-hidden rounded-full border border-line focus-within:border-accent"
      onSubmit={(e) => {
        e.preventDefault();
        // TODO: wire to a newsletter provider / API route.
        setStatus("done");
      }}
    >
      <label htmlFor="email" className="sr-only">
        Email address
      </label>
      <input
        id="email"
        type="email"
        required
        placeholder={status === "done" ? "Thanks — you're on the list!" : "your@email.com"}
        disabled={status === "done"}
        className="min-w-0 flex-1 bg-transparent px-5 py-3 text-sm outline-none placeholder:text-muted"
      />
      <button
        type="submit"
        disabled={status === "done"}
        className="bg-accent px-6 text-sm font-semibold uppercase tracking-[0.12em] text-background disabled:opacity-60"
      >
        Sign up
      </button>
    </form>
  );
}

function DragSpin() {
  const input = useRef<SpinInput>({ dragging: false, offset: 0, velocity: 0 });
  const last = useRef({ startX: 0, x: 0, t: 0 });

  const release = () => {
    input.current.dragging = false;
  };

  return (
    <div
      role="img"
      aria-label="3D object — drag to spin"
      className="relative aspect-square w-full max-w-md cursor-grab touch-pan-y select-none active:cursor-grabbing"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        last.current = { startX: e.clientX, x: e.clientX, t: performance.now() };
        input.current = { dragging: true, offset: 0, velocity: 0 };
      }}
      onPointerMove={(e) => {
        if (!input.current.dragging) return;
        const now = performance.now();
        const dt = Math.max(1, now - last.current.t) / 1000;
        input.current.offset = (e.clientX - last.current.startX) * 0.012;
        input.current.velocity = ((e.clientX - last.current.x) * 0.012) / dt;
        last.current.x = e.clientX;
        last.current.t = now;
      }}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <SpinView input={input} className="absolute inset-0" />
      <span className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-[0.2em] text-muted">
        ← Drag to spin 360° →
      </span>
    </div>
  );
}

export function Footer() {
  const scrollTo = useScrollTo();
  return (
    <footer id="lab" className="pt-16">
      <Marquee />

      <div className="grid items-center gap-12 px-5 py-20 md:px-10 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <h2 className="font-display text-[19vw] uppercase leading-[0.82] lg:text-[11vw]">
            Always
            <br />
            shipping<span className="text-accent">.</span>
          </h2>
          <p className="mt-6 max-w-md text-muted">Occasional notes on builds, experiments and what I&apos;m shipping next.</p>
          <div className="mt-6">
            <SignupForm />
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            <a className={pill} href={site.socials.github} target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a className={pill} href={site.socials.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
            <a className={pill} href={`mailto:${site.email}`}>
              Email me
            </a>
          </div>
        </div>
        <div className="flex justify-center">
          <DragSpin />
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-line px-5 py-6 text-xs uppercase tracking-[0.16em] text-muted md:px-10">
        <span>© {site.name}</span>
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            scrollTo(0);
          }}
          className="transition-colors hover:text-accent"
        >
          Back to top ↑
        </a>
      </div>
    </footer>
  );
}
