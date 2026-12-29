"use client";

import { useRef, useState } from "react";
import { site, talk } from "@/lib/content";
import { SpinView, type SpinInput } from "./three";
import { useScrollTo } from "./SmoothScroll";

const pill =
  "rounded-full border border-line px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] transition-colors hover:border-accent hover:text-accent";

/** Opens the visitor's email app with their message filled in, so there's no server involved. */
function TalkForm() {
  const [message, setMessage] = useState("");
  const [opened, setOpened] = useState(false);
  return (
    <form
      action={`mailto:${site.email}`}
      className="mt-10 max-w-md"
      onSubmit={(e) => {
        e.preventDefault();
        // Emails need \r\n for line breaks.
        const body = encodeURIComponent(message.trim().replace(/\r?\n/g, "\r\n"));
        window.location.assign(`mailto:${site.email}?subject=${encodeURIComponent(talk.subject)}&body=${body}`);
        setOpened(true);
      }}
    >
      <label htmlFor="message" className="font-display text-4xl uppercase leading-none">
        {talk.title}
      </label>
      <p className="mt-3 text-muted">{talk.invitation}</p>
      <div className="mt-5 rounded-3xl border border-line p-2 focus-within:border-accent">
        <textarea
          id="message"
          required
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={talk.placeholder}
          className="block min-h-24 w-full resize-none bg-transparent px-3 py-2 text-base outline-none field-sizing-content placeholder:text-muted sm:text-sm"
        />
        <div className="flex items-center justify-between gap-3 pl-3">
          <p role="status" className="min-w-0 text-xs text-muted [overflow-wrap:anywhere]">
            {opened ? `Nothing opened? Write to ${site.email}` : "Opens in your email app."}
          </p>
          <button
            type="submit"
            className="shrink-0 rounded-full bg-accent px-6 py-3 text-sm font-semibold uppercase tracking-[0.12em] text-background transition-colors hover:bg-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Send
          </button>
        </div>
      </div>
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
    <footer id="contact">
      <div className="grid items-center gap-12 px-5 py-20 md:px-10 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <h2 className="font-display text-[19vw] uppercase leading-[0.82] lg:text-[11vw]">
            Always
            <br />
            shipping<span className="text-accent">.</span>
          </h2>
          <TalkForm />
          <div className="mt-6 flex flex-wrap gap-2">
            <a className={pill} href={site.socials.github} target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a className={pill} href={site.socials.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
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
