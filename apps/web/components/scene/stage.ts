import { FORMATIONS, funnelPlates, type FormationId } from "./formations";
import { axisAngle, multiply, rotate, type Quat } from "./math";

/** Camera distance for the still image, in formation units. */
const STILL_CAMERA = 9;

/** The direction a formation is seen from, plus a slight lean to the cursor. */
export function viewOf(id: FormationId, leanX = 0, leanY = 0): Quat {
  const [x, y] = FORMATIONS[id].tilt;
  return multiply(axisAngle(1, 0, 0, x + leanY), axisAngle(0, 1, 0, y + leanX));
}

/** The corner of a plate that points right, where its label is attached. */
export function plateCorner(plate: { y: number; half: number }) {
  return [plate.half, plate.y, -plate.half] as const;
}

/** Flattens a point to the still image's plane; `depth` sorts back to front. */
export function flatten(view: Quat, x: number, y: number, z: number) {
  const [px, py, pz] = rotate(view, x, y, z);
  const near = 1 / (1 - pz / STILL_CAMERA);
  return { x: px * near, y: -py * near, depth: pz };
}

/** Where each plate's label starts, as a fraction of the stage. */
export function labelPositions(count: number) {
  const [width, height] = FORMATIONS.funnel.size;
  const view = viewOf("funnel");
  return funnelPlates(count).map((plate) => {
    const point = flatten(view, ...plateCorner(plate));
    return { left: 0.5 + point.x / width, top: 0.5 + point.y / height };
  });
}
