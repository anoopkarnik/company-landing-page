/**
 * Where every tile of the 3D scene goes.
 *
 * A formation is a pure function: tile number and time in, pose out. The
 * WebGL engine and the still image both use these, so they always match, and
 * the shapes can be tested without a graphics card.
 *
 * Units: each formation fills a box of `size` units, centred on 0. The engine
 * scales that box to fit its place on the page.
 */
import {
  axisAngle,
  clamp,
  mix,
  random,
  smoothstep,
  turnTowards,
  wrap,
  type Quat,
} from "./math";
import { tileMix } from "./timeline";

export type ProjectKind = "screenshots" | "reports" | "orders";

export type SceneInput = {
  count: number;
  /** Seconds since the scene started. */
  time: number;
  /** How far the reader is through this section, 0 to 1. */
  progress: number;
  /** The project shown in the funnel: `swap` runs from 0 to 1 on a change. */
  from: ProjectKind;
  to: ProjectKind;
  swap: number;
};

export type Tile = {
  x: number;
  y: number;
  z: number;
  qx: number;
  qy: number;
  qz: number;
  qw: number;
  /** Half width, height and depth. */
  w: number;
  h: number;
  d: number;
  /** 0 is unsorted work (magenta), 1 is finished (cyan). */
  order: number;
  alpha: number;
  glow: number;
  /** Fades the tile towards the background, for quiet parts of a shape. */
  dim: number;
  /** How strongly the drawing on the tile's face shows. */
  mark: number;
};

type Formation = {
  size: readonly [width: number, height: number];
  /** Camera angle: rotation around the horizontal, then the vertical axis. */
  tilt: readonly [x: number, y: number];
  /** Tiles in the still image: enough to read the shape, few to download. */
  still: number;
  place: (tile: Tile, index: number, scene: SceneInput) => void;
};

export function createTile(): Tile {
  return {
    x: 0,
    y: 0,
    z: 0,
    qx: 0,
    qy: 0,
    qz: 0,
    qw: 1,
    w: 0,
    h: 0,
    d: 0,
    order: 1,
    alpha: 1,
    glow: 0,
    dim: 0,
    mark: 0,
  };
}

function turn(tile: Tile, q: Quat) {
  tile.qx = q.x;
  tile.qy = q.y;
  tile.qz = q.z;
  tile.qw = q.w;
}

const UPRIGHT = axisAngle(1, 0, 0, 0);
/** Lying on its back, face up, the way a cell lies in the sheet. */
const FACE_UP = axisAngle(1, 0, 0, -Math.PI / 2);

/** Clears whatever the previous formation left on a reused tile. */
function reset(tile: Tile) {
  turn(tile, UPRIGHT);
  tile.z = 0;
  tile.order = 1;
  tile.alpha = 1;
  tile.glow = 0;
  tile.dim = 0;
  tile.mark = 0;
}

/* ---------------------------------------------------------------- funnel */

const COLUMNS = 12;
const LOOP_SECONDS = 38;
const CLOUD_ENDS = 0.12;
/** Height at which finished tiles rest. */
export const FUNNEL_REST = -1.3;
const BAR_PROFILE = [
  0.3, 0.44, 0.36, 0.55, 0.47, 0.64, 0.58, 0.76, 0.7, 0.88, 0.82, 1,
];

/** The glass plates, top to bottom, one for each step of a project. */
export function funnelPlates(count: number) {
  const top = 0.72;
  const bottom = -0.82;
  return Array.from({ length: count }, (_, index) => {
    const t = count > 1 ? index / (count - 1) : 0;
    return { y: mix(top, bottom, t), half: mix(0.86, 0.68, t) };
  });
}

/** Cells in the finished shape: about three in five tiles are at rest. */
const restingCells = (count: number) =>
  Math.max(COLUMNS, Math.floor((count * 0.6) / COLUMNS) * COLUMNS);

