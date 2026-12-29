"use client";

import { Fragment, useState } from "react";
import { skills, type Place } from "@/lib/content";
import { useScrollTo } from "./SmoothScroll";

const link =
  "underline decoration-line decoration-1 underline-offset-[0.25em] transition-colors hover:text-accent hover:decoration-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent";

function PlaceName({ place: { label, href } }: Readonly<{ place: Place }>) {
  const scrollTo = useScrollTo();
  if (!href) return label;
  if (!href.startsWith("#")) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={link}>
        {label}
      </a>
    );
  }
  return (
    <a
      href={href}
      className={link}
      onClick={(e) => {
        e.preventDefault();
        scrollTo(href);
      }}
    >
      {label}
    </a>
  );
}

/** Each skill shows where it was used: hovering previews it, and clicking keeps it so its links can be reached. */
export function Skills() {
  const [chosen, setChosen] = useState(skills[0]);
  const [hovered, setHovered] = useState<typeof chosen | null>(null);
  const shown = hovered ?? chosen;

  return (
    <>
      <ul
        className="mt-8 flex flex-wrap gap-x-[0.6em] text-[clamp(1.75rem,5vw,4.5rem)] font-semibold leading-[1.1] tracking-tight"
        onPointerLeave={() => setHovered(null)}
      >
        {skills.map((skill) => (
          <li key={skill.name}>
            <button
              type="button"
              aria-pressed={skill === chosen}
              onClick={() => setChosen(skill)}
              onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(skill)}
              className={`cursor-pointer py-[0.08em] transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent ${
                skill === shown ? "text-accent" : hovered ? "opacity-25" : ""
              }`}
            >
              {skill.name}
            </button>
          </li>
        ))}
      </ul>
      <p aria-live="polite" className="mt-8 min-h-[2lh] text-lg md:mt-12 md:min-h-[1lh] md:text-2xl">
        <span className="text-muted">{shown.name} → </span>
        {shown.usedIn.map((place, i) => (
          <Fragment key={place.label}>
            {i > 0 && <span className="text-muted"> · </span>}
            <PlaceName place={place} />
          </Fragment>
        ))}
      </p>
    </>
  );
}
