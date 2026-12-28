"use client";

import { useEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import { work } from "@/lib/content";
import { ExhibitHeader } from "../ExhibitHeader";
import { Driver, FIRST_VIEW, type Message } from "./driver";
import { Pointer, prefersStillness } from "./pointer";
import { SUGGESTIONS, understand } from "./tasks";

const SCROLL_KEYS = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"]);
const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const pill = `min-h-10 rounded-full border border-line px-4 text-sm transition-colors hover:border-accent ${focusRing}`;

// The same arrow Supercursor draws.
function Arrow() {
  return (
    <svg viewBox="-1 -1 18 27" className="block h-6 w-4 origin-top-left overflow-visible" aria-hidden>
      <path
        d="M0 0V21L5.2 16.2L8.9 24.6L12.5 23.1L8.9 14.9H15.3Z"
        className="fill-accent stroke-white"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Bubble({ message, onAnswer }: Readonly<{ message: Message; onAnswer: (allowed: boolean) => void }>) {
  const { kind, text, allowed } = message;
  if (kind === "note") return <p className="py-1 text-center text-xs text-muted">{text}</p>;
  if (kind === "question") {
    return (
      <div className="rounded-2xl border border-accent/60 bg-accent/10 p-3 text-sm">
        <p>{text}</p>
        {allowed === undefined ? (
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => onAnswer(true)} className={`${pill} bg-white/10 font-semibold`}>
              Allow
            </button>
            <button type="button" onClick={() => onAnswer(false)} className={`${pill} bg-white/10 font-semibold`}>
              Don&apos;t allow
            </button>
          </div>
        ) : (
          <p className="mt-1 text-muted">{allowed ? "✅ Allowed" : "🚫 Not allowed"}</p>
        )}
      </div>
    );
  }
  return (
    <p
      className={`w-fit max-w-[85%] rounded-2xl px-3.5 py-2 text-sm leading-snug ${
        kind === "sent" ? "ml-auto rounded-br-md bg-accent text-background" : "rounded-bl-md bg-white/10"
      }`}
    >
      {text}
    </p>
  );
}

export function LetItDrive() {
  const place = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const home = useRef<HTMLSpanElement>(null);
  const arrow = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const driver = useRef<Driver>(null);
  const lenis = useLenis();
  const currentLenis = useRef(lenis);
  const [view, setView] = useState(FIRST_VIEW);
  const [request, setRequest] = useState("");
  const { messages, running, docked } = view;

  useEffect(() => {
    currentLenis.current = lenis;
  }, [lenis]);

  useEffect(() => {
    const element = panel.current!;
    const pointer = new Pointer(arrow.current!, label.current!, ring.current!, home.current!);
    const current = new Driver(pointer, element, () => currentLenis.current, setView);
    driver.current = current;

    // The page belongs to the visitor: if they scroll, it lets go.
    const takeOver = (event: Event) => {
      if (!current.running || current.asking || element.contains(event.target as Node)) return;
      current.stop("You took over, so I stopped.");
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") current.stop();
      else if (SCROLL_KEYS.has(event.key)) takeOver(event);
    };
    // Capturing, so it lets go before Lenis handles the same scroll.
    const early = { capture: true, passive: true };
    window.addEventListener("wheel", takeOver, early);
    window.addEventListener("touchmove", takeOver, early);
    window.addEventListener("keydown", onKey);
    // The chat window goes back into the page once its place there can be seen again.
    const returned = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !current.running) current.undock();
      },
      { threshold: 0.6 },
    );
    returned.observe(place.current!);

    return () => {
      window.removeEventListener("wheel", takeOver, early);
      window.removeEventListener("touchmove", takeOver, early);
      window.removeEventListener("keydown", onKey);
      returned.disconnect();
      current.dispose();
    };
  }, []);

  useEffect(() => {
    log.current!.scrollTop = log.current!.scrollHeight;
  }, [messages, docked]);

  useEffect(() => {
    if (docked && !prefersStillness()) {
      panel.current!.animate([{ transform: "translateY(1.5rem)", opacity: 0 }, { transform: "none", opacity: 1 }], 250);
    }
  }, [docked]);

  const ask = (text: string) => {
    if (!text.trim() || running) return;
    // Holds the chat window's place in the page while it's away.
    if (!docked) place.current!.style.minHeight = `${place.current!.offsetHeight}px`;
    setRequest("");
    void driver.current?.start(text.trim(), understand(text));
  };

  const answer = (allowed: boolean) => {
    driver.current?.answer(allowed);
    // The buttons are about to go, so keyboard users continue from the conversation.
    log.current?.focus({ preventScroll: true });
  };

  const goBack = () => {
    driver.current?.undock();
    const top = place.current!.getBoundingClientRect().top + window.scrollY - 110;
    if (lenis) lenis.scrollTo(top, { immediate: prefersStillness() });
    else window.scrollTo(0, top);
  };

  return (
    <article aria-labelledby="driver-title" className="mt-28 md:mt-40">
      <ExhibitHeader id="driver-title" number="03" {...work.supercursor} />

      <div ref={place} className="mx-auto mt-8 max-w-3xl">
        <div
          ref={panel}
          data-driver
          className={`flex flex-col overflow-hidden rounded-2xl border border-line bg-[#0e1016] ${
            docked ? "fixed inset-x-3 bottom-3 z-[60] shadow-[0_10px_60px_rgb(0_0_0/0.8)] sm:left-auto sm:right-5 sm:bottom-5 sm:w-96" : ""
          }`}
        >
          <div className="flex min-h-14 items-center gap-3 border-b border-line px-4 py-2">
            <span ref={home} className="transition-opacity">
              <Arrow />
            </span>
            <p className="flex-1 font-semibold">Supercursor</p>
            {docked && !running && (
              <button type="button" onClick={goBack} className={pill}>
                Take me back
              </button>
            )}
          </div>

          <div
            ref={log}
            role="log"
            aria-label="Conversation"
            tabIndex={0}
            data-lenis-prevent
            className={`space-y-2 overflow-y-auto overscroll-contain p-4 outline-offset-[-2px] focus-visible:outline-2 focus-visible:outline-accent ${
              docked ? "h-[min(13rem,28svh)] sm:h-[min(18rem,38svh)]" : "h-80"
            }`}
          >
            {messages.map((message) => (
              <Bubble key={message.id} message={message} onAnswer={answer} />
            ))}
          </div>

          {!docked && (
            <div className="flex flex-wrap gap-2 px-4 pb-3">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => {
                    // These buttons go while it's driving, so keyboard users continue from the conversation.
                    log.current?.focus({ preventScroll: true });
                    ask(suggestion);
                  }}
                  className={pill}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}

          <form
            className="flex gap-2 border-t border-line p-3"
            onSubmit={(event) => {
              event.preventDefault();
              if (running) return driver.current?.stop();
              // Puts the on-screen keyboard away, so the page can be seen.
              if (window.matchMedia("(pointer: coarse)").matches) (document.activeElement as HTMLElement | null)?.blur();
              ask(request);
            }}
          >
            <label htmlFor="driver-request" className="sr-only">
              What should it do?
            </label>
            <input
              id="driver-request"
              value={request}
              onChange={(event) => setRequest(event.target.value)}
              maxLength={120}
              autoComplete="off"
              placeholder="Where is…  or  Open…"
              className={`min-w-0 flex-1 rounded-full border border-line bg-transparent px-4 text-base placeholder:text-muted sm:text-sm ${focusRing}`}
            />
            <button type="submit" className={`min-h-10 min-w-20 rounded-full bg-accent px-5 text-sm font-semibold text-background ${focusRing}`}>
              {running ? "Stop" : "Send"}
            </button>
          </form>
        </div>
      </div>

      <div aria-hidden className="pointer-events-none">
        <div ref={ring} className="fixed left-0 top-0 z-[55] rounded-xl border-2 border-accent opacity-0 transition-opacity" />
        <div
          ref={label}
          className="fixed left-0 top-0 z-[70] max-w-60 truncate rounded-full bg-accent px-3 py-1 text-xs font-semibold text-background opacity-0 transition-opacity"
        />
        <div ref={arrow} className="fixed left-0 top-0 z-[70] opacity-0 drop-shadow-lg transition-opacity">
          <Arrow />
        </div>
      </div>
    </article>
  );
}
