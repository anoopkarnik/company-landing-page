import {
  FORMATIONS,
  createTile,
  funnelPlates,
  type FormationId,
} from "./formations";
import { rotate } from "./math";
import { flatten, viewOf } from "./stage";

const CORNERS = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
] as const;
/** Same moment as the live scene's first frame (START_TIME in engine.ts). */
const MOMENT = 12.5;

/** Tiles share a few colors, so a whole color can be drawn as one path. */
function fillOf(order: number, dim: number) {
  const done = Math.round(order * 4) * 25;
  const quiet = Math.round(dim * 10) * 10;
  const color = `color-mix(in srgb, var(--scene-done, #22bef8) ${done}%, var(--scene-raw, #ea22e9))`;
  return quiet
    ? `color-mix(in srgb, var(--background) ${quiet}%, ${color})`
    : color;
}

const point = (x: number, y: number) => `${x.toFixed(3)} ${y.toFixed(3)}`;

/**
 * One formation as a flat drawing. It is part of the server's HTML, so the
 * page has its picture before any script runs, and it stays for people who
 * turn motion off or have no graphics card.
 */
export function SceneStill({
  formation,
  progress = 0.7,
  plates = 0,
  className,
}: {
  formation: FormationId;
  progress?: number;
  plates?: number;
  className?: string;
}) {
  const { size, place, still: count } = FORMATIONS[formation];
  const view = viewOf(formation);
  const tile = createTile();
  const paths = new Map<string, string[]>();

  for (let index = 0; index < count; index++) {
    place(tile, index, {
      count,
      time: MOMENT,
      progress,
      from: "screenshots",
      to: "screenshots",
      swap: 1,
    });
    if (tile.w < 0.004) continue;
    const q = { x: tile.qx, y: tile.qy, z: tile.qz, w: tile.qw };
    const outline = CORNERS.map(([sx, sy]) => {
      const [x, y, z] = rotate(q, sx * tile.w, sy * tile.h, tile.d);
      const flat = flatten(view, tile.x + x, tile.y + y, tile.z + z);
      return point(flat.x, flat.y);
    });
    const fill = fillOf(tile.order, tile.dim);
    if (!paths.has(fill)) paths.set(fill, []);
    paths.get(fill).push(`M${outline.join("L")}Z`);
  }

  const sheets = funnelPlates(plates).map(({ y, half }) =>
    CORNERS.map(([sx, sz]) => {
      const flat = flatten(view, sx * half, y, sz * half);
      return point(flat.x, flat.y);
    }).join(" "),
  );

  return (
    <svg
      viewBox={`${-size[0] / 2} ${-size[1] / 2} ${size[0]} ${size[1]}`}
      className={className}
      aria-hidden="true"
      focusable="false"
      overflow="visible"
    >
      {sheets.map((points) => (
        <polygon
          key={points}
          // Browsers may round the last decimal differently from the server.
          suppressHydrationWarning
          points={points}
          fill="var(--scene-glass, #8f9bff)"
          fillOpacity="0.08"
          stroke="var(--scene-glass, #8f9bff)"
          strokeOpacity="0.7"
          strokeWidth="0.006"
        />
      ))}
      {[...paths].map(([fill, shapes]) => (
        <path
          key={fill}
          suppressHydrationWarning
          d={shapes.join("")}
          style={{ fill, stroke: "var(--background)" }}
          strokeWidth="0.006"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}
