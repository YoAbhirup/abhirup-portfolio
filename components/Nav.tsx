"use client";

import { useEffect, useState } from "react";
import { navLinks, site } from "@/lib/content";
import { useScrollTo } from "./SmoothScroll";

const pill =
  "rounded-full border border-line bg-background/60 px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] backdrop-blur-md transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-accent";

export function Nav() {
  const [open, setOpen] = useState(false);
  const scrollTo = useScrollTo();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const go = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    scrollTo(href);
  };

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between bg-gradient-to-b from-background via-background/70 to-transparent px-5 pt-5 pb-8 md:px-10 [&>*]:pointer-events-auto">
        <a href="#top" onClick={go("#top")} className="font-display text-xl uppercase tracking-wide">
          {site.name}
        </a>
        <nav aria-label="Primary" className="flex items-center gap-2">
          {navLinks.map((l) => (
            <a key={l.href} href={l.href} onClick={go(l.href)} className={`${pill} hidden sm:inline-block`}>
              {l.label}
            </a>
          ))}
          <button
            type="button"
            className={`${pill} ${open ? "border-accent text-accent" : ""}`}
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
        className={`fixed inset-0 z-40 flex flex-col justify-end overflow-y-auto bg-background/95 px-5 pt-24 pb-12 backdrop-blur-xl transition-opacity duration-300 md:px-10 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        inert={!open}
      >
        <ul className="space-y-1">
          {[{ label: "Home", href: "#top" }, ...navLinks].map((l, i) => (
            <li key={l.href}>
              <a
                href={l.href}
                onClick={go(l.href)}
                className="group flex items-baseline gap-4 font-display text-[min(18vw,11svh)] uppercase leading-[0.9] transition-colors hover:text-accent md:text-[min(9vw,11svh)]"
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
          <a className={pill} href={`mailto:${site.email}`}>Email me</a>
        </div>
      </div>
    </>
  );
}
