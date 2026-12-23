import { existsSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import {
  currentPicture,
  describePicture,
  isOutdated,
} from "./project-pictures";

const OLD_VALIDATION =
  "https://raw.githubusercontent.com/anoopkarnik/react-tailwind-portfolio/main/src/assets/images/project-covers/validation.png";
const OLD_WEBSITE =
  "https://pub-540add8b8ece44cab4963a5fe4abbf37.r2.dev/cms-images/1788348523913-jlp9nqf-hrshikers.png";

describe("project pictures", () => {
  it("replace the old ones, and the files exist", () => {
    const picture = currentPicture(OLD_VALIDATION);
    expect(picture).toMatch(/^\/case-studies\/covers\//);
    expect(existsSync(path.join(process.cwd(), "public", picture))).toBe(true);
    expect(isOutdated(OLD_VALIDATION)).toBe(true);
  });

  it("give way to a picture uploaded later in the admin", () => {
    const upload = "https://cdn.example.com/new-upload.png";
    expect(currentPicture(upload)).toBe(upload);
    expect(isOutdated(upload)).toBe(false);
    expect(currentPicture(null)).toBeNull();
  });

  it("tell an illustration from a screenshot", () => {
    const drawn = describePicture(currentPicture(OLD_VALIDATION));
    expect(drawn).toMatchObject({ illustration: true });
    expect(drawn.alt).not.toBe("");
    expect(describePicture(currentPicture(OLD_WEBSITE))).toMatchObject({
      illustration: false,
    });
    expect(
      describePicture("https://cdn.example.com/other.png"),
    ).toBeUndefined();
  });
});
