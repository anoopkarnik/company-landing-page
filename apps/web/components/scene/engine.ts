/**
 * Draws the scene. One fixed canvas sits behind the page; each `Beat` names an
 * element to draw on and the section that brings it in. Scrolling blends the
 * tiles from one formation to the next.
 */
import {
  FORMATIONS,
  FUNNEL_REST,
  createTile,
  funnelPlates,
  type FormationId,
  type ProjectKind,
  type SceneInput,
  type Tile,
} from "./formations";
import {
  axisAngle,
  clamp,
  mix,
  multiply,
  random,
  rotate,
  smoothstep,
  turnTowards,
  type Quat,
} from "./math";
import {
  GLASS_FRAGMENT,
  GLASS_VERTEX,
  TILE_FRAGMENT,
  TILE_VERTEX,
} from "./shaders";
import { plateCorner, viewOf } from "./stage";
import { blendAt, passage, stopFor, tileMix, type Stop } from "./timeline";
import {
  bindAttributes,
  createProgram,
  parseColor,
  slabGeometry,
} from "./webgl";

export type Beat = {
  formation: FormationId;
  /** The element the formation is fitted into. */
  stage: HTMLElement;
  /** The section whose scrolling brings the formation in. */
  trigger: HTMLElement;
};

export type Scene = {
  setBeats: (beats: Beat[]) => void;
  setProject: (kind: ProjectKind) => void;
  setLabels: (labels: HTMLElement[]) => void;
  destroy: () => void;
};

/** The moment shown in the still image, so the live scene can take over. */
export const START_TIME = 12.5;

const TILE_LAYOUT = [4, 4, 4, 4];
const GLASS_LAYOUT = [3, 4, 3, 3, 4];
const GLASS_FLOATS = 17;
const MAX_GLASS = 160;
/** A long lens: things far from the centre are barely distorted. */
const CAMERA_HEIGHTS = 2.4;
const FACE_UP = axisAngle(1, 0, 0, -Math.PI / 2);
const KINDS: ProjectKind[] = ["screenshots", "reports", "orders"];
/** Pixel ratios to step down through when frames take too long. */
const SHARPNESS = [1.75, 1.3, 1, 0.75];

type Placed = Beat & { stop: Stop; top: number; height: number };
type View = { x: number; y: number; scale: number; turn: Quat; near: boolean };

