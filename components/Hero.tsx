"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { heroLines, site } from "@/lib/content";
import MagicRings from "@/src/components/MagicRings/MagicRings";
import { HeroView } from "./three";
import { useScrollTo } from "./SmoothScroll";

gsap.registerPlugin(ScrollTrigger);

// MagicRings linearises its colours but outputs them without re-encoding, which darkens and oversaturates
// them; gamma-encoding first cancels that out so the rings show the actual theme colours.
const ringColor = (hex: string) =>
  `rgb(${[1, 3, 5]
    .map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return Math.round(255 * (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055));
    })
    .join(" ")})`;

// --accent fading out to the particles' far colour, so the rings shade from inner to outer like the object does.
const RING_INNER = ringColor("#ff5a3c");
const RING_OUTER = ringColor("#4cc9f0");

// Morphs played while scrolling: sphere → each line → rocket.
const MORPHS = heroLines.length + 1;
// Timeline units spent morphing into each shape, then holding it so it can be read.
const MORPH = 1;
const HOLD = 1;
// Scroll distance per timeline unit, in svh.
const SCROLL_PER_UNIT = 32;
// Where the hero ends up once the next section has slid fully over it.
const COVERED_SCALE = 0.92;
const COVERED_BRIGHTNESS = 0.15;

export function Hero() {
  const scrollTo = useScrollTo();
  // Scrubbed by GSAP and read every frame by the particles, so scrolling never re-renders React.
  const progress = useRef(0);
  // Particle brightness; kept in step with the shade's opacity (brightness = 1 - opacity).
  const brightness = useRef(1);
  // Bumped on each tap of the object; the particles burst whenever it changes.
  const burst = useRef(0);
  const stage = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const spacer = useRef<HTMLDivElement>(null);

  // Holds the hero in place while the empty spacer below it scrolls by, scrubbing the particles through
  // each line to the rocket; then the next section slides up over it like a blanket, sinking and darkening
  // it as it's covered. pinSpacing: false is what lets the spacer and then the next section pass over it.
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      { motion: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" },
      (context) => {
        const { motion } = context.conditions as { motion: boolean };

        ScrollTrigger.create({
          trigger: stage.current,
          // Bottom-aligned so a hero taller than the viewport is held showing its lower edge.
          start: "bottom bottom",
          endTrigger: spacer.current,
          // Without motion the hero just scrolls away once the rocket is reached, rather than being covered.
          end: motion ? "bottom top" : "bottom bottom",
          pin: true,
          pinSpacing: false,
        });

        // With reduced motion the particles jump between whole shapes instead of morphing.
        const morph = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: spacer.current, start: "top bottom", end: "bottom bottom", scrub: true },
        });
        for (let i = 1; i <= MORPHS; i++) {
          morph.to(progress, { current: i, duration: MORPH }, (i - 1) * (MORPH + HOLD));
        }
        // Pads the end so the rocket holds too before the next section arrives.
        morph.set({}, {}, MORPHS * (MORPH + HOLD));

        if (!motion) return;
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: spacer.current, start: "bottom bottom", end: "bottom top", scrub: true },
          })
          .to(section.current, { scale: COVERED_SCALE }, 0)
          .to(shade.current, { opacity: 1 - COVERED_BRIGHTNESS }, 0)
          // The particles draw on the shared canvas above the page, so the shade can't reach them.
          .to(brightness, { current: COVERED_BRIGHTNESS }, 0);
      },
    );
    return () => mm.revert();
  }, []);

  return (
    // The anchor stays in the flow: once the pin ends GSAP offsets the pinned stage, which would throw off scrolling to #top.
    <div id="top">
      <div ref={stage} className="relative">
        <section
          ref={section}
          className="relative isolate flex min-h-svh flex-col overflow-hidden px-5 pt-24 pb-6 md:px-10"
        >
          {/* The particle text can't be read by assistive tech, so it's repeated here as real text. */}
          <h1 className="sr-only">{site.name}</h1>
          <div className="sr-only">
            {heroLines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>

          <a
            href={site.currentProject.href}
            onClick={(e) => {
              e.preventDefault();
              scrollTo(site.currentProject.href);
            }}
            className="mx-auto inline-flex items-center gap-3 rounded-full border border-line px-4 py-2 text-xs uppercase tracking-[0.16em] transition-colors hover:border-accent"
          >
            <span className="font-semibold text-accent">Next up</span>
            <span className="h-3 w-px bg-line" />
            <span>{site.currentProject.label} →</span>
          </a>

          <div className="relative flex flex-1 items-center justify-center">
            {/* Viewport-sized and centred on the particle object (not the section) so the rings circle it; the rings listen on window, so the layer needn't catch pointers. */}
            <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-svh w-screen -translate-x-1/2 -translate-y-1/2">
              <MagicRings color={RING_INNER} colorTwo={RING_OUTER} theme="dark" opacity={0.6} />
            </div>
            {/* Full-width, non-interactive render area so wide shapes aren't clipped; height sets the particle scale. */}
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-[min(96vw,60rem,92svh)] w-screen -translate-x-1/2 -translate-y-1/2">
              <HeroView
                lines={heroLines}
                progress={progress}
                burst={burst}
                brightness={brightness}
                className="absolute inset-0"
              />
            </div>
            <button
              type="button"
              aria-label="Burst the particles"
              onClick={() => burst.current++}
              className="absolute left-1/2 top-1/2 aspect-square w-[min(62vw,30rem,60svh)] -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            />
          </div>

          <div className="grid grid-cols-2 items-end gap-4 text-[10px] uppercase tracking-[0.2em] text-muted md:grid-cols-3 md:text-xs">
            <p>
              {site.role} · Since {site.since}
            </p>
            <p className="hidden text-center md:block">
              Scroll to explore <span className="inline-block animate-nudge">↓</span>
            </p>
            <p className="text-right">Tap to burst</p>
          </div>
        </section>
        {/* Outside the scaled section so it also darkens the margin the section shrinks away from. */}
        <div ref={shade} aria-hidden className="pointer-events-none absolute inset-0 bg-black opacity-0" />
      </div>
      {/* Empty run of scroll that passes behind the pinned hero while its particles play through the lines. */}
      <div ref={spacer} aria-hidden style={{ height: `${MORPHS * (MORPH + HOLD) * SCROLL_PER_UNIT}svh` }} />
    </div>
  );
}
