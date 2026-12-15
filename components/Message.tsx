"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { message } from "@/lib/content";

gsap.registerPlugin(ScrollTrigger);

function Statement({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*[^*]+\*)/).map((part, i) =>
        part.startsWith("*") ? (
          <span key={i} className="text-accent">
            {part.slice(1, -1)}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}

const offsets = ["mt-0", "mt-[8svh]", "mt-[3svh]", "mt-[11svh]"];

export function Message() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  // Pin the section and translate the strip sideways while the user scrolls down.
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const el = track.current!;
      // Flatten the blanket's rounded top edge as it docks against the top of the viewport.
      // Created before the pin so its positions are measured without the pin's spacing.
      gsap.to(section.current, {
        borderTopLeftRadius: 0,
        borderTopRightRadius: 0,
        ease: "none",
        scrollTrigger: { trigger: section.current, start: "top bottom", end: "top top", scrub: true },
      });
      const distance = () => Math.max(0, el.scrollWidth - window.innerWidth);
      gsap.to(el, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });
    });
    return () => mm.revert();
  }, []);

  return (
    // Opaque and stacked above the shared WebGL canvas (z-20) so it covers the hero's particles as it slides over them.
    <section
      id="about"
      ref={section}
      className="relative z-30 flex h-svh flex-col justify-center overflow-hidden rounded-t-[2rem] border-t border-line bg-background pt-20 pb-6 shadow-[0_-30px_80px_rgb(0_0_0/0.6)]"
    >
      <div className="px-5 md:px-10">
        <p className="mb-4 text-xs uppercase tracking-[0.2em] text-accent">{message.eyebrow}</p>
        <h2 className="max-w-6xl text-[clamp(1.5rem,min(4.6vw,5.5svh),4rem)] font-semibold leading-[1.05] tracking-tight">
          <Statement text={message.statement} />
        </h2>
      </div>

      <div
        ref={track}
        className="mt-[5svh] flex w-max items-start gap-6 px-5 motion-reduce:w-full motion-reduce:overflow-x-auto md:gap-10 md:px-10"
      >
        {message.cards.map((c, i) => (
          <figure key={i} className={`w-[min(70vw,30svh)] shrink-0 ${offsets[i % offsets.length]}`}>
            <div
              className={`relative aspect-[4/5] overflow-hidden rounded-2xl border border-line bg-gradient-to-br ${c.tone}`}
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.18),transparent_60%)]" />
              <span className="absolute bottom-4 left-4 font-display text-6xl text-white/15">{c.year}</span>
            </div>
            <figcaption className="mt-3 flex justify-between text-xs uppercase tracking-[0.16em] text-muted">
              <span>{c.caption}</span>
              <span>{c.year}</span>
            </figcaption>
          </figure>
        ))}
        <blockquote className="flex w-[min(80vw,28rem)] shrink-0 flex-col justify-center self-center border-l-2 border-accent pl-6">
          <p className="font-display text-[clamp(2rem,6svh,4rem)] uppercase leading-[0.95]">“{message.quote.text}”</p>
          <footer className="mt-4 text-xs uppercase tracking-[0.2em] text-muted">{message.quote.attribution}</footer>
        </blockquote>
      </div>
    </section>
  );
}
