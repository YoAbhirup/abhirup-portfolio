"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { useLenis } from "lenis/react";
import { contactLink, navLinks, site } from "@/lib/content";
import { useScrollTo } from "./SmoothScroll";

const HOME = "#top";
const sections = [...navLinks, contactLink];

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const label = "text-xs font-medium uppercase tracking-[0.14em]";
const pill = `inline-flex items-center rounded-full border border-line bg-background/60 px-4 py-2 backdrop-blur-md transition-colors hover:border-accent hover:text-accent ${label} ${focusRing}`;

const subscribe = (onChange: () => void) => {
  window.addEventListener("scroll", onChange, { passive: true });
  window.addEventListener("resize", onChange);
  return () => {
    window.removeEventListener("scroll", onChange);
    window.removeEventListener("resize", onChange);
  };
};

/** The last section to have scrolled past the upper part of the screen. */
function readSection(): string {
  const { scrollHeight } = document.documentElement;
  // The footer can be too short to ever get that far up.
  if (window.scrollY > 0 && window.scrollY + window.innerHeight >= scrollHeight - 2) return contactLink.href;
  const line = window.innerHeight * 0.4;
  const passed = sections.filter(({ href }) => {
    const section = document.querySelector(href);
    return section && section.getBoundingClientRect().top <= line;
  });
  return passed.at(-1)?.href ?? HOME;
}

export function Nav() {
  const [open, setOpen] = useState(false);
  const current = useSyncExternalStore(subscribe, readSection, () => HOME);
  const menuButton = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const highlight = useRef<HTMLSpanElement>(null);
  const lenis = useLenis();
  const scrollTo = useScrollTo();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      menuButton.current?.focus();
    };
    // The Menu button is hidden on wider screens, so the menu can't be left open there.
    const wide = window.matchMedia("(min-width: 40rem)");
    const close = () => setOpen(false);
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", close);
    return () => {
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", close);
    };
  }, [open]);

  useEffect(() => {
    if (!open || !lenis) return;
    lenis.stop();
    return () => lenis.start();
  }, [open, lenis]);

  // Slides the highlight to the current link, and keeps it there if the links change size.
  useLayoutEffect(() => {
    const bar = highlight.current!;
    const place = () => {
      const link = list.current!.querySelector<HTMLElement>("[aria-current]");
      if (link) {
        // Fade in where it's needed rather than sliding over from wherever it was last seen.
        bar.style.transitionProperty = bar.style.opacity === "1" ? "" : "opacity";
        bar.style.width = `${link.offsetWidth}px`;
        bar.style.transform = `translateX(${link.offsetLeft}px)`;
      }
      bar.style.opacity = link ? "1" : "0";
    };
    place();
    const resized = new ResizeObserver(place);
    resized.observe(list.current!);
    return () => resized.disconnect();
  }, [current]);

  const go = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    const { hash, pathname, search } = window.location;
    const target = href === HOME ? "" : href;
    if (hash !== target) window.history.pushState(null, "", `${pathname}${search}${target}`);
    // Lenis ignores scroll requests while the open menu has it stopped.
    lenis?.start();
    scrollTo(href);
  };

  const currentIf = (href: string) => (href === current ? "location" : undefined);

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between bg-gradient-to-b from-background via-background/70 to-transparent px-5 pt-5 pb-8 md:px-10 [&>*]:pointer-events-auto">
        <a href={HOME} onClick={go(HOME)} className={`rounded-sm font-display text-xl uppercase tracking-wide ${focusRing}`}>
          {site.name}
        </a>
        <nav aria-label="Primary">
          <div className="hidden items-center gap-3 sm:flex">
            <div className="relative rounded-full border border-line bg-background/60 p-1 backdrop-blur-md">
              <span
                ref={highlight}
                aria-hidden
                className="absolute inset-y-1 left-0 rounded-full bg-white/10 opacity-0 transition-[transform,width,opacity] duration-300 ease-out motion-reduce:transition-none"
              />
              <ul ref={list} className="flex">
                {navLinks.map((l) => (
                  <li key={l.href}>
                    <a
                      href={l.href}
                      onClick={go(l.href)}
                      aria-current={currentIf(l.href)}
                      className={`relative block rounded-full px-4 py-2 text-foreground/70 transition-colors hover:text-accent aria-[current]:text-foreground ${label} ${focusRing}`}
                    >
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <a
              href={contactLink.href}
              onClick={go(contactLink.href)}
              aria-current={currentIf(contactLink.href)}
              className={`rounded-full bg-accent px-5 py-3 text-background transition-colors hover:bg-foreground aria-[current]:bg-foreground ${label} font-semibold ${focusRing}`}
            >
              {contactLink.label}
            </a>
          </div>
          <button
            ref={menuButton}
            type="button"
            className={`${pill} min-h-11 sm:hidden ${open ? "border-accent text-accent" : ""}`}
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </nav>
      </header>

      <div
        id="site-menu"
        data-lenis-prevent
        className={`fixed inset-0 z-40 flex flex-col overflow-y-auto bg-background/95 px-5 pt-24 pb-12 backdrop-blur-xl transition-opacity duration-300 sm:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        inert={!open}
      >
        <ul className="mt-auto space-y-1">
          {[{ label: "Home", href: HOME }, ...sections].map((l, i) => (
            <li key={l.href}>
              <a
                href={l.href}
                onClick={go(l.href)}
                aria-current={currentIf(l.href)}
                className={`group flex items-baseline gap-4 rounded-sm font-display text-[min(16vw,11svh)] uppercase leading-[0.9] transition-colors hover:text-accent aria-[current]:text-accent ${focusRing}`}
              >
                <span className="font-mono text-sm text-muted">0{i + 1}</span>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-10 flex flex-wrap gap-2">
          <a className={pill} href={site.socials.github} target="_blank" rel="noreferrer">GitHub</a>
          <a className={pill} href={site.socials.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
        </div>
      </div>
    </>
  );
}
