"use client";

import { useState } from "react";
import { work } from "@/lib/content";
import { WorkView } from "./three";

export function HallOfWork() {
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <section id="work" className="grid gap-12 px-5 py-28 md:px-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
      <div className="lg:sticky lg:top-28 lg:self-start">
        <h2 className="font-display text-[22vw] uppercase leading-[0.82] lg:text-[9.5vw]">
          Hall of <span className="text-accent">Work</span>
        </h2>
        <div className="mt-8 space-y-1 text-muted md:text-lg">
          {work.intro.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <a
          href="#work"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-background transition-transform hover:-translate-y-0.5"
        >
          View all work <span aria-hidden>→</span>
        </a>
      </div>

      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
        {work.projects.map((p, i) => (
          <li key={p.title}>
            <article
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              className="group"
            >
              <div
                className={`relative aspect-square overflow-hidden rounded-2xl border bg-white/[0.02] transition-colors ${
                  hovered === i ? "border-accent" : "border-line"
                }`}
              >
                <WorkView index={i} hovered={hovered === i} className="absolute inset-0" />
              </div>
              <div className="mt-3 flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-semibold uppercase tracking-wide transition-colors group-hover:text-accent md:text-base">
                  {p.title}
                </h3>
                <span className="shrink-0 text-xs uppercase tracking-[0.16em] text-muted">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted">{p.description}</p>
              <p className="mt-3 text-[10px] uppercase leading-relaxed tracking-[0.12em] text-foreground/70">
                {p.stack.join(" · ")}
              </p>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