/** A finished tile's place, which depends on what the project produces. */
function settle(tile: Tile, cell: number, cells: number, kind: ProjectKind) {
  const rows = cells / COLUMNS;
  const column = cell % COLUMNS;
  const row = Math.floor(cell / COLUMNS);
  turn(tile, FACE_UP);

  if (kind === "reports") {
    // Columns of a chart, each a stack of thin slabs.
    const height = 0.4 * BAR_PROFILE[column];
    tile.x = (column - (COLUMNS - 1) / 2) * 0.112;
    tile.y = FUNNEL_REST + ((row + 0.5) / rows) * height;
    tile.z = 0;
    tile.w = 0.045;
    tile.h = 0.15;
    tile.d = (height / rows / 2) * 0.74;
    return;
  }

  const pitch = Math.min(1.12 / rows, 0.13);
  // An order ticket leaves a gap between the items and their prices.
  const gap = kind === "orders" ? (column < 8 ? -0.05 : 0.13) : 0;
  tile.x = (column - (COLUMNS - 1) / 2) * 0.112 + gap;
  tile.y = FUNNEL_REST;
  tile.z = (row - (rows - 1) / 2) * pitch;
  tile.w = kind === "orders" ? 0.054 : 0.047;
  tile.h = pitch * (kind === "orders" ? 0.26 : 0.38);
  tile.d = 0.012;
}

const other = createTile();

function placeFunnel(tile: Tile, index: number, scene: SceneInput) {
  reset(tile);
  const cells = restingCells(scene.count);
  const lands = 1 - cells / scene.count;
  // Tiles run the same loop, one after another. Each rests for exactly the
  // time its successor needs to reach the same cell, so the sheet stays full.
  const turns = scene.time / LOOP_SECONDS - index / scene.count;
  const phase = turns - Math.floor(turns);
  const cell = wrap(Math.floor(turns) * scene.count + index, cells);
  const seed = random(index, 0);

  const change =
    scene.from === scene.to ? 1 : tileMix(scene.swap, seed);
  settle(tile, cell, cells, change === 0 ? scene.from : scene.to);
  if (change > 0 && change < 1) {
    settle(other, cell, cells, scene.from);
    tile.x = mix(other.x, tile.x, change);
    tile.y = mix(other.y, tile.y, change) + Math.sin(Math.PI * change) * 0.12;
    tile.z = mix(other.z, tile.z, change);
    tile.w = mix(other.w, tile.w, change);
    tile.h = mix(other.h, tile.h, change);
    tile.d = mix(other.d, tile.d, change);
  }
  tile.mark = 1;

  if (phase >= lands) {
    tile.glow =
      0.9 * Math.exp((-(phase - lands) * LOOP_SECONDS) / 0.9);
    return;
  }

  // Still on its way: begin as a loose piece above the first plate…
  const angle = random(index, 1) * Math.PI * 2;
  const radius = Math.sqrt(random(index, 2)) * 0.8;
  const startY = mix(0.98, 1.45, random(index, 3));
  const fall = clamp((phase - CLOUD_ENDS) / (lands - CLOUD_ENDS));
  const appear = smoothstep(0, 0.035, phase);
  const eased = mix(fall, fall * fall * (3 - 2 * fall), 0.6);
  const sorted = smoothstep(0.3, 0.8, fall);
  const aligned = smoothstep(0.2, 0.92, fall);

  const tumble = axisAngle(
    random(index, 4) - 0.5,
    random(index, 5) - 0.5,
    random(index, 6) - 0.5,
    random(index, 7) * 6.283 + scene.time * mix(0.25, 0.7, seed),
  );
  // …and settle towards the finished cell on the way down.
  turn(tile, turnTowards(tumble, FACE_UP, smoothstep(0.12, 0.62, fall)));
  tile.x = mix(Math.cos(angle) * radius, tile.x, aligned);
  tile.z = mix(Math.sin(angle) * radius, tile.z, aligned);
  tile.y =
    mix(startY, tile.y, eased) +
    0.14 * (1 - smoothstep(0, CLOUD_ENDS, phase)) * (1 - fall);
  tile.w = mix(0.062 + 0.03 * random(index, 8), tile.w, sorted) * appear;
  tile.h = mix(0.074 + 0.034 * random(index, 9), tile.h, sorted) * appear;
  tile.d = mix(0.009, tile.d, sorted) * appear;
  tile.order = sorted;
}

