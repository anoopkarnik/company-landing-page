import { clamp, smoothstep } from "./math";

/** The stretch of page, in pixels, where one formation holds still. */
export type Stop = { start: number; end: number };
export type Blend = { from: number; to: number; mix: number };

/**
 * When a section's formation should be fully formed. Short sections get a
 * pause around their middle; tall ones hold until the reader is nearly through.
 */
export function stopFor(top: number, height: number, viewport: number): Stop {
  const middle = top + height / 2;
  const pause = Math.max(viewport * 0.18, height / 2 - viewport * 0.25);
  return { start: middle - pause, end: middle + pause };
}

/**
 * Which two formations are on screen at this scroll position (the page
 * position at the middle of the viewport), and how far the change has come.
 * A change takes at most `longest` pixels of scrolling.
 */
export function blendAt(
  scroll: number,
  stops: Stop[],
  longest = Infinity,
): Blend | null {
  if (stops.length === 0) return null;
  let index = 0;
  while (index < stops.length - 1) {
    const from = stops[index];
    const to = stops[index + 1];
    // Leave three tenths of the distance on each side of the midpoint, so
    // sections that sit close together do not snap from one to the other. Tall
    // ones have room between them already, and would lose their shape too soon.
    const distance = (to.start + to.end - from.start - from.end) / 2;
    const middle = (from.end + to.start) / 2;
    const travel = Math.max(
      (to.start - from.end) / 2,
      Math.min(distance * 0.3, longest / 4),
    );
    const arrives = middle + travel;
    // Other sections fill a long gap. Hold the shape until they cover it.
    const leaves = Math.max(middle - travel, arrives - longest);

    if (scroll <= leaves) break;
    if (scroll < arrives) {
      return {
        from: index,
        to: index + 1,
        mix: smoothstep(leaves, arrives, scroll),
      };
    }
    index++;
  }
  return { from: index, to: index, mix: 0 };
}

/** Staggers one shared change across tiles: low seeds leave first. */
export function tileMix(mix: number, seed: number, spread = 0.6) {
  return smoothstep(0, 1, mix * (1 + spread) - seed * spread);
}

/** How much of an element has passed the middle of the viewport, 0 to 1. */
export function passage(scroll: number, top: number, height: number) {
  return height > 0 ? clamp((scroll - top) / height) : scroll >= top ? 1 : 0;
}
