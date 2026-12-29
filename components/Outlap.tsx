"use client";

import { useEffect, useRef, useState } from "react";
import { work } from "@/lib/content";
import { ExhibitHeader } from "./ExhibitHeader";

const SCRIPT = "/outlap/outlap.js";

export function Outlap() {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  // The script defines <outlap-game>. It's only fetched once the visitor gets close.
  useEffect(() => {
    const element = host.current!;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        if (!customElements.get("outlap-game")) {
          const script = document.createElement("script");
          script.type = "module";
          script.src = SCRIPT;
          script.onerror = () => setFailed(true);
          document.head.append(script);
        }
        element.replaceChildren(document.createElement("outlap-game"));
      },
      { rootMargin: "800px" },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      element.replaceChildren();
    };
  }, []);

  return (
    <article aria-labelledby="outlap-title" className="mt-20 md:mt-28">
      <ExhibitHeader id="outlap-title" number="01" {...work.outlap} />
      {failed ? (
        <p className="mt-8 rounded-2xl border border-line p-6 text-muted">The game didn&apos;t load. Refresh the page to try again.</p>
      ) : (
        // The minimum height holds the game's place, so the page doesn't jump when it arrives. On wider screens an
        // invisible ::before does that instead, as tall as the track (58% of the width) and its controls.
        // The maximum width keeps the track and its controls on screen together.
        <div
          ref={host}
          className="mx-auto mt-8 min-h-[calc(125vw+14rem)] max-w-[max(36rem,calc((100svh-15rem)*1.714))] [--outlap-accent:var(--accent)] [--outlap-display-weight:400] [--outlap-display:var(--font-anton)] sm:grid sm:min-h-0 sm:grid-cols-1 sm:before:pb-[calc(58%+7rem)] sm:before:content-[''] sm:before:[grid-area:1/1] sm:*:[grid-area:1/1]"
        />
      )}
    </article>
  );
}
