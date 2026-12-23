import { describe, expect, it } from "vitest";

import { cleanList, splitLines } from "./conversion-editor-shared";

describe("one-item-per-line fields", () => {
  it("keeps a sentence with commas as one item", () => {
    expect(
      splitLines("Review step in Sheets, a database, or an inbox\nHandover"),
    ).toEqual(["Review step in Sheets, a database, or an inbox", "Handover"]);
  });

  it("does not swallow the line break someone has just typed", () => {
    const typed = "Workflow map\n";
    expect(splitLines(typed).join("\n")).toBe(typed);
  });

  it("drops blank lines and stray spaces only when saving", () => {
    expect(cleanList(["  Workflow map ", "", "   ", "Handover"])).toEqual([
      "Workflow map",
      "Handover",
    ]);
  });
});
