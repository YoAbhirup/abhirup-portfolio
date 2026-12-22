import { resume, skillGroups } from "@/lib/content";

export function ResumeDetails() {
  return (
    <section id="resume" className="scroll-mt-24 border-y border-line px-5 py-24 md:px-10 lg:py-32">
      <div className="mx-auto max-w-7xl">
        <header>
          <p className="text-xs uppercase tracking-[0.2em] text-accent">Career & study</p>
          <h2 className="mt-3 font-display text-5xl uppercase leading-none md:text-7xl">Background</h2>
        </header>

        <div className="mt-16 space-y-20">
          <section aria-labelledby="experience-heading" className="grid gap-6 md:grid-cols-[1fr_2fr] md:gap-10">
            <h3 id="experience-heading" className="font-display text-3xl uppercase text-muted md:text-4xl">
              Experience
            </h3>
            <article className="border-t border-line pt-5">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h4 className="text-lg font-semibold">{resume.experience.role}</h4>
                  <p className="mt-1 text-muted">{resume.experience.company} · {resume.experience.location}</p>
                </div>
                <p className="text-sm text-accent">{resume.experience.dates}</p>
              </div>
              <ul className="mt-6 space-y-4 text-sm leading-relaxed text-muted md:text-base">
                {resume.experience.highlights.map((highlight) => (
                  <li key={highlight} className="border-l border-line pl-4">{highlight}</li>
                ))}
              </ul>
            </article>
          </section>

          <section aria-labelledby="education-heading" className="grid gap-6 md:grid-cols-[1fr_2fr] md:gap-10">
            <h3 id="education-heading" className="font-display text-3xl uppercase text-muted md:text-4xl">
              Education
            </h3>
            <div>
              {resume.education.map((item) => (
                <article key={item.qualification} className="grid gap-2 border-t border-line py-5 sm:grid-cols-[1fr_auto] sm:gap-6">
                  <div>
                    <h4 className="font-semibold">{item.qualification}</h4>
                    <p className="mt-1 text-sm text-muted">{item.institution}</p>
                  </div>
                  <div className="flex gap-4 text-sm sm:flex-col sm:items-end sm:gap-1">
                    <span className="text-muted">{item.dates}</span>
                    <span className="text-accent">{item.result}</span>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section aria-labelledby="courses-heading" className="grid gap-6 md:grid-cols-[1fr_2fr] md:gap-10">
            <h3 id="courses-heading" className="font-display text-3xl uppercase text-muted md:text-4xl">
              Courses
            </h3>
            <div>
              {resume.courses.map((course) => (
                <article key={course.name} className="border-t border-line py-5">
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                    <h4 className="font-semibold">{course.name}</h4>
                    <p className="text-sm text-accent">{course.provider}</p>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{course.topics}</p>
                </article>
              ))}
            </div>
          </section>

          <section aria-labelledby="skills-heading" className="grid gap-6 md:grid-cols-[1fr_2fr] md:gap-10">
            <h3 id="skills-heading" className="font-display text-3xl uppercase text-muted md:text-4xl">
              Skills
            </h3>
            <dl>
              {skillGroups.map((group) => (
                <div key={group.category} className="grid gap-2 border-t border-line py-4 sm:grid-cols-[10rem_1fr] sm:gap-6">
                  <dt className="text-xs uppercase tracking-[0.16em] text-accent">{group.category}</dt>
                  <dd className="text-sm leading-relaxed text-muted">{group.items.join(" · ")}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>
      </div>
    </section>
  );
}