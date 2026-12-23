/**
 * GLSL for the scene. World units are CSS pixels: a point at z = 0 lands
 * exactly on the matching page pixel, which is how tiles stay attached to the
 * layout. Positive z comes towards the reader.
 */
const CAMERA = /* glsl */ `
uniform vec3 uView;  // half width, half height, camera distance
uniform vec2 uDepth; // maps z to the depth buffer

vec3 turn(vec4 q, vec3 v) {
  return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v);
}

vec4 project(vec3 world) {
  return vec4(
    world.xy / uView.xy,
    uDepth.x + uDepth.y * world.z,
    1.0 - world.z / uView.z
  );
}`;

export const TILE_VERTEX = /* glsl */ `#version 300 es
precision highp float;
layout(location = 0) in vec4 aCorner;   // which corner, then its rounding
layout(location = 1) in vec3 aShape;    // side, then bevel inset for xy and z
layout(location = 2) in vec3 aNormal;
layout(location = 3) in vec4 iPlace;    // position, alpha
layout(location = 4) in vec4 iTurn;
layout(location = 5) in vec4 iSize;     // half size, mark
layout(location = 6) in vec4 iLook;     // order, seed, glow, dim
${CAMERA}
out vec3 vNormal;
out vec3 vFace;   // -1 to 1 across the face, then which side
out vec4 vLook;
out vec2 vFade;   // alpha, mark

void main() {
  float radius = min(iSize.x, iSize.y) * 0.42;
  float bevel = min(radius * 0.55, iSize.z * 0.8);
  vec3 local = vec3(
    aCorner.xy * (iSize.xy - radius) + aCorner.zw * (radius - bevel * aShape.y),
    aShape.x * (iSize.z - bevel * aShape.z)
  );
  vNormal = turn(iTurn, aNormal);
  vFace = vec3(local.xy / max(iSize.xy, vec2(0.0001)), aNormal.z);
  vLook = iLook;
  vFade = vec2(iPlace.w, iSize.w);
  gl_Position = project(iPlace.xyz + turn(iTurn, local));
}`;

export const TILE_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
in vec3 vNormal;
in vec3 vFace;
in vec4 vLook;
in vec2 vFade;
uniform vec3 uRaw;
uniform vec3 uRawAlt;
uniform vec3 uDone;
uniform vec3 uInk;
uniform vec3 uPaper;
uniform vec3 uGround;
uniform vec3 uKind;   // project before, project after, progress of the change
uniform float uDark;
out vec4 color;

float box(vec2 p, vec2 middle, vec2 size) {
  vec2 edge = abs(p - middle) - size;
  vec2 soft = max(fwidth(p), vec2(0.001));
  vec2 inside = 1.0 - smoothstep(-soft, soft, edge);
  return inside.x * inside.y;
}

// A terminal screenshot: title bar, price line, rows of figures.
float screenshot(vec2 p) {
  float shape = box(p, vec2(-0.2, 0.74), vec2(0.56, 0.07));
  float line = 0.24 + 0.17 * sin(p.x * 4.6 + 0.6) + 0.09 * sin(p.x * 11.0);
  float soft = max(fwidth(p.y), 0.001);
  shape += (1.0 - smoothstep(0.05, 0.05 + 2.0 * soft, abs(p.y - line)))
    * step(abs(p.x), 0.76);
  for (int i = 0; i < 3; i++) {
    float y = -0.26 - 0.24 * float(i);
    shape += box(p, vec2(-0.42, y), vec2(0.34, 0.055));
    shape += box(p, vec2(0.5, y), vec2(0.26, 0.055));
  }
  return min(shape, 1.0);
}

// A report page: heading, small chart, two lines of notes.
float report(vec2 p) {
  float shape = box(p, vec2(-0.26, 0.74), vec2(0.5, 0.07));
  for (int i = 0; i < 5; i++) {
    float x = float(i);
    float tall = 0.16 + 0.07 * x + 0.1 * sin(x * 2.4 + 1.0);
    shape += box(p, vec2(-0.6 + 0.3 * x, -0.2 + tall), vec2(0.09, tall));
  }
  shape += box(p, vec2(-0.1, -0.5), vec2(0.66, 0.05));
  shape += box(p, vec2(-0.28, -0.74), vec2(0.48, 0.05));
  return min(shape, 1.0);
}

