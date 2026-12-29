"use client";

import { useEffect, useRef } from "react";
import { ReactLenis, useLenis, type LenisRef } from "lenis/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function ScrollTriggerSync() {
  useLenis(ScrollTrigger.update);
  return null;
}

/** Opens links like /#work in the right place: the browser jumps there before pinned sections have added their length. */
function StartAtHash() {
  const lenis = useLenis();
  useEffect(() => {
    // On reload and Back the browser returns to where the visitor was, which is better left alone.
    const [visit] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    const target = document.getElementById(window.location.hash.slice(1));
    if (!lenis || !target || visit?.type !== "navigate") return;
    ScrollTrigger.refresh();
    lenis.resize();
    lenis.scrollTo(target, { immediate: true });
  }, [lenis]);
  return null;
}

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<LenisRef>(null);

  // Drive Lenis from GSAP's ticker so ScrollTrigger and smooth scroll stay in lockstep.
  useEffect(() => {
    const update = (time: number) => lenisRef.current?.lenis?.raf(time * 1000);
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);
    return () => gsap.ticker.remove(update);
  }, []);

  return (
    <ReactLenis root ref={lenisRef} options={{ autoRaf: false, lerp: 0.09 }}>
      <ScrollTriggerSync />
      <StartAtHash />
      {children}
    </ReactLenis>
  );
}

export function useScrollTo() {
  const lenis = useLenis();
  return (target: string | number) => {
    // Exhibits load as they come near and can push the target away mid-scroll, so aim again after arriving.
    const aim = (retries: number) =>
      lenis?.scrollTo(target, { offset: 0, onComplete: () => retries > 0 && requestAnimationFrame(() => aim(retries - 1)) });
    if (lenis) aim(2);
    else if (typeof target === "string") document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
    else window.scrollTo({ top: target, behavior: "smooth" });
  };
}