export function startScene(
  canvas: HTMLCanvasElement,
  { onReady, onFail }: { onReady: () => void; onFail: () => void },
): Scene | null {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
    // Without a graphics card the still image is the better experience.
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl) return null;

  const tileProgram = createProgram(gl, TILE_VERTEX, TILE_FRAGMENT);
  const glassProgram = createProgram(gl, GLASS_VERTEX, GLASS_FRAGMENT);

  const small = window.innerWidth < 768;
  const count = small ? 144 : 240;
  const seeds = Float32Array.from({ length: count }, (_, i) => random(i, 0));
  const drift = Float32Array.from({ length: count }, (_, i) => random(i, 11));

  /* -------------------------------------------------------------- buffers */
  const slab = slabGeometry();
  const tileArray = gl.createVertexArray();
  gl.bindVertexArray(tileArray);
  const slabBuffer = gl.createBuffer();
  bindAttributes(gl, slabBuffer, 0, [4, 3, 3], false);
  gl.bufferData(gl.ARRAY_BUFFER, slab.vertices, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, slab.indices, gl.STATIC_DRAW);
  const tileData = new Float32Array(count * 16);
  const tileBuffer = gl.createBuffer();
  bindAttributes(gl, tileBuffer, 3, TILE_LAYOUT, true);
  gl.bufferData(gl.ARRAY_BUFFER, tileData.byteLength, gl.DYNAMIC_DRAW);

  const glassArray = gl.createVertexArray();
  gl.bindVertexArray(glassArray);
  const cornerBuffer = gl.createBuffer();
  bindAttributes(gl, cornerBuffer, 0, [2], false);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW,
  );
  const glassData = new Float32Array(MAX_GLASS * GLASS_FLOATS);
  const glassBuffer = gl.createBuffer();
  bindAttributes(gl, glassBuffer, 1, GLASS_LAYOUT, true);
  gl.bufferData(gl.ARRAY_BUFFER, glassData.byteLength, gl.DYNAMIC_DRAW);
  gl.bindVertexArray(null);

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.clearColor(0, 0, 0, 0);

  /* ---------------------------------------------------------------- state */
  const input: SceneInput = {
    count,
    time: START_TIME,
    progress: 0,
    from: "screenshots",
    to: "screenshots",
    swap: 1,
  };
  let waiting: ProjectKind | null = null;
  let beats: Beat[] = [];
  let placed: Placed[] = [];
  let labels: HTMLElement[] = [];
  let width = 1;
  let height = 1;
  let sharpness = small ? 1 : 0;
  let colors = readColors();
  let request = 0;
  let last = 0;
  let ready = false;
  const lean = { x: 0, y: 0 };
  const cursor = { x: 0, y: 0, seen: false, strength: 0 };
  const pace = { frames: 0, spent: 0, settled: 0 };
  const near = createTile();
  const far = createTile();
  const pose = createTile();

  function readColors() {
    // Most themes write their colors as `oklch(…)`. The browser converts them:
    // it reports every mix in sRGB in one form. The canvas holds no text, so
    // its text color is free for that.
    const read = (name: string, fallback: string) => {
      canvas.style.color = `color-mix(in srgb, var(${name}, ${fallback}) 100%, transparent)`;
      return parseColor(getComputedStyle(canvas).color, fallback);
    };
    return {
      dark: document.documentElement.classList.contains("dark"),
      raw: read("--scene-raw", "#ea22e9"),
      rawAlt: read("--scene-raw-alt", "#7b4dff"),
      done: read("--scene-done", "#22bef8"),
      ink: read("--scene-ink", "#0f0b30"),
      paper: read("--scene-paper", "#f3f1ff"),
      glass: read("--scene-glass", "#8f9bff"),
      ground: read("--background", "#110e2b"),
    };
  }

  /* --------------------------------------------------------------- layout */
  function measure() {
    const scroll = window.scrollY;
    placed = beats
      // A stage that is hidden at this screen size takes no part.
      .filter((beat) => beat.stage.offsetWidth > 0)
      .map((beat) => {
        const stage = beat.stage.getBoundingClientRect();
        const section = beat.trigger.getBoundingClientRect();
        // Stacked above its section, as on a phone, the stage would scroll away
        // before the section could bring anything in. It leads itself there.
        const box = stage.bottom <= section.top ? stage : section;
        const top = box.top + scroll;
        return {
          ...beat,
          top,
          height: box.height,
          stop: stopFor(top, box.height, window.innerHeight),
        };
      })
      .sort((a, b) => a.stop.start - b.stop.start);
    wake();
  }

  function resize() {
    width = canvas.clientWidth || 1;
    height = canvas.clientHeight || 1;
    const ratio = Math.min(window.devicePixelRatio || 1, SHARPNESS[sharpness]);
    const pixelWidth = Math.round(width * ratio);
    const pixelHeight = Math.round(height * ratio);
    // Setting either size clears the canvas, so only do it on a real change.
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
      gl.viewport(0, 0, pixelWidth, pixelHeight);
    }
    measure();
  }

  function look(beat: Placed): View {
    const box = beat.stage.getBoundingClientRect();
    const [boxWidth, boxHeight] = FORMATIONS[beat.formation].size;
    return {
      x: box.left + box.width / 2 - width / 2,
      y: height / 2 - (box.top + box.height / 2),
      scale: Math.min(box.width / boxWidth, box.height / boxHeight),
      turn: viewOf(beat.formation, lean.x, lean.y),
      near: box.bottom > -height * 0.2 && box.top < height * 1.2,
    };
  }

  /** Puts a formation's tile where it belongs on the page, in pixels. */
  function toPage(tile: Tile, view: View) {
    const [x, y, z] = rotate(view.turn, tile.x, tile.y, tile.z);
    tile.x = view.x + x * view.scale;
    tile.y = view.y + y * view.scale;
    tile.z = z * view.scale;
    const { qx, qy, qz, qw } = tile;
    const q = multiply(view.turn, { x: qx, y: qy, z: qz, w: qw });
    tile.qx = q.x;
    tile.qy = q.y;
    tile.qz = q.z;
    tile.qw = q.w;
    tile.w *= view.scale;
    tile.h *= view.scale;
    tile.d *= view.scale;
  }

  /** A tile on its way from one formation to the next. */
  function fly(index: number, change: number) {
    const arc = Math.sin(Math.PI * change);
    const seed = seeds[index];
    const sway = drift[index] - 0.5;
    pose.x = mix(near.x, far.x, change) + arc * sway * width * 0.06;
    pose.y = mix(near.y, far.y, change) + arc * sway * height * 0.18;
    pose.z = mix(near.z, far.z, change) + arc * (0.04 + 0.2 * seed) * height;
    let q = turnTowards(
      { x: near.qx, y: near.qy, z: near.qz, w: near.qw },
      { x: far.qx, y: far.qy, z: far.qz, w: far.qw },
      change,
    );
    q = multiply(axisAngle(sway, 0.6, seed - 0.5, arc * 2.4), q);
    pose.qx = q.x;
    pose.qy = q.y;
    pose.qz = q.z;
    pose.qw = q.w;
    pose.w = mix(near.w, far.w, change);
    pose.h = mix(near.h, far.h, change);
    pose.d = mix(near.d, far.d, change);
    // Every new project arrives as a mess again.
    pose.order = mix(near.order, far.order, change) * (1 - 0.92 * arc);
    pose.alpha = mix(near.alpha, far.alpha, change) * (small ? 1 - 0.6 * arc : 1);
    pose.glow = mix(near.glow, far.glow, change);
    pose.dim = mix(near.dim, far.dim, change) * (1 - arc);
    pose.mark = mix(near.mark, far.mark, change);
  }

  /** Tiles make way for the cursor. */
  function avoidCursor(tile: Tile, camera: number) {
    if (cursor.strength < 0.01) return;
    const reach = 150;
    const scale = 1 / (1 - tile.z / camera);
    const dx = tile.x * scale - cursor.x;
    const dy = tile.y * scale - cursor.y;
    const distance = Math.hypot(dx, dy);
    if (distance >= reach || distance < 0.001) return;
    const push = (1 - distance / reach) ** 2 * cursor.strength;
    tile.x += (dx / distance) * push * 52;
    tile.y += (dy / distance) * push * 52;
    tile.z += push * 40;
  }

  function writeTile(index: number, tile: Tile) {
    const at = index * 16;
    tileData[at] = tile.x;
    tileData[at + 1] = tile.y;
    tileData[at + 2] = tile.z;
    tileData[at + 3] = tile.alpha;
    tileData[at + 4] = tile.qx;
    tileData[at + 5] = tile.qy;
    tileData[at + 6] = tile.qz;
    tileData[at + 7] = tile.qw;
    tileData[at + 8] = tile.w;
    tileData[at + 9] = tile.h;
    tileData[at + 10] = tile.d;
    tileData[at + 11] = tile.mark;
    tileData[at + 12] = tile.order;
    tileData[at + 13] = seeds[index];
    tileData[at + 14] = tile.glow;
    tileData[at + 15] = tile.dim;
  }

  /* ---------------------------------------------------------------- glass */
  type Pane = {
    y: number;
    x?: number;
    z?: number;
    half: [number, number];
    soft?: number;
    line?: number;
    fill: number;
    color: number[];
    light?: number;
  };
  let panes: Pane[] = [];

  /** Light a falling tile throws on the plate it is about to cross. */
  function addGlow(tile: Tile, plates: ReturnType<typeof funnelPlates>) {
    if (tile.order >= 1 || panes.length >= MAX_GLASS - 1) return;
    for (const plate of plates) {
      const above = tile.y - plate.y;
      if (above < -0.03 || above > 0.2) continue;
      const strength = (1 - clamp(above / 0.2)) ** 2;
      panes.push({
        x: tile.x,
        y: plate.y + 0.002,
        z: tile.z,
        half: [tile.w * 0.8, tile.h * 0.8],
        soft: 0.075,
        fill: 0.42 * strength,
        color: colors.raw.map((c, i) => mix(c, colors.done[i], tile.order)),
        light: colors.dark ? 0.85 : 0,
      });
      return;
    }
  }

  function drawGlass(view: View, strength: number, camera: number) {
    const plates = funnelPlates(labels.length || 5);
    for (const plate of plates) {
      const half: [number, number] = [plate.half, plate.half];
      panes.push(
        { y: plate.y, half, line: 0.85, fill: 0.1, color: colors.glass },
        { y: plate.y - 0.026, half, line: 0.3, fill: 0, color: colors.glass },
      );
    }
    panes.push({
      y: FUNNEL_REST - 0.03,
      half: [0.62, 0.42],
      soft: 0.34,
      fill: colors.dark ? 0.2 : 0.16,
      color: colors.dark ? colors.done : colors.glass,
    });
    // Seen from above, so the lowest pane is the furthest away.
    panes.sort((a, b) => a.y - b.y);

    const facing = multiply(view.turn, FACE_UP);
    panes.forEach((pane, index) => {
      const [x, y, z] = rotate(view.turn, pane.x ?? 0, pane.y, pane.z ?? 0);
      glassData.set(
        [
          view.x + x * view.scale,
          view.y + y * view.scale,
          z * view.scale,
          facing.x,
          facing.y,
          facing.z,
          facing.w,
          pane.half[0] * view.scale,
          pane.half[1] * view.scale,
          (pane.soft ?? 0) * view.scale,
          (pane.soft ? 0.02 : 0.1) * view.scale,
          (pane.line ?? 0) * strength,
          pane.fill * strength,
          pane.color[0],
          pane.color[1],
          pane.color[2],
          pane.light ?? 0,
        ],
        index * GLASS_FLOATS,
      );
    });

    gl.useProgram(glassProgram.program);
    setCamera(glassProgram.uniforms, camera);
    gl.bindVertexArray(glassArray);
    gl.bindBuffer(gl.ARRAY_BUFFER, glassBuffer);
    gl.bufferSubData(
      gl.ARRAY_BUFFER,
      0,
      glassData.subarray(0, panes.length * GLASS_FLOATS),
    );
    gl.depthMask(false);
    gl.disable(gl.CULL_FACE);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, panes.length);
    gl.depthMask(true);
  }

  function setCamera(
    uniforms: Record<string, WebGLUniformLocation>,
    camera: number,
  ) {
    const front = camera * 0.4;
    const back = camera * 0.6;
    const slope =
      -(2 + (back - front) / camera) / (front + back);
    gl.uniform3f(uniforms.uView, width / 2, height / 2, camera);
    gl.uniform2f(
      uniforms.uDepth,
      -(1 - front / camera) - slope * front,
      slope,
    );
  }

  function moveLabels(beat: Placed, view: View, strength: number, camera: number) {
    if (labels.length === 0) return;
    const box = beat.stage.getBoundingClientRect();
    funnelPlates(labels.length).forEach((plate, index) => {
      const [x, y, z] = rotate(view.turn, ...plateCorner(plate));
      const scale = 1 / (1 - (z * view.scale) / camera);
      const left = (view.x + x * view.scale) * scale + width / 2 - box.left;
      const top = height / 2 - (view.y + y * view.scale) * scale - box.top;
      const { style } = labels[index];
      style.transform = `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px)`;
      style.opacity = strength.toFixed(2);
    });
  }

  /* ---------------------------------------------------------------- frame */
  function draw() {
    const scroll = window.scrollY + window.innerHeight / 2;
    const blend = blendAt(
      scroll,
      placed.map((beat) => beat.stop),
      window.innerHeight,
    );
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (!blend) return false;
    const from = placed[blend.from];
    const to = placed[blend.to];
    const fromView = look(from);
    const toView = to === from ? fromView : look(to);
    if (!fromView.near && !toView.near) return false;

    const camera = height * CAMERA_HEIGHTS;
    const plates = funnelPlates(labels.length || 5);
    panes = [];
    const funnel =
      from.formation === "funnel" ? 1 - smoothstep(0, 0.45, blend.mix) : 0;

    for (let index = 0; index < count; index++) {
      const change = to === from ? 0 : tileMix(blend.mix, seeds[index]);
      let tile = near;
      if (change < 1) {
        input.progress = passage(scroll, from.top, from.height);
        FORMATIONS[from.formation].place(near, index, input);
        if (funnel > 0 && change === 0) addGlow(near, plates);
        toPage(near, fromView);
      }
      if (change > 0) {
        input.progress = passage(scroll, to.top, to.height);
        FORMATIONS[to.formation].place(far, index, input);
        toPage(far, toView);
        tile = far;
      }
      if (change > 0 && change < 1) {
        fly(index, change);
        tile = pose;
      }
      avoidCursor(tile, camera);
      writeTile(index, tile);
    }

    const { uniforms } = tileProgram;
    gl.useProgram(tileProgram.program);
    setCamera(uniforms, camera);
    gl.uniform3fv(uniforms.uRaw, colors.raw);
    gl.uniform3fv(uniforms.uRawAlt, colors.rawAlt);
    gl.uniform3fv(uniforms.uDone, colors.done);
    gl.uniform3fv(uniforms.uInk, colors.ink);
    gl.uniform3fv(uniforms.uPaper, colors.paper);
    gl.uniform3fv(uniforms.uGround, colors.ground);
    gl.uniform1f(uniforms.uDark, colors.dark ? 1 : 0);
    gl.uniform3f(
      uniforms.uKind,
      KINDS.indexOf(input.from),
      KINDS.indexOf(input.to),
      input.swap,
    );
    gl.bindVertexArray(tileArray);
    gl.bindBuffer(gl.ARRAY_BUFFER, tileBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, tileData);
    gl.enable(gl.CULL_FACE);
    gl.drawElementsInstanced(
      gl.TRIANGLES,
      slab.indices.length,
      gl.UNSIGNED_SHORT,
      0,
      count,
    );
    if (funnel > 0) drawGlass(fromView, funnel, camera);
    if (from.formation === "funnel") {
      moveLabels(from, fromView, 1 - smoothstep(0, 0.2, blend.mix), camera);
    }
    return true;
  }

  /** Lowers the resolution when frames are slow, then gives up gracefully. */
  function keepPace(elapsed: number) {
    // Ignore the busy moments while the page itself is still starting.
    pace.settled += elapsed;
    if (pace.settled < 2 || elapsed > 0.25) return;
    pace.spent += elapsed;
    if (++pace.frames < 50) return;
    const average = pace.spent / pace.frames;
    pace.frames = 0;
    pace.spent = 0;
    if (average < 0.025) return;
    if (sharpness < SHARPNESS.length - 1) {
      sharpness++;
      resize();
    } else if (average > 0.06) {
      onFail();
    }
  }

  function tick(now: number) {
    request = 0;
    const elapsed = last ? Math.min((now - last) / 1000, 1) : 0;
    last = now;
    input.time += Math.min(elapsed, 0.05);

    const ease = 1 - Math.exp(-elapsed * 5);
    const active = cursor.seen ? 1 : 0;
    cursor.strength += (active - cursor.strength) * ease;
    lean.x += (active * (cursor.x / width) * 0.2 - lean.x) * ease;
    lean.y += (active * (-cursor.y / height) * 0.1 - lean.y) * ease;

    if (input.swap < 1) {
      input.swap = Math.min(1, input.swap + elapsed / (waiting ? 0.5 : 1.5));
    } else if (waiting) {
      input.from = input.to;
      input.to = waiting;
      input.swap = 0;
      waiting = null;
    }

    const visible = draw();
    if (!ready) {
      ready = true;
      onReady();
    }
    if (visible) {
      keepPace(elapsed);
      request = requestAnimationFrame(tick);
    } else {
      last = 0;
    }
  }

  function wake() {
    if (!request) request = requestAnimationFrame(tick);
  }

  /* --------------------------------------------------------------- events */
  const events = new AbortController();
  const { signal } = events;
  window.addEventListener("scroll", wake, { passive: true, signal });
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    window.addEventListener(
      "pointermove",
      (event) => {
        cursor.x = event.clientX - width / 2;
        cursor.y = height / 2 - event.clientY;
        cursor.seen = true;
      },
      { passive: true, signal },
    );
    document.documentElement.addEventListener(
      "pointerleave",
      () => {
        cursor.seen = false;
      },
      { signal },
    );
  }
  canvas.addEventListener(
    "webglcontextlost",
    (event) => {
      event.preventDefault();
      onFail();
    },
    { signal },
  );
  const sizes = new ResizeObserver(resize);
  sizes.observe(canvas);
  sizes.observe(document.body);
  const themes = new MutationObserver(() => {
    colors = readColors();
    wake();
  });
  themes.observe(document.documentElement, { attributeFilter: ["class"] });

  return {
    setBeats(next) {
      beats = next;
      measure();
    },
    setProject(kind) {
      if (kind !== (waiting ?? input.to)) waiting = kind;
      wake();
    },
    setLabels(next) {
      labels = next;
      wake();
    },
    destroy() {
      cancelAnimationFrame(request);
      request = -1;
      events.abort();
      sizes.disconnect();
      themes.disconnect();
      canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
