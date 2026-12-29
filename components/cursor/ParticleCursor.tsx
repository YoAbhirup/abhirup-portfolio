"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { shapeFor, type Spot } from "./shapes";
import { Swarm } from "./swarm";

const HAS_MOUSE = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

export function ParticleCursor() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(HAS_MOUSE, () => {
      const swarm = new Swarm(canvas.current!);
      const listeners = new AbortController();
      const { signal } = listeners;
      const page = document.documentElement;
      let mouse: Spot | null = null;
      const show = (point: Spot, element: Element | null) => {
        const shape = shapeFor(element, point);
        page.classList.toggle("particle-cursor", shape !== null);
        if (!shape) return swarm.hide();
        swarm.moveTo(point.x, point.y);
        swarm.gather(shape);
      };
      const hide = () => {
        mouse = null;
        page.classList.remove("particle-cursor");
        swarm.hide();
      };
      const move = (event: PointerEvent) => {
        // Laptops with a touchscreen have both.
        if (event.pointerType === "touch") return hide();
        mouse = { x: event.clientX, y: event.clientY };
        show(mouse, event.target instanceof Element ? event.target : null);
      };
      // Scrolling slides the page along under a still mouse.
      const scroll = () => {
        if (mouse) show(mouse, document.elementFromPoint(mouse.x, mouse.y));
      };
      window.addEventListener("pointermove", move, { signal, passive: true });
      window.addEventListener("pointerdown", () => swarm.scatter(), { signal });
      window.addEventListener("scroll", scroll, { signal, passive: true });
      window.addEventListener("pointercancel", hide, { signal });
      window.addEventListener("resize", () => swarm.resize(), { signal });
      page.addEventListener("pointerleave", hide, { signal });
      return () => {
        listeners.abort();
        hide();
      };
    });
    return () => mm.revert();
  }, []);

  return <canvas ref={canvas} aria-hidden className="pointer-events-none fixed inset-0 z-[80] size-full" />;
}
