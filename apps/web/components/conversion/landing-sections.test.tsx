import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { OTHER_WORK, WORK_STORIES } from "@/lib/constants/landing-story";
import type {
  PublicCaseStudy,
  PublicHero,
  PublicTestimonial,
} from "@/lib/ts-types/conversion";

import { embedUrl } from "./BookingSection";
import { ConversionHero } from "./ConversionHero";
import { Headline, splitHeadline } from "./Headline";
import { OutputSample, type SampleKind } from "./OutputSample";
import { PortfolioExplorer } from "./PortfolioExplorer";
import { ProofSection } from "./ProofSection";
import { lowestPrice, QuestionsSection } from "./QuestionsSection";
import { VerifiedTestimonialsSection } from "./VerifiedTestimonialsSection";
import { chooseOtherWork, chooseStories } from "./WorkSection";

const render = <P extends object>(component: ComponentType<P>, props: P) =>
  renderToStaticMarkup(createElement(component, props));

const study = (slug: string, extra: Partial<PublicCaseStudy> = {}) =>
  ({ slug, title: `${slug}: a longer explanation`, ...extra }) as PublicCaseStudy;

describe("hero", () => {
  it("offers to show the work only when there is some", () => {
    const show = (caseStudies: PublicCaseStudy[], hero?: PublicHero) =>
      render(ConversionHero, { caseStudies, hero });
    expect(show([study("alpha")])).toContain("See the work");
    expect(show([])).not.toContain("See the work");
    expect(
      show([], { secondaryCtaLabel: "Our blog", secondaryCtaHref: "/blog" }),
    ).toContain("Our blog");
  });
});

describe("testimonials", () => {
  const quote: PublicTestimonial = {
    name: "Example Person",
    quote: "Example quote",
    verified: true,
    consentGranted: true,
  } as PublicTestimonial;

  it("shows a quote only when it is verified and the person agreed", () => {
    const show = (item: Partial<PublicTestimonial>) =>
      render(VerifiedTestimonialsSection, {
        testimonials: [{ ...quote, ...item }],
      });
    expect(show({})).toContain("Example quote");
    expect(show({ verified: false })).toBe("");
    expect(show({ consentGranted: false })).toBe("");
    expect(show({ consentGranted: undefined })).toBe("");
  });
});

describe("proof", () => {
  it("leaves out unverified numbers and logos nobody approved", () => {
    const markup = render(ProofSection, {
      logos: [{ name: "Unapproved Inc", approved: false }],
      metrics: [
        { value: "80%", label: "fewer bugs", verified: true },
        { value: "999x", label: "faster", verified: false },
      ],
    });
    expect(markup).toContain("80%");
    expect(markup).not.toContain("999x");
    expect(markup).not.toContain("Unapproved Inc");
    expect(render(ProofSection, { logos: [], metrics: [] })).toBe("");
  });
});

describe("work", () => {
  const written = WORK_STORIES.map((story) => study(story.slug));

  it("tells the written stories in order, whatever order the CMS returns", () => {
    const stories = chooseStories([study("other"), ...[...written].reverse()]);
    expect(stories.map((story) => story.study.slug)).toEqual(
      WORK_STORIES.map((story) => story.slug),
    );
  });

  it("falls back to the first case studies of another company's CMS", () => {
    const stories = chooseStories([
      study("alpha", { challenge: "Before", summary: "After" }),
      study("beta"),
    ]);
    expect(stories).toHaveLength(2);
    expect(stories[0]).toMatchObject({
      title: "alpha",
      before: "Before",
      after: "After",
    });
    expect(stories[1]).toMatchObject({ before: undefined, after: undefined });
    expect(chooseStories([])).toEqual([]);
  });

  it("never lists a project twice, and prefers the written words", () => {
    const all = [
      ...written,
      study("unknown", { summary: "From the CMS" }),
      study("life-os", { summary: "From the CMS" }),
    ];
    const listed = chooseOtherWork(all, chooseStories(all));
    expect(listed.map((item) => item.study.slug)).toEqual([
      "life-os",
      "unknown",
    ]);
    const words = OTHER_WORK.find((item) => item.slug === "life-os");
    expect(listed[0].summary).toBe(words.summary);
    expect(listed[1]).toMatchObject({
      title: "unknown",
      summary: "From the CMS",
    });
  });
});

