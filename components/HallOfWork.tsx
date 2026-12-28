import { work } from "@/lib/content";
import { LetItDrive } from "./driver/LetItDrive";
import { Outlap } from "./Outlap";
import { BreakIt } from "./rollout/BreakIt";

export function HallOfWork() {
  return (
    <section id="work" className="px-5 py-28 md:px-10">
      <div>
        <h2 className="font-display text-[22vw] uppercase leading-[0.82] lg:text-[13vw]">
          Hall of <span className="text-accent">Work</span>
        </h2>
        <div className="mt-8 space-y-1 text-muted md:text-lg">
          {work.intro.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <a
          href="#work"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-background transition-transform hover:-translate-y-0.5"
        >
          View all work <span aria-hidden>→</span>
        </a>
      </div>

      <Outlap />
      <BreakIt />
      <LetItDrive />
    </section>
  );
}