/* ----------------------------------------------------------------- sheet */

function placeSheet(tile: Tile, index: number, scene: SceneInput) {
  reset(tile);
  const rows = Math.ceil(scene.count / COLUMNS);
  const column = index % COLUMNS;
  const row = Math.floor(index / COLUMNS);
  const pitch = Math.min(2.04 / rows, 0.17);
  tile.x = (column - (COLUMNS - 1) / 2) * 0.178;
  tile.y = -(row - (rows - 1) / 2) * pitch;
  tile.w = 0.079;
  tile.h = pitch * 0.38;
  tile.d = 0.016;
  tile.mark = row === 0 ? 0 : 1;
  tile.dim = row === 0 ? 0 : 0.16 + 0.12 * random(index, 1);
  // A reading line passes down the sheet, as if someone were checking it.
  const line = wrap(scene.time * 2.2, rows + 6);
  const near = Math.exp(-((row - line) ** 2) / 1.6);
  tile.glow = near * 0.5;
  tile.z = near * 0.05 + (row === 0 ? 0.03 : 0);
}

/* ------------------------------------------------------------------ bars */

function placeBars(tile: Tile, index: number, scene: SceneInput) {
  reset(tile);
  const levels = Math.ceil(scene.count / COLUMNS);
  const column = index % COLUMNS;
  const level = Math.floor(index / COLUMNS);
  const breathe = 0.025 * Math.sin(scene.time * 0.9 + column * 0.8);
  const height = 1.92 * (BAR_PROFILE[column] * 0.95 + breathe + 0.025);
  tile.x = (column - (COLUMNS - 1) / 2) * 0.18;
  tile.y = -1 + ((level + 0.5) / levels) * height;
  tile.w = 0.069;
  tile.h = (height / levels / 2) * 0.76;
  tile.d = 0.075;
  tile.dim = 0.3 * (1 - level / levels);
  tile.glow = level === levels - 1 ? 0.35 : 0;
}

/* ----------------------------------------------------------------- voice */

function placeVoice(tile: Tile, index: number, scene: SceneInput) {
  reset(tile);
  const levels = 6;
  const columns = Math.ceil(scene.count / levels);
  const column = index % columns;
  const level = Math.floor(index / columns);
  const pitch = 2.42 / columns;
  const x = (column - (columns - 1) / 2) * pitch;
  const t = scene.time;
  const words = 0.3 + 0.7 * Math.abs(Math.sin(x * 2.9 - t * 1.3));
  const sound = Math.abs(
    Math.sin(x * 15.1 + t * 3.7) * Math.cos(x * 6.3 - t * 2.1),
  );
  // Speech on the left calms down into even order lines on the right.
  const calm = smoothstep(-0.05, 0.6, x);
  const height = mix(0.16 + 1.5 * words * (0.25 + 0.75 * sound), 0.96, calm);
  tile.x = x;
  tile.y = ((level + 0.5) / levels - 0.5) * height;
  tile.w = pitch * mix(0.3, 0.42, calm);
  tile.h = (height / levels / 2) * mix(0.8, 0.62, calm);
  tile.d = 0.03;
  tile.order = smoothstep(-0.75, 0.35, x);
}

/* ------------------------------------------------------------------ odds */

const BINS = 20;
const REACH = 2.5;
const WIDE = 0.45;
const NARROW = 0.165;
const TILE_AREA_TOTAL = 0.9;

type OddsPlan = { bin: Uint8Array; level: Uint8Array };
const oddsPlans = new Map<number, OddsPlan>();

