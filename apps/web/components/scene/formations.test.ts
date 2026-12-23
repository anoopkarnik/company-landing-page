import { describe, expect, it } from "vitest";

import {
  FORMATIONS,
  FUNNEL_REST,
  createTile,
  funnelPlates,
  type FormationId,
  type SceneInput,
  type Tile,
} from "./formations";

const COUNT = 240;

function input(overrides: Partial<SceneInput> = {}): SceneInput {
  return {
    count: COUNT,
    time: 12.5,
    progress: 0,
    from: "screenshots",
    to: "screenshots",
    swap: 1,
    ...overrides,
  };
}

function tiles(id: FormationId, overrides: Partial<SceneInput> = {}) {
  const scene = input(overrides);
  return Array.from({ length: scene.count }, (_, index) => {
    const tile = createTile();
    FORMATIONS[id].place(tile, index, scene);
    return { ...tile };
  });
}

const ids = Object.keys(FORMATIONS) as FormationId[];
const numbers = (tile: Tile) => Object.values(tile) as number[];

describe.each(ids)("%s", (id) => {
  it("places every tile somewhere real, at any moment", () => {
    for (const count of [140, 240])
      for (const time of [0, 3.3, 41, 9000])
        for (const progress of [0, 0.5, 1])
          for (const tile of tiles(id, { count, time, progress })) {
            expect(numbers(tile).every(Number.isFinite)).toBe(true);
            expect(Math.min(tile.w, tile.h, tile.d)).toBeGreaterThanOrEqual(0);
          }
  });

  it("is the same on the server and in the browser", () => {
    expect(tiles(id)).toEqual(tiles(id));
  });

  it("stays inside the box its stage reserves", () => {
    const [width, height] = FORMATIONS[id].size;
    for (const progress of [0, 0.5, 1])
      for (const tile of tiles(id, { progress })) {
        expect(Math.abs(tile.x)).toBeLessThanOrEqual(width / 2);
        expect(Math.abs(tile.y)).toBeLessThanOrEqual(height / 2);
      }
  });

  it("keeps orientations as unit quaternions", () => {
    for (const { qx, qy, qz, qw } of tiles(id))
      expect(Math.hypot(qx, qy, qz, qw)).toBeCloseTo(1, 5);
  });
});

describe("funnel", () => {
  it("never leaves two settled tiles on the same cell", () => {
    for (const time of [0, 7.7, 63.1]) {
      const settled = tiles("funnel", { time }).filter(
        (tile) => tile.order === 1 && Math.abs(tile.y - FUNNEL_REST) < 1e-6,
      );
      const cells = new Set(
        settled.map((tile) => `${tile.x.toFixed(4)},${tile.z.toFixed(4)}`),
      );
      expect(settled.length).toBeGreaterThan(COUNT * 0.5);
      expect(cells.size).toBe(settled.length);
    }
  });

  it("starts work unsorted at the top and finishes it at the bottom", () => {
    const all = tiles("funnel");
    const top = all.filter((tile) => tile.y > funnelPlates(5)[0].y + 0.1);
    const bottom = all.filter((tile) => tile.y < funnelPlates(5)[4].y - 0.2);
    expect(Math.max(...top.map((tile) => tile.order))).toBeLessThan(0.05);
    expect(Math.min(...bottom.map((tile) => tile.order))).toBeGreaterThan(0.95);
  });

  it("draws one plate per step, evenly spaced from top to bottom", () => {
    for (const count of [3, 5, 6]) {
      const plates = funnelPlates(count);
      expect(plates).toHaveLength(count);
      for (let i = 1; i < plates.length; i++)
        expect(plates[i].y).toBeLessThan(plates[i - 1].y);
      expect(plates.at(-1).y).toBeGreaterThan(FUNNEL_REST);
    }
  });

  it("rearranges the finished tiles smoothly when the project changes", () => {
    const at = (swap: number) =>
      tiles("funnel", { from: "screenshots", to: "reports", swap });
    const before = at(0);
    const after = at(1);
    expect(before).toEqual(tiles("funnel"));
    expect(after).toEqual(
      tiles("funnel", { from: "reports", to: "reports", swap: 1 }),
    );
    const middle = at(0.5);
    const moved = middle.filter(
      (tile, index) =>
        Math.abs(tile.y - before[index].y) > 1e-4 ||
        Math.abs(tile.x - before[index].x) > 1e-4,
    );
    expect(moved.length).toBeGreaterThan(0);
  });
});

describe("odds", () => {
  const area = (progress: number) =>
    tiles("odds", { progress }).reduce(
      (sum, tile) => sum + tile.w * tile.h,
      0,
    );
  const spread = (progress: number) =>
    Math.max(...tiles("odds", { progress }).map((tile) => Math.abs(tile.x)));
  const peak = (progress: number) =>
    Math.max(...tiles("odds", { progress }).map((tile) => tile.y));

  it("keeps the total probability while it narrows", () => {
    for (const progress of [0.25, 0.5, 1])
      expect(area(progress)).toBeCloseTo(area(0), 6);
  });

  it("gets narrower and taller with every step", () => {
    const steps = [0, 0.25, 0.5, 0.75, 1];
    for (let i = 1; i < steps.length; i++) {
      expect(spread(steps[i])).toBeLessThan(spread(steps[i - 1]));
      expect(peak(steps[i])).toBeGreaterThan(peak(steps[i - 1]));
    }
  });

  it("uses every tile once", () => {
    const seen = new Set(
      tiles("odds").map((tile) => `${tile.x.toFixed(5)},${tile.y.toFixed(5)}`),
    );
    expect(seen.size).toBe(COUNT);
  });
});
