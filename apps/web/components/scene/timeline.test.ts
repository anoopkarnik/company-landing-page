import { describe, expect, it } from "vitest";

import { blendAt, passage, stopFor, tileMix, type Stop } from "./timeline";

const VIEWPORT = 800;
const stops: Stop[] = [
  stopFor(0, 800, VIEWPORT),
  stopFor(1100, 700, VIEWPORT),
  stopFor(2600, 1600, VIEWPORT),
];
const center = (stop: Stop) => (stop.start + stop.end) / 2;

/** Position along the whole story: 0, 1, 2… at each stop. */
function position(scroll: number, list = stops) {
  const { from, to, mix } = blendAt(scroll, list);
  return from + (to - from) * mix;
}

function largestStep(list: Stop[], until: number) {
  let largest = 0;
  for (let scroll = 0; scroll < until; scroll += 5) {
    const step = position(scroll + 5, list) - position(scroll, list);
    expect(step).toBeGreaterThanOrEqual(0);
    largest = Math.max(largest, step);
  }
  return largest;
}

describe("blendAt", () => {
  it("shows one formation, fully formed, for as long as its section lasts", () => {
    stops.forEach((stop, index) => {
      for (const scroll of [stop.start, center(stop), stop.end])
        expect(position(scroll)).toBe(index);
    });
  });

  it("holds a tall section longer than a short one", () => {
    const length = (stop: Stop) => stop.end - stop.start;
    expect(length(stops[2])).toBeGreaterThan(length(stops[1]) * 2);
  });

  it("stays put before the first stop and after the last", () => {
    expect(blendAt(-500, stops)).toEqual({ from: 0, to: 0, mix: 0 });
    expect(blendAt(9000, stops)).toEqual({ from: 2, to: 2, mix: 0 });
  });

  it("never jumps while scrolling", () => {
    expect(largestStep(stops, 4400)).toBeLessThan(0.04);
  });

  it("still takes its time when two sections are close together", () => {
    const close = [stopFor(0, 700, VIEWPORT), stopFor(330, 700, VIEWPORT)];
    expect(position(center(close[0]), close)).toBe(0);
    expect(position(center(close[1]), close)).toBe(1);
    expect(largestStep(close, 1200)).toBeLessThan(0.1);
  });

  it("keeps a tall section's shape until the section is nearly over", () => {
    const tall = [stopFor(0, 1400, VIEWPORT), stopFor(1400, 1400, VIEWPORT)];
    const at = (scroll: number) => blendAt(scroll, tall, VIEWPORT);
    expect(at(tall[0].end)).toEqual({ from: 0, to: 0, mix: 0 });
    expect(at(1400)?.mix).toBeCloseTo(0.5);
    expect(at(tall[1].start)).toEqual({ from: 1, to: 1, mix: 0 });
  });

  it("keeps its shape while other sections cover it, and is ready for the next", () => {
    const far = [stopFor(0, 800, VIEWPORT), stopFor(5000, 800, VIEWPORT)];
    const at = (scroll: number) => blendAt(scroll, far, VIEWPORT);
    expect(at(far[0].end + 2000)).toEqual({ from: 0, to: 0, mix: 0 });
    expect(at(far[1].start - VIEWPORT)?.mix).toBe(0);
    expect(at(far[1].start - VIEWPORT / 2)?.mix).toBeCloseTo(0.5);
    expect(at(far[1].start)).toEqual({ from: 1, to: 1, mix: 0 });
  });

  it("copes with no stops, one stop, and two in the same place", () => {
    const [only] = stops;
    expect(blendAt(10, [])).toBeNull();
    expect(blendAt(9000, [only])).toEqual({ from: 0, to: 0, mix: 0 });
    for (const scroll of [0, center(only), 900])
      expect(Number.isFinite(position(scroll, [only, only]))).toBe(true);
  });
});

describe("tileMix", () => {
  it("lets tiles leave one after another but all arrive", () => {
    for (const seed of [0, 0.3, 0.99]) {
      expect(tileMix(0, seed)).toBe(0);
      expect(tileMix(1, seed)).toBe(1);
    }
    expect(tileMix(0.4, 0.1)).toBeGreaterThan(tileMix(0.4, 0.9));
  });
});

describe("passage", () => {
  it("runs from 0 to 1 as the viewport centre crosses an element", () => {
    expect(passage(100, 200, 400)).toBe(0);
    expect(passage(400, 200, 400)).toBe(0.5);
    expect(passage(900, 200, 400)).toBe(1);
    expect(passage(300, 200, 0)).toBe(1);
  });
});
