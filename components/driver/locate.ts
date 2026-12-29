// Finds things on the page by name, the way Supercursor finds them on screen (pointing.py): it compares words with
// each element's accessible name. Supercursor gets those names from Windows; here they come from the page.

const GENERIC = new Set(
  ("the a an this that your my on in at of to for and or button icon tab menu item link box field option entry control " +
    "taskbar toolbar bar panel pane window area section click here").split(" "),
);
// Extra for this page: filler in typed requests, and everyday words for what things are called here.
const FILLER = new Set("abhirup abhirups s his him he you i me do does did is are can go went page site please some".split(" "));
const ALIASES: Record<string, string> = {
  resume: "schneider", cv: "schneider", background: "schneider", experience: "schneider",
  career: "schneider", job: "schneider", jobs: "schneider",
  projects: "work", car: "race", cars: "race", game: "race", servers: "break",
};

const CONTROLS = "a[href], button, input, textarea, select, [role=button], [role=switch]";
const HEADINGS = "h1, h2, h3, h4, h5, h6";
const MIN_SIMILARITY = 0.45;

const words = (text: string): string[] => text.toLowerCase().match(/[a-z0-9]+/g) ?? [];

/** How well an element's name matches what was asked for, 0-1. */
function similarity(wanted: string[], name: string[]) {
  if (wanted.length === 0 || name.length === 0) return 0;
  if (wanted.join(" ") === name.join(" ")) return 1;
  const same = (a: string, b: string) =>
    a === b || (Math.min(a.length, b.length) >= 4 && (a.startsWith(b) || b.startsWith(a)));
  const coverage = wanted.filter((w) => name.some((n) => same(w, n))).length / wanted.length;
  const precision = name.filter((n) => wanted.some((w) => same(n, w))).length / name.length;
  return coverage && 0.9 * coverage * (0.4 + 0.6 * precision);
}

function* withShadowRoots(root: ParentNode): Generator<ParentNode> {
  yield root;
  for (const element of root.querySelectorAll("*")) {
    if (element.shadowRoot) yield* withShadowRoots(element.shadowRoot);
  }
}

export const isHeading = (element: Element) => element.matches(HEADINGS);

/** An element's name as people see it: its label, or the first line of its text. */
export function nameOf(element: Element): string {
  const label = element.getAttribute("aria-label") ?? (element as HTMLInputElement).labels?.[0]?.textContent;
  if (label) return label.trim();
  const shown = (element as HTMLElement).innerText ?? "";
  const line = (isHeading(element) ? shown : shown.trim().split("\n")[0]).replace(/\s+/g, " ").trim();
  // innerText follows CSS capitals, so take the original spelling where it can be found.
  const written = element.textContent ?? "";
  const at = written.toLowerCase().indexOf(line.toLowerCase());
  return (at < 0 ? line : written.slice(at, at + line.length)).replace(/\s*[→↑]$/, "");
}

function isVisible(element: Element) {
  const { width, height } = element.getBoundingClientRect();
  return (
    width > 4 &&
    height > 4 &&
    element.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
    !element.closest("[inert], [aria-hidden=true], [data-driver]")
  );
}

/** The best match for a name: something to click, or with `showing`, preferably the section it belongs to. */
export function find(name: string, { showing = false, within = document as ParentNode } = {}): HTMLElement | null {
  const asked = words(name);
  const useful = asked.filter((w) => !GENERIC.has(w) && !FILLER.has(w));
  const wanted = (useful.length > 0 ? useful : asked).map((w) => ALIASES[w] ?? w);

  let best: HTMLElement | null = null;
  let bestScore = 0;
  for (const root of withShadowRoots(within)) {
    for (const element of root.querySelectorAll<HTMLElement>(showing ? `${CONTROLS}, ${HEADINGS}` : CONTROLS)) {
      if (!isVisible(element)) continue;
      const match = Math.max(similarity(wanted, words(nameOf(element))), similarity(asked, words(nameOf(element))));
      if (match < MIN_SIMILARITY) continue;
      let score = match + 0.08;
      // Links that only lead to a section are a worse answer to "where is it?" than the section itself.
      if (showing && element.matches('a[href^="#"]')) score -= 0.55;
      if (score > bestScore) {
        best = element;
        bestScore = score;
      }
    }
  }
  return best;
}
