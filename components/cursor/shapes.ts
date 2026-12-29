export interface Spot {
  x: number;
  y: number;
}

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

const line = (count: number, x1: number, y1: number, x2: number, y2: number): Spot[] =>
  Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1);
    return { x: x1 + (x2 - x1) * t, y: y1 + (y2 - y1) * t };
  });

const circle = (radiusAt: (i: number) => number, angle: number): Spot[] =>
  Array.from({ length: 20 }, (_, i) => ({ x: Math.cos(i * angle) * radiusAt(i), y: Math.sin(i * angle) * radiusAt(i) }));

// Where the 20 particles rest, measured from the pointer. The cloud is scattered like the seeds of a sunflower.
export const CLOUD = circle((i) => 8 + 9 * Math.sqrt(i / 20), GOLDEN_ANGLE);
const RING = circle(() => 18, Math.PI / 10);
const BAR = line(20, 0, -15, 0, 15);
const NEW_TAB = [...line(10, -12, 12, 12, -12), ...line(5, 0, -12, 10, -12), ...line(5, 12, 0, 12, -10)];
const DRAG = [
  ...line(8, -20, 0, 20, 0),
  ...line(3, -18, -2, -13, -7),
  ...line(3, -18, 2, -13, 7),
  ...line(3, 18, -2, 13, -7),
  ...line(3, 18, 2, 13, 7),
];

// Here the real cursor says more: where text goes, what's disabled, and the crosshair for drawing a track.
const REAL_CURSOR = "input, textarea, outlap-game, :disabled, [aria-disabled=true]";

/** Whether a point is on an element's words, rather than the empty space in its box, such as after a short line. */
function isOnWords(element: Element, { x, y }: Spot): boolean {
  const range = document.createRange();
  return [...element.childNodes].some((node) => {
    if (node.nodeType !== Node.TEXT_NODE) return false;
    range.selectNodeContents(node);
    return [...range.getClientRects()].some(({ left, right, top, bottom, height }) => {
      // Reaches across the gap between lines, so the shape doesn't flicker on the way down a paragraph.
      const gap = height * 0.25;
      return x >= left && x <= right && y >= top - gap && y <= bottom + gap;
    });
  });
}

/** The shape that says what can be done at a point on an element, or null where the real cursor should stay. */
export function shapeFor(element: Element | null, point: Spot): Spot[] | null {
  if (element?.closest(REAL_CURSOR)) return null;
  const control = element?.closest("a, button");
  if (control) return control.matches("[target=_blank]") ? NEW_TAB : RING;
  if (element?.closest(".cursor-grab")) return DRAG;
  return element?.closest("p, h1, h2, h3, li, figcaption") && isOnWords(element, point) ? BAR : CLOUD;
}
