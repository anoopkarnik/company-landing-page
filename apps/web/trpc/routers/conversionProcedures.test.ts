import { beforeEach, describe, expect, it, vi } from "vitest";

const { db, invalidate } = vi.hoisted(() => {
  const table = () => ({
    findUnique: vi.fn(async () => ({ id: 1 })),
    findMany: vi.fn(async () => []),
    findFirst: vi.fn(async () => null),
    create: vi.fn(),
    update: vi.fn(),
    updateMany: vi.fn(async () => ({ count: 1 })),
    deleteMany: vi.fn(),
  });
  const db = {
    landingPage: table(),
    servicePackage: table(),
    caseStudy: table(),
    project: table(),
    proofMetric: table(),
    clientLogo: table(),
    testimonial: table(),
    lead: table(),
    $transaction: vi.fn(async (run: (tx: unknown) => unknown) => run(db)),
  };
  return { db, invalidate: vi.fn() };
});

vi.mock("@workspace/database/client", () => ({ default: db, Prisma: {} }));
vi.mock("@workspace/email/resend/index", () => ({ sendSupportEmail: vi.fn() }));
vi.mock("next/cache", () => ({ unstable_cache: (run: unknown) => run }));
vi.mock("next/headers", () => ({ headers: vi.fn() }));
vi.mock("@/server/ratelimit", () => ({ getRatelimit: vi.fn() }));
vi.mock("@/lib/auth/admin-session", () => ({ hasValidAdminSession: vi.fn() }));
vi.mock("@/lib/functions/cms-cache", () => ({
  LANDING_PAGE_CACHE_TAG: "landing-page",
  invalidateLandingPageCache: invalidate,
}));

import { LANDING_COPY, SERVICE_PACKAGES } from "@/lib/constants/landing-content";
import { createCallerFactory } from "@/trpc/init";

import {
  conversionRouter,
  getPublicCaseStudyBySlug,
} from "./conversionProcedures";

const callAs = (isAdmin: boolean) =>
  createCallerFactory(conversionRouter)({ userId: "test", isAdmin });
const admin = callAs(true);

const saves = {
  services: () => admin.updateServicePackages({ servicePackages: [] }),
  "case studies": () => admin.updateCaseStudies({ caseStudies: [] }),
  projects: () => admin.updatePortfolioProjects({ portfolioProjects: [] }),
  proof: () => admin.updateProofMetrics({ proofMetrics: [] }),
  "social proof": () =>
    admin.updateSocialProof({ clientLogos: [], testimonials: [] }),
  settings: () =>
    admin.updateConversionSettings({
      responseTime: "Soon",
      processSteps: [],
      founderTimeline: [],
      founderSocialLinks: [],
    }),
};

beforeEach(() => vi.clearAllMocks());

describe("a visit while the database is down", () => {
  it("shows the copy and prices kept in code", async () => {
    vi.spyOn(console, "error").mockImplementationOnce(() => undefined);
    db.landingPage.findUnique.mockRejectedValueOnce(new Error("No database"));
    const page = await callAs(false).getPublicConversionData();
    expect(page).toMatchObject({
      hero: { headline: LANDING_COPY.tagline, primaryCtaHref: "#start-project" },
      headings: { founder: LANDING_COPY.founderHeading },
      founderProfile: { shortBio: LANDING_COPY.founderShortBio },
      caseStudies: [],
      verifiedTestimonials: [],
    });
    expect(page.processSteps).toHaveLength(LANDING_COPY.processSteps.length);
    expect(page.proofMetrics).toHaveLength(3);
    expect(page.servicePackages).toHaveLength(SERVICE_PACKAGES.length);
    expect(page.servicePackages[0]).toMatchObject({
      slug: "ai-automation",
      priceFrom: "$1,000",
    });
  });
});

describe("a case study that still has an outdated picture", () => {
  it("gets the new cover and drops the old one from its screenshots", async () => {
    const old =
      "https://raw.githubusercontent.com/anoopkarnik/react-tailwind-portfolio/main/src/assets/images/project-covers/validation.png";
    const kept = "https://cdn.example.com/real-screenshot.png";
    db.caseStudy.findFirst.mockResolvedValueOnce({
      slug: "fhir-data-validation-service",
      coverImageUrl: old,
      gallery: [{ url: old }, { url: kept }],
      isPublished: true,
      confidentiality: "ANONYMIZED",
      updatedAt: new Date(0),
    } as never);
    const study = await getPublicCaseStudyBySlug("fhir-data-validation-service");
    expect(study.coverImageUrl).toMatch(/^\/case-studies\/covers\//);
    expect(study.gallery.map((item) => item.url)).toEqual([kept]);
  });
});

describe("a case study that is only in the preview", () => {
  it("opens on its own page, but only in the preview", async () => {
    expect(await getPublicCaseStudyBySlug("ekarvo")).toBeNull();
    vi.stubEnv("LANDING_CONTENT_PREVIEW", "true");
    const study = await getPublicCaseStudyBySlug("ekarvo");
    const other = await getPublicCaseStudyBySlug("no-such-project");
    vi.unstubAllEnvs();
    expect(study).toMatchObject({
      coverImageUrl: "/case-studies/covers/ekarvo.jpg",
      projectUrl: "https://ekarvo.bayesian-labs.com/",
    });
    expect(other).toBeNull();
  });
});

describe("the copy of the landing page that visitors share", () => {
  it.each(Object.entries(saves))("is cleared after saving %s", async (_, save) => {
    await save();
    expect(invalidate).toHaveBeenCalledTimes(1);
  });

  it("stays when a save fails or is not allowed", async () => {
    db.$transaction.mockRejectedValueOnce(new Error("Database is down"));
    await expect(saves.proof()).rejects.toThrow("Database is down");
    await expect(
      callAs(false).updateProofMetrics({ proofMetrics: [] }),
    ).rejects.toThrow("admin session");
    expect(invalidate).not.toHaveBeenCalled();
  });

  it("stays when only an enquiry changes", async () => {
    await admin.updateLead({ id: "1", status: "NEW", priority: "LOW" });
    expect(invalidate).not.toHaveBeenCalled();
  });
});
