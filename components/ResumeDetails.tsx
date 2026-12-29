import { resume } from "@/lib/content";
import { LocalTime } from "./LocalTime";
import { Skills } from "./Skills";

export function ResumeDetails() {
  const { company, role, location, timeZone } = resume.experience;
  return (
    <section id="resume" aria-label="Background" className="border-y border-line px-5 py-24 md:px-10 lg:py-32">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 text-xs uppercase tracking-[0.16em]">
        <p className="flex items-center gap-3">
          <span className="relative flex size-2" aria-hidden>
            <span className="absolute inset-0 rounded-full bg-company motion-safe:animate-ping motion-safe:[animation-duration:2s]" />
            <span className="relative size-2 rounded-full bg-company" />
          </span>
          Currently working at
        </p>
        <p className="text-muted">
          {location} <LocalTime timeZone={timeZone} />
        </p>
      </div>

      <div className="@container mt-8">
        {/* Sized so the name spans the full width on one line. Adjust it if the company changes. */}
        <h2 className="fill-on-scroll w-fit whitespace-nowrap font-company text-[11.7cqw] font-extrabold leading-none text-company">
          {company}
        </h2>
        <p className="mt-4 text-lg md:mt-6 md:text-2xl">{role}</p>
      </div>

      <div className="mt-20 border-t border-line pt-6 lg:mt-28">
        <h3 className="text-xs uppercase tracking-[0.16em] text-muted">Skills</h3>
        <Skills />
      </div>
    </section>
  );
}