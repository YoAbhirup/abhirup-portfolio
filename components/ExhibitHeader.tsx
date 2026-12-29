export function ExhibitHeader({
  id,
  number,
  invitation,
  title,
  description,
  stack,
}: Readonly<{
  id: string;
  number: string;
  invitation: string;
  title: string;
  description: string;
  stack: string[];
}>) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr] lg:items-end lg:gap-16">
      <div>
        <p className="text-xs uppercase tracking-[0.16em] text-muted">
          {number} / {title}
        </p>
        <h3 id={id} className="mt-3 scroll-mt-32 font-display text-6xl uppercase leading-[0.9] md:text-8xl">
          {invitation}
        </h3>
      </div>
      <div>
        <p className="max-w-2xl leading-relaxed text-muted md:text-lg">{description}</p>
        <p className="mt-3 text-[10px] uppercase leading-relaxed tracking-[0.12em] text-foreground/70">
          {stack.join(" · ")}
        </p>
      </div>
    </div>
  );
}
