"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { message } from "@/lib/content";

gsap.registerPlugin(ScrollTrigger);

function Statement({ text }: Readonly<{ text: string }>) {
  return (
    <>
      {text.split(/(\*[^*]+\*)/).map((part) =>
        part.startsWith("*") ? (
          <span key={part} className="text-accent">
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

// How far (as % of a card) each photo overhangs its window on every side — this is the parallax travel.
const BLEED = 15;
// The same travel as a percentage of the oversized photo layer, for xPercent/yPercent.
const SHIFT = (BLEED / (100 + 2 * BLEED)) * 100;

// Loops only while on screen; reduced-motion users get a still first frame instead.
function LoopingVideo({ src }: Readonly<{ src: string }>) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current!;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      });
      observer.observe(video);
      return () => {
        observer.disconnect();
        video.pause();
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <video
      ref={ref}
      src={src}
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden
      className="absolute inset-0 size-full object-cover"
    />
  );
}

// Photos and clips share the oversized parallax layer. Animated SVGs loop by themselves, so they render as images.
function CardMedia({ image, video }: Readonly<{ image?: string; video?: string }>) {
  const src = video ?? image;
  if (!src) return null;
  return (
    <div data-parallax className="absolute will-change-transform" style={{ inset: `-${BLEED}%` }}>
      {video && !video.endsWith(".svg") ? (
        <LoopingVideo src={video} />
      ) : (
        <Image src={src} alt="" fill sizes="(min-width: 768px) 73vh, 104vw" className="object-cover" />
      )}
    </div>
  );
}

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

      // Window parallax: each photo drifts against its card's on-screen motion (sideways while pinned,
      // vertically as the section slides in and out), so it moves slower than the page around it.
      const layers = gsap.utils.toArray<HTMLElement>("[data-parallax]", section.current);
      const windows = layers.map((layer) => ({
        frame: layer.parentElement!,
        setX: gsap.quickSetter(layer, "xPercent"),
        setY: gsap.quickSetter(layer, "yPercent"),
      }));
      const parallax = () => {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        // Measure all windows before writing any transforms to avoid layout thrashing.
        const rects = windows.map(({ frame }) => frame.getBoundingClientRect());
        windows.forEach(({ setX, setY }, i) => {
          const r = rects[i];
          // −1 once the window has fully exited past the left/top edge, 1 while it's still beyond the right/bottom.
          const dx = gsap.utils.clamp(-1, 1, (r.left + r.width / 2 - vw / 2) / ((vw + r.width) / 2));
          const dy = gsap.utils.clamp(-1, 1, (r.top + r.height / 2 - vh / 2) / ((vh + r.height) / 2));
          setX(-dx * SHIFT);
          setY(-dy * SHIFT);
        });
      };
      parallax();
      // Per-frame (not per-scroll) so it also follows the strip's scrub easing; only while the section is visible.
      let running = false;
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting === running) return;
        running = entry.isIntersecting;
        if (running) gsap.ticker.add(parallax);
        else gsap.ticker.remove(parallax);
      });
      observer.observe(section.current!);

      return () => {
        observer.disconnect();
        gsap.ticker.remove(parallax);
        gsap.set(layers, { clearProps: "transform" });
      };
    });
    return () => mm.revert();
  }, []);

  return (
    // The anchor stays in the flow: the pin moves the section down the page, which would throw off scrolling to #about.
    <div id="about">
      {/* Opaque and stacked above the shared WebGL canvas (z-20) so it covers the hero's particles as it slides over them. */}
      <section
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
          className="mt-[5svh] flex w-max items-start gap-6 px-5 motion-reduce:w-full motion-reduce:overflow-x-auto md:gap-[max(2.5rem,5vw)] md:px-10"
        >
          {message.cards.map((c, i) => (
            <figure key={c.caption} className={`w-[min(80vw,56svh)] shrink-0 ${offsets[i % offsets.length]}`}>
              <div
                className={`relative isolate aspect-[3/2] overflow-hidden rounded-2xl border border-line bg-gradient-to-br ${c.tone}`}
              >
                <CardMedia image={c.image} video={c.video} />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.18),transparent_60%)]" />
                <span className="absolute bottom-4 left-4 font-display text-6xl text-white/15">{c.marker}</span>
              </div>
              <figcaption className="mt-3 flex justify-between text-xs uppercase tracking-[0.16em] text-muted">
                <span>{c.caption}</span>
                <span>{c.marker}</span>
              </figcaption>
            </figure>
          ))}
          <p className="flex w-[min(80vw,28rem)] shrink-0 items-center self-center border-l-2 border-accent py-4 pl-6 font-display text-4xl uppercase leading-[0.95] md:text-6xl">
            {message.closing}
          </p>
        </div>
      </section>
    </div>
  );
}
