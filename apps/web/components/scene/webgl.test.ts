import { describe, expect, it } from "vitest";

import { parseColor } from "./webgl";

const NAVY = "#110e2b";

describe("parseColor", () => {
  it("reads a hex color", () => {
    expect(parseColor("#ff0033", NAVY)).toEqual([1, 0, 0.2]);
  });

  it("reads the form in which browsers report a mix in sRGB", () => {
    // Chrome 139, Firefox 140 and WebKit 26 all answer like this.
    expect(
      parseColor("color(srgb 0.0353639 0.0353633 0.0443587)", NAVY),
    ).toEqual([0.0353639, 0.0353633, 0.0443587]);
  });

  it("keeps vivid colors within what a screen can show", () => {
    // The primary color of the violet theme, as Chrome reports it.
    expect(parseColor("color(srgb 0.555927 0.31826 1.0277)", NAVY)).toEqual([
      0.555927, 0.31826, 1,
    ]);
    expect(parseColor("color(srgb -0.012 0.5 0.5)", NAVY)).toEqual([
      0, 0.5, 0.5,
    ]);
  });

  it("takes the fallback instead of guessing", () => {
    // Read as red, green and blue, this white would turn red.
    expect(parseColor("oklch(0.985 0 0)", "#ffffff")).toEqual([1, 1, 1]);
    expect(parseColor("", "#ffffff")).toEqual([1, 1, 1]);
  });
});
