import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ServicePackagesSection } from "./ServicePackagesSection";

describe("ServicePackagesSection", () => {
  it("groups interleaved packages under headings and orders levels without losing package details or enquiry links", () => {
    const markup = renderToStaticMarkup(
      createElement(ServicePackagesSection, {
        services: [
          {
            slug: "platform",
            title: "Automation Platform",
            description: "Coordinate workflows",
            category: "Automation",
            level: "advanced",
            featured: true,
          },
          {
            slug: "website",
            title: "Landing Page",
            description: "Your first site",
            category: "Web Presence",
            level: "basic",
          },
          {
            slug: "workflow",
            title: "Workflow",
            description: "Connect your tools",
            category: "Automation",
            level: "basic",
            priceFrom: "$500",
            timeline: "1-3 weeks",
            deliverables: ["Workflow handover"],
          },
          {
            slug: "extraction",
            title: "AI Extraction",
            description: "Read documents",
            category: "Automation",
            level: "medium",
          },
        ],
      }),
    );

    expect(markup.match(/<h3\b/g)).toHaveLength(2);
    expect(markup.match(/<details\b/g)).toHaveLength(4);
    expect(markup).toContain("Automation");
    expect(markup).toContain("Web Presence");
    expect(markup.indexOf(">Workflow<")).toBeLessThan(
      markup.indexOf(">AI Extraction<"),
    );
    expect(markup.indexOf(">AI Extraction<")).toBeLessThan(
      markup.indexOf(">Automation Platform<"),
    );
    expect(markup).toContain("Workflow handover");
    expect(markup).toContain("/?service=workflow#project-brief");
  });

  it("shows price and timeline without opening a package", () => {
    const markup = renderToStaticMarkup(
      createElement(ServicePackagesSection, {
        services: [
          {
            slug: "workflow",
            title: "Workflow",
            description: "Connect your tools",
            category: "Automation",
            level: "basic",
            priceFrom: "$1,000",
            timeline: "1-3 weeks",
          },
        ],
      }),
    );
    const summary = markup.match(/<summary[\s\S]*?<\/summary>/)?.[0];
    expect(summary).toContain("$1,000");
    expect(summary).toContain("1-3 weeks");
    expect(markup).not.toContain("Basic level");
  });

  it("follows a custom link from the CMS and treats the default anchor as the brief", () => {
    const links = (ctaHref: string) =>
      renderToStaticMarkup(
        createElement(ServicePackagesSection, {
          services: [
            {
              slug: "ai & data",
              title: "Workflow",
              description: "Connect your tools",
              category: "Automation",
              ctaHref,
            },
          ],
        }),
      );
    expect(links("#start-project")).toContain(
      "/?service=ai%20%26%20data#project-brief",
    );
    expect(links("/doc/pricing")).toContain('href="/doc/pricing"');
  });

  it("keeps legacy packages with no classification visible", () => {
    const markup = renderToStaticMarkup(
      createElement(ServicePackagesSection, {
        services: [
          { title: "Custom consulting", description: "Discuss your project" },
        ],
      }),
    );
    expect(markup).toContain("Custom consulting");
    expect(markup).toContain("Discuss your project");
    expect(markup.match(/<h3\b/g)).toHaveLength(1);
  });
});
