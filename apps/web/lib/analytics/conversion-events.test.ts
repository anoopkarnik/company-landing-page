import { afterEach, describe, expect, it, vi } from "vitest";

import { trackConversionEvent } from "./conversion-events";

afterEach(() => vi.unstubAllGlobals());

describe("trackConversionEvent", () => {
  it("sends the event and its details to Google Analytics", () => {
    const gtag = vi.fn();
    vi.stubGlobal("window", { gtag });

    trackConversionEvent("lead_submitted", { service: "Automation" });

    expect(gtag).toHaveBeenCalledWith("event", "lead_submitted", {
      service: "Automation",
    });
  });

  it("leaves out empty details so reports do not fill up with blanks", () => {
    const gtag = vi.fn();
    vi.stubGlobal("window", { gtag });

    trackConversionEvent("lead_submitted", {
      service: "Automation",
      budget: null,
      timeline: undefined,
    });

    expect(gtag).toHaveBeenCalledWith("event", "lead_submitted", {
      service: "Automation",
    });
  });

  it("never breaks a click when no analytics script has loaded", () => {
    vi.stubGlobal("window", {});
    expect(() => trackConversionEvent("cta_clicked")).not.toThrow();
  });

  it("is safe to call while rendering on the server", () => {
    expect(() => trackConversionEvent("cta_clicked")).not.toThrow();
  });
});