// A voice message: bars of a sound wave.
float voice(vec2 p) {
  float shape = 0.0;
  for (int i = 0; i < 8; i++) {
    float x = float(i);
    float tall = 0.14 + 0.5 * abs(sin(x * 1.9 + 0.5));
    shape += box(p, vec2(-0.7 + 0.2 * x, 0.0), vec2(0.055, tall));
  }
  return min(shape, 1.0);
}

float drawing(float kind, vec2 p) {
  return kind < 0.5 ? screenshot(p) : kind < 1.5 ? report(p) : voice(p);
}

// One value in a finished cell; lengths differ so it reads as data.
float value(vec2 p, float seed) {
  float size = 0.3 + 0.36 * seed;
  return box(p, vec2(-0.74 + size, 0.0), vec2(size, 0.2));
}

void main() {
  float order = vLook.x;
  float seed = vLook.y;
  vec3 raw = mix(uRaw, uRawAlt, smoothstep(0.35, 0.95, seed));
  vec3 base = mix(raw, uDone, order);

  if (vFade.y > 0.0 && vFace.z > 0.5) {
    float swap = smoothstep(seed * 0.6, seed * 0.6 + 0.4, uKind.z);
    float loose = mix(drawing(uKind.x, vFace.xy), drawing(uKind.y, vFace.xy), swap);
    float mark = mix(loose, value(vFace.xy, seed), smoothstep(0.45, 0.8, order));
    vec3 pen = mix(uPaper, uInk, order);
    base = mix(base, pen, mark * vFade.y * mix(0.92, 0.72, order));
  }

  vec3 normal = normalize(vNormal);
  float key = max(dot(normal, normalize(vec3(-0.42, 0.74, 0.58))), 0.0);
  float fill = max(dot(normal, normalize(vec3(0.8, 0.1, 0.45))), 0.0);
  float under = max(-normal.y, 0.0);
  vec3 lit = base * mix(0.62, 0.34, uDark)
    + base * key * mix(0.5, 0.86, uDark)
    + base * fill * 0.16
    + uRawAlt * under * 0.1;
  float shine = pow(max(dot(normal, normalize(vec3(-0.21, 0.37, 0.94))), 0.0), 48.0);
  lit += vec3(shine) * mix(0.1, 0.2, uDark);
  lit += base * vLook.z * mix(0.25, 0.85, uDark);
  lit = mix(lit, uGround, vLook.w);

  color = vec4(lit, 1.0) * vFade.x;
}`;

/** Glass plates, and the soft light tiles throw on them. */
export const GLASS_VERTEX = /* glsl */ `#version 300 es
precision highp float;
layout(location = 0) in vec2 aCorner;
layout(location = 1) in vec3 iPlace;
layout(location = 2) in vec4 iTurn;
layout(location = 3) in vec3 iSize;   // half width, half height, softness
layout(location = 4) in vec3 iStyle;  // corner radius, outline, fill
layout(location = 5) in vec4 iColor;  // rgb, then how much it adds light
${CAMERA}
out vec2 vPoint;
out vec2 vHalf;
out vec4 vStyle;
out vec4 vColor;

void main() {
  vPoint = aCorner * (iSize.xy + iSize.z + 2.0);
  vHalf = iSize.xy;
  vStyle = vec4(iStyle, iSize.z);
  vColor = iColor;
  gl_Position = project(iPlace + turn(iTurn, vec3(vPoint, 0.0)));
}`;

export const GLASS_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
in vec2 vPoint;
in vec2 vHalf;
in vec4 vStyle;
in vec4 vColor;
out vec4 color;

void main() {
  float radius = vStyle.x;
  vec2 q = abs(vPoint) - vHalf + radius;
  float edge = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
  float soft = max(vStyle.w, fwidth(edge));
  float inside = 1.0 - smoothstep(-soft, soft, edge);
  float width = fwidth(edge);
  float line = 1.0 - smoothstep(width * 0.6, width * 1.7, abs(edge + width));
  // Light falls across the glass from the top left.
  float sheen = 0.65 + 0.35 * (vPoint.y / vHalf.y - vPoint.x / vHalf.x);
  float alpha = vStyle.z * inside * (vStyle.w > 0.0 ? 1.0 : sheen)
    + vStyle.y * line * (0.55 + 0.45 * sheen);
  color = vec4(vColor.rgb * alpha, alpha * (1.0 - vColor.a));
}`;