/** Shares tiles out over the bins of a normal curve, leaving none over. */
function planOdds(count: number): OddsPlan {
  const known = oddsPlans.get(count);
  if (known) return known;
  const weights = Array.from({ length: BINS }, (_, bin) => {
    const z = ((bin + 0.5) / BINS) * 2 * REACH - REACH;
    return Math.exp((-z * z) / 2);
  });
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const exact = weights.map((weight) => (weight / total) * count);
  const shares = exact.map(Math.floor);
  const spare = count - shares.reduce((sum, share) => sum + share, 0);
  exact
    .map((value, bin) => ({ bin, rest: value - Math.floor(value) }))
    .sort((a, b) => b.rest - a.rest || a.bin - b.bin)
    .slice(0, spare)
    .forEach(({ bin }) => shares[bin]++);

  const plan = { bin: new Uint8Array(count), level: new Uint8Array(count) };
  let index = 0;
  shares.forEach((share, bin) => {
    for (let level = 0; level < share; level++, index++) {
      plan.bin[index] = bin;
      plan.level[index] = level;
    }
  });
  oddsPlans.set(count, plan);
  return plan;
}

/**
 * A bell curve built from equal pieces of probability. As the spread shrinks,
 * tiles get narrower and taller by the same factor, so the area never changes.
 */
function placeOdds(tile: Tile, index: number, scene: SceneInput) {
  reset(tile);
  const plan = planOdds(scene.count);
  const z = ((plan.bin[index] + 0.5) / BINS) * 2 * REACH - REACH;
  const spread = WIDE * (NARROW / WIDE) ** clamp(scene.progress);
  const width = ((2 * REACH) / BINS) * spread;
  const height = TILE_AREA_TOTAL / scene.count / width;
  tile.x = z * spread;
  tile.y = -1.02 + (plan.level[index] + 0.5) * height;
  tile.w = (width / 2) * 0.86;
  tile.h = (height / 2) * 0.86;
  tile.d = 0.055;
  // The unlikely ends are the last to be settled.
  tile.order = smoothstep(
    Math.abs(z) / REACH - 0.35,
    Math.abs(z) / REACH + 0.25,
    clamp(scene.progress) * 1.3 - 0.1,
  );
}

/* -------------------------------------------------------------- calendar */

const DAYS = 35;
const CALL_DAY = 17;

function placeCalendar(tile: Tile, index: number, scene: SceneInput) {
  reset(tile);
  const day = index % DAYS;
  const layer = Math.floor(index / DAYS);
  const chosen = day === CALL_DAY;
  const lift = chosen ? 0.2 + 0.03 * Math.sin(scene.time * 1.6) : 0;
  tile.x = ((day % 7) - 3) * 0.32;
  tile.y = (2 - Math.floor(day / 7)) * 0.32;
  tile.z = lift - layer * 0.04;
  tile.w = 0.138;
  tile.h = 0.132;
  tile.d = 0.015;
  tile.dim = chosen ? 0 : 0.62;
  tile.glow = chosen && layer === 0 ? 0.5 : 0;
}

export const FORMATIONS = {
  funnel: {
    size: [2.6, 3.4],
    tilt: [0.5, -0.66],
    still: 120,
    place: placeFunnel,
  },
  sheet: { size: [2.4, 2.4], tilt: [0.2, -0.46], still: 120, place: placeSheet },
  bars: { size: [2.4, 2.4], tilt: [0.24, -0.5], still: 120, place: placeBars },
  voice: { size: [2.7, 2.2], tilt: [0.14, -0.38], still: 120, place: placeVoice },
  odds: { size: [2.5, 2.5], tilt: [0.16, 0.4], still: 120, place: placeOdds },
  calendar: {
    size: [2.4, 1.9],
    tilt: [0.42, -0.4],
    still: DAYS,
    place: placeCalendar,
  },
} satisfies Record<string, Formation>;

export type FormationId = keyof typeof FORMATIONS;
