/** The small part of WebGL2 the scene needs, without a 3D library. */
import { clamp } from "./math";

export function createProgram(
  gl: WebGL2RenderingContext,
  vertex: string,
  fragment: string,
) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const logs = gl.getAttachedShaders(program).map(gl.getShaderInfoLog, gl);
    throw new Error([gl.getProgramInfoLog(program), ...logs].join("\n"));
  }
  const uniforms: Record<string, WebGLUniformLocation> = {};
  const total = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < total; i++) {
    const { name } = gl.getActiveUniform(program, i);
    uniforms[name] = gl.getUniformLocation(program, name);
  }
  return { program, uniforms };
}

/**
 * Describes interleaved float attributes. `perInstance` data advances once per
 * tile rather than once per corner.
 */
export function bindAttributes(
  gl: WebGL2RenderingContext,
  buffer: WebGLBuffer,
  firstLocation: number,
  sizes: number[],
  perInstance: boolean,
) {
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  const stride = sizes.reduce((sum, size) => sum + size, 0) * 4;
  let offset = 0;
  sizes.forEach((size, index) => {
    const location = firstLocation + index;
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, stride, offset);
    if (perInstance) gl.vertexAttribDivisor(location, 1);
    offset += size * 4;
  });
}

const ROUNDING = 4;

/**
 * A rounded, bevelled slab. Corners are stored as directions rather than
 * positions, so the vertex shader can keep the rounding even at any size.
 */
export function slabGeometry() {
  const outline: number[][] = [];
  for (let corner = 0; corner < 4; corner++) {
    const signX = corner === 0 || corner === 3 ? 1 : -1;
    const signY = corner < 2 ? 1 : -1;
    for (let step = 0; step <= ROUNDING; step++) {
      const angle = (corner + step / ROUNDING) * (Math.PI / 2);
      outline.push([signX, signY, Math.cos(angle), Math.sin(angle)]);
    }
  }
  const points = outline.length;
  const vertices: number[] = [];
  // Four rings, front to back. Normals turn over the bevel, so its edge
  // catches the light as if it were round.
  for (const [side, inset, lift] of [
    [1, 1, 0],
    [1, 0, 1],
    [-1, 0, 1],
    [-1, 1, 0],
  ]) {
    for (const [x, y, dx, dy] of outline) {
      const normal = inset ? [0, 0, side] : [dx, dy, 0];
      vertices.push(x, y, dx, dy, side, inset, lift, ...normal);
    }
  }

  const indices: number[] = [];
  for (let i = 2; i < points; i++) {
    indices.push(0, i - 1, i);
    const back = points * 3;
    indices.push(back, back + i, back + i - 1);
  }
  for (let ring = 0; ring < 3; ring++) {
    for (let i = 0; i < points; i++) {
      const next = (i + 1) % points;
      const a = ring * points + i;
      const b = ring * points + next;
      const c = a + points;
      const d = b + points;
      indices.push(a, c, b, b, c, d);
    }
  }
  return {
    vertices: new Float32Array(vertices),
    indices: new Uint16Array(indices),
  };
}

/**
 * Three numbers from 0 to 1, out of `#rrggbb` or the form in which browsers
 * report a mix in sRGB. Vivid colors come out of a mix slightly beyond 1.
 */
export function parseColor(value: string, fallback: string) {
  const mix = /^color\(srgb ([\d.e+-]+) ([\d.e+-]+) ([\d.e+-]+)/.exec(value);
  if (mix) return mix.slice(1).map((part) => clamp(Number(part)));
  const hex = /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;
  return [1, 3, 5].map(
    (start) => parseInt(hex.slice(start, start + 2), 16) / 255,
  );
}
