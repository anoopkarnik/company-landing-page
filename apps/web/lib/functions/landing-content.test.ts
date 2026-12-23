import { afterEach, describe, expect, it, vi } from "vitest";

import {
  LANDING_COPY,
  PROOF_METRICS,
  SERVICE_PACKAGES,
} from "../constants/landing-content";
import { OWN_COMPANY_WORK } from "../constants/landing-story";
import {
  planLandingContent,
  planRestore,
  preview,
  type ContentRows,
} from "./landing-content";

const clone = <T>(value: T): T => structuredClone(value);

/** A small CMS as it was before, with rows this copy must leave alone. */
const before = (): ContentRows => ({
  landingPage: [
    {
      id: 1,
      tagline: "Old headline",
      processSteps: [{ title: "Old", description: "Old" }],
      founderName: "Someone",
      appointmentLink: "https://example.com/call",
    },
  ],
  servicePackage: [
    {
      id: "svc-auto",
      slug: "ai-automation",
      title: "AI & n8n Automation",
      priceFrom: 500,
      priceCurrency: "USD",
      isPublished: true,
      isFeatured: true,
      order: 4,
    },
    {
      id: "svc-own",
      slug: "made-in-admin",
      title: "Mine",
      priceFrom: 42,
      order: 9,
    },
  ],
  project: [
    { id: "p1", slug: "git-grasp", title: "Git Grasp", description: "🚀 Old" },
    { id: "p2", slug: "other", title: "Other", description: "Keep me" },
  ],
  footerLink: [
    {
      id: "f1",
      title: "Github",
      href: "https://github.com/x",
      type: "Follow Us",
    },
    { id: "f2", title: "Twitter", href: "https://x.com/x", type: "Follow Us" },
  ],
  proofMetric: [
    {
      id: "m1",
      value: "80%",
      label: "fewer data-related bugs",
      context: "FHIR validation service",
      source: "Old",
      verificationStatus: "VERIFIED",
      isPublished: true,
      order: 0,
      sourceProjectId: "p-fhir",
    },
    {
      id: "m2",
      value: "144",
      label: "projects documented",
      verificationStatus: "VERIFIED",
      isPublished: true,
      order: 1,
    },
  ],
});

describe("a case study that is not published yet", () => {
  const slugs = (rows: Array<{ slug: string }>) => rows.map((row) => row.slug);
  const saved = [
    { slug: "life-os", isFeatured: true, order: 0 },
    { slug: "hrs-hikers-website", isFeatured: false, order: 6 },
  ];
  afterEach(() => vi.unstubAllEnvs());

  it("shows in a preview, in its place, and never on the live site", () => {
    expect(slugs(preview.caseStudies(saved))).not.toContain("ekarvo");
    vi.stubEnv("LANDING_CONTENT_PREVIEW", "true");
    expect(slugs(preview.caseStudies(saved))).toEqual([
      "life-os",
      "ekarvo",
      "hrs-hikers-website",
      ...OWN_COMPANY_WORK.map(({ slug }) => slug),
    ]);
  });

  it("gives way to the published one", () => {
    vi.stubEnv("LANDING_CONTENT_PREVIEW", "true");
    const published = { slug: "ekarvo", isFeatured: true, order: 2 };
    const shown = preview.caseStudies([published]);
    expect(shown.filter(({ slug }) => slug === "ekarvo")).toEqual([published]);
  });
});

/** What the database holds once a plan has been written. */
function write(rows: ContentRows, plan: ReturnType<typeof planLandingContent>) {
  const next = clone(rows);
  for (const change of plan.changes) {
    const row = next[change.table].find((item) => item.id === change.id);
    Object.assign(row, change.after);
  }
  next.proofMetric.push(...clone(plan.additions));
  return next;
}