describe("output samples", () => {
  const kinds: SampleKind[] = ["sheet", "report", "order"];

  it("belong to the written stories, not to another company's projects", () => {
    const slugs = WORK_STORIES.map((story) => study(story.slug));
    expect(chooseStories(slugs).map((story) => story.sample)).toEqual(kinds);
    expect(chooseStories([study("alpha")])[0].sample).toBeUndefined();
  });

  it.each(kinds)("say that the %s is made up", (kind) => {
    const caption = render(OutputSample, { kind }).split("<figcaption")[1];
    expect(caption).toMatch(/sample/i);
    expect(caption).toContain("made-up");
  });

  it("add up", () => {
    const text = (kind: SampleKind) =>
      render(OutputSample, { kind }).replace(/<[^>]+>/g, " ");
    const amounts = (text("order").match(/\$[\d.]+/g) ?? []).map((amount) =>
      Number(amount.slice(1)),
    );
    const total = Math.max(...amounts);
    expect(amounts.reduce((sum, amount) => sum + amount, -total)).toBe(total);
  });
});

describe("questions", () => {
  const priced = (...prices: Array<string | undefined>) =>
    prices.map((priceFrom, index) => ({
      title: `Package ${index}`,
      description: "",
      priceFrom,
    }));

  it("finds the lowest price by amount, not by spelling", () => {
    expect(lowestPrice(priced("$2,000", "$400", "$10,000"))).toBe("$400");
    expect(lowestPrice(priced("Let’s talk", undefined))).toBeUndefined();
  });

  it("skips the price question when no package has a price", () => {
    expect(render(QuestionsSection, { services: priced("$400") })).toContain(
      "Projects start at $400",
    );
    expect(render(QuestionsSection, { services: [] })).not.toContain(
      "What does a project cost?",
    );
  });
});

describe("headline", () => {
  it("reads as one plain sentence to a screen reader", () => {
    const text = "Messy work in. Working software out.";
    expect(splitHeadline(text)).toEqual({
      first: "Messy work in.",
      second: "Working software out.",
    });
    expect(render(Headline, { text })).toContain(
      `<span class="sr-only">${text}</span>`,
    );
  });

  it("keeps the spaces between the jumbled words", () => {
    const markup = render(Headline, {
      text: "Messy work in. Working software out.",
    });
    // The part people see, not the plain copy for screen readers.
    const seen = markup.split('aria-hidden="true"')[1];
    expect(seen.replace(/<[^>]+>/g, "")).toContain("Messy work in.");
    // A space at the end of an inline-block has no width.
    expect(seen).not.toMatch(/\s<\/span>/);
  });

  it("leaves a single sentence alone", () => {
    expect(splitHeadline("Turn your idea into a real product")).toBeNull();
    expect(splitHeadline("Version 2.0 is here.")).toBeNull();
    expect(
      render(Headline, { text: "Turn your idea into a real product" }),
    ).not.toContain("headline-letter");
  });
});

describe("calendar", () => {
  it("keeps the link's own settings and follows dark mode", () => {
    const link = "https://calendly.com/someone/call?month=2026-12";
    const light = new URL(embedUrl(link, "example.com", false));
    expect(light.searchParams.get("month")).toBe("2026-12");
    expect(light.searchParams.get("embed_domain")).toBe("example.com");
    expect(light.searchParams.has("background_color")).toBe(false);
    const dark = new URL(embedUrl(link, "example.com", true));
    expect(dark.searchParams.get("background_color")).toMatch(/^[\da-f]{6}$/);
  });
});

describe("smaller builds", () => {
  const project = (index: number, category: string, caseStudySlug?: string) => ({
    title: `Build ${index}`,
    category,
    caseStudySlug,
  });

  it("leaves out projects that already have a case study", () => {
    const markup = render(PortfolioExplorer, {
      projects: [project(1, "Web"), project(2, "Web", "hrs-hikers-website")],
    } as never);
    expect(markup).toContain("Build 1");
    expect(markup).not.toContain("Build 2");
  });

  it("offers filters only when there is enough to filter", () => {
    const list = (count: number) =>
      render(PortfolioExplorer, {
        projects: Array.from({ length: count }, (_, index) =>
          project(index, index % 2 ? "Web" : "Data"),
        ),
      } as never);
    expect(list(4)).not.toContain('aria-label="Kind of work"');
    expect(list(8)).toContain('aria-label="Kind of work"');
  });
});
