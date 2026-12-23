export type Quat = { x: number; y: number; z: number; w: number };

export const clamp = (value: number, low = 0, high = 1) =>
  value < low ? low : value > high ? high : value;

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export const smoothstep = (low: number, high: number, value: number) => {
  const t = clamp((value - low) / (high - low));
  return t * t * (3 - 2 * t);
};

/** Remainder that stays positive, so loops also work for negative counts. */
export const wrap = (value: number, size: number) =>
  ((value % size) + size) % size;

/** The same pseudo-random number in [0, 1) for the same tile, everywhere. */
export function random(index: number, channel: number) {
  let h = Math.imul(index + 1, 0x9e3779b1) ^ Math.imul(channel + 7, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
}

export function axisAngle(
  x: number,
  y: number,
  z: number,
  angle: number,
): Quat {
  const length = Math.hypot(x, y, z) || 1;
  const s = Math.sin(angle / 2) / length;
  return { x: x * s, y: y * s, z: z * s, w: Math.cos(angle / 2) };
}

export function multiply(a: Quat, b: Quat): Quat {
  return {
    x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
    y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
    z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
    w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
  };
}

/** Rotates a point; returns a new array of three numbers. */
export function rotate(q: Quat, x: number, y: number, z: number) {
  const tx = 2 * (q.y * z - q.z * y);
  const ty = 2 * (q.z * x - q.x * z);
  const tz = 2 * (q.x * y - q.y * x);
  return [
    x + q.w * tx + q.y * tz - q.z * ty,
    y + q.w * ty + q.z * tx - q.x * tz,
    z + q.w * tz + q.x * ty - q.y * tx,
  ] as const;
}

/** Turns `a` towards `b` the short way round. */
export function turnTowards(a: Quat, b: Quat, t: number): Quat {
  const side = a.x * b.x + a.y * b.y + a.z * b.z + a.w * b.w < 0 ? -1 : 1;
  const x = mix(a.x, b.x * side, t);
  const y = mix(a.y, b.y * side, t);
  const z = mix(a.z, b.z * side, t);
  const w = mix(a.w, b.w * side, t);
  const length = Math.hypot(x, y, z, w) || 1;
  return { x: x / length, y: y / length, z: z / length, w: w / length };
}