describe("planLandingContent", () => {
  it("sets the new prices, and only on packages it knows", () => {
    const { changes } = planLandingContent(before());
    const services = changes.filter((item) => item.table === "servicePackage");
    expect(services.map((item) => item.id)).toEqual(["svc-auto"]);
    expect(services[0].before).toMatchObject({ priceFrom: 500, order: 4 });
    expect(services[0].after).toMatchObject({ priceFrom: 1000, order: 0 });
    // Whether a package is shown or featured stays the owner's choice.
    expect(services[0].after).not.toHaveProperty("isPublished");
    expect(services[0].after).not.toHaveProperty("isFeatured");
  });

  it("lists only the fields that differ", () => {
    const rows = before();
    rows.landingPage[0] = {
      ...rows.landingPage[0],
      ...LANDING_COPY,
      tagline: "Old",
    };
    const page = planLandingContent(rows).changes.find(
      (item) => item.table === "landingPage",
    );
    expect(page.before).toEqual({ tagline: "Old" });
    expect(page.after).toEqual({ tagline: LANDING_COPY.tagline });
  });

  it("never touches names, links or anything about consent", () => {
    const written = JSON.stringify(planLandingContent(before()));
    expect(written).not.toMatch(
      /founderName|appointmentLink|founderImageUrl|consent|clientName|"href"/i,
    );
  });

  it("hides numbers that prove nothing and keeps them in the CMS", () => {
    const { changes, additions } = planLandingContent(before());
    const metrics = changes.filter((item) => item.table === "proofMetric");
    expect(metrics.find((item) => item.id === "m2").after).toEqual({
      isPublished: false,
    });
    expect(additions.map((item) => item.value)).toEqual(
      PROOF_METRICS.slice(1).map((item) => item.value),
    );
    expect(additions.every((item) => item.isPublished === true)).toBe(true);
  });

  it("has nothing left to do after it has been written", () => {
    const rows = before();
    const after = write(rows, planLandingContent(rows));
    expect(planLandingContent(after)).toEqual({ changes: [], additions: [] });
  });
});

describe("planRestore", () => {
  it("puts every row back exactly as it was", () => {
    const rows = before();
    const plan = planLandingContent(rows);
    const undo = planRestore(plan, write(rows, plan));
    const restored = write(rows, plan);
    for (const change of undo.changes) {
      const row = restored[change.table].find((item) => item.id === change.id);
      Object.assign(row, change.after);
    }
    restored.proofMetric = restored.proofMetric.filter(
      (item) => !undo.removals.includes(item.id as string),
    );
    expect(restored).toEqual(rows);
    expect(undo.keptEdits).toEqual([]);
  });

  it("keeps an edit made in the admin panel after publishing", () => {
    const rows = before();
    const plan = planLandingContent(rows);
    const now = write(rows, plan);
    now.servicePackage[0].priceFrom = 1500;
    const undo = planRestore(plan, now);
    const service = undo.changes.find((item) => item.id === "svc-auto");
    expect(service.after).toMatchObject({ title: "AI & n8n Automation" });
    expect(service.after).not.toHaveProperty("priceFrom");
    expect(undo.keptEdits).toEqual(["Workflow automation with AI: priceFrom"]);
  });

  it("does nothing the second time", () => {
    const rows = before();
    const plan = planLandingContent(rows);
    expect(planRestore(plan, rows)).toEqual({
      changes: [],
      removals: [],
      keptEdits: [],
    });
  });
});

describe("preview", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("changes nothing unless it is switched on", () => {
    const rows = before();
    expect(preview.page(rows.landingPage[0])).toBe(rows.landingPage[0]);
    expect(preview.services(rows.servicePackage as any)).toBe(
      rows.servicePackage,
    );
    expect(preview.proof(rows.proofMetric as any)).toBe(rows.proofMetric);
  });

  it("shows exactly what publishing would write", () => {
    vi.stubEnv("LANDING_CONTENT_PREVIEW", "true");
    const rows = before();
    const published = write(rows, planLandingContent(rows));
    expect(preview.page(rows.landingPage[0])).toEqual(published.landingPage[0]);
    expect(preview.services(rows.servicePackage as any)).toEqual(
      published.servicePackage,
    );
    expect(preview.projects(rows.project as any)).toEqual(published.project);
    const visible = published.proofMetric.filter((item) => item.isPublished);
    const shown = preview.proof(rows.proofMetric as any) as any[];
    expect(shown.map((item) => [item.value, item.label, item.context])).toEqual(
      visible.map((item) => [item.value, item.label, item.context]),
    );
  });
});

describe("the service list", () => {
  it("has twelve packages whose prices rise within each category", () => {
    expect(SERVICE_PACKAGES).toHaveLength(12);
    expect(new Set(SERVICE_PACKAGES.map((item) => item.slug)).size).toBe(12);
    for (const category of new Set(
      SERVICE_PACKAGES.map((item) => item.category),
    )) {
      const packages = SERVICE_PACKAGES.filter(
        (item) => item.category === category,
      );
      expect(packages.map((item) => item.level)).toEqual([
        "basic",
        "medium",
        "advanced",
      ]);
      const prices = packages.map((item) => item.priceFrom);
      expect(prices).toEqual([...prices].sort((a, b) => a - b));
    }
  });
});
