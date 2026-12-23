import { describe, expect, it } from "vitest";

import { canOptimizeImage } from "./image-hosts";

describe("canOptimizeImage", () => {
  it.each([
    "/logo.png",
    "https://pub-540add8b8ece44cab4963a5fe4abbf37.r2.dev/cms-images/life-os.png",
    "https://pub-482871a3bf4b4d1ca163bb95ce21ae2c.r2.dev/profile/founder.jpg",
    "https://raw.githubusercontent.com/anoopkarnik/portfolio/main/cover.png",
  ])("optimizes %s", (src) => {
    expect(canOptimizeImage(src)).toBe(true);
  });

  it.each([
    // The optimizer answers 400 for hosts it does not know.
    "https://images.example.com/photo.png",
    "https://pub-someone-else.r2.dev/photo.png",
    "https://raw.githubusercontent.com/someone-else/repo/main/cover.png",
    "http://pub-540add8b8ece44cab4963a5fe4abbf37.r2.dev/insecure.png",
    // It also refuses SVG, and has nothing to do for inline data.
    "/icons/logo.svg",
    "data:image/png;base64,AAAA",
    "//cdn.example.com/photo.png",
    "not a url",
    "",
  ])("leaves %s to a plain image tag", (src) => {
    expect(canOptimizeImage(src)).toBe(false);
  });
});
