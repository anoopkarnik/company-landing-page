"use client";

import { useMemo, useState } from "react";

import { CmsImage } from "@/components/CmsImage";
import { trackConversionEvent } from "@/lib/analytics/conversion-events";
import type { PublicPortfolioProject } from "@/lib/ts-types/conversion";
import { Button } from "@workspace/ui/components/shadcn/button";

import { SectionHeading } from "./ConversionPrimitives";

/** Below this many projects, filters get in the way more than they help. */
const ENOUGH_TO_FILTER = 7;
const ALL = "All";

/** Smaller builds that do not have a case study of their own. */
export function PortfolioExplorer({
  projects,
  heading,
  description,
}: {
  projects: PublicPortfolioProject[];
  heading?: string | null;
  description?: string | null;
}) {
  const published = useMemo(
    () =>
      projects.filter(
        (project) => project.published !== false && !project.caseStudySlug,
      ),
    [projects],
  );
  const [category, setCategory] = useState(ALL);
  if (published.length === 0) return null;

  const categories = [
    ALL,
    ...new Set(published.map((project) => project.category).filter(Boolean)),
  ];
  const canFilter =
    published.length >= ENOUGH_TO_FILTER && categories.length > 2;
  const shown =
    canFilter && category !== ALL
      ? published.filter((project) => project.category === category)
      : published;

  return (
    <section
      aria-labelledby="more-projects-heading"
      data-track-section="portfolio"
    >
      <SectionHeading
        id="more-projects-heading"
        title={heading || "Smaller builds"}
        description={description}
      />
      {canFilter ? (
        <div
          className="mt-8 flex flex-wrap gap-2"
          role="group"
          aria-label="Kind of work"
        >
          {categories.map((option) => (
            <Button
              key={option}
              type="button"
              variant={option === category ? "default" : "outline"}
              className="rounded-full"
              aria-pressed={option === category}
              onClick={() => {
                setCategory(option);
                trackConversionEvent("portfolio_filtered", { value: option });
              }}
            >
              {option}
            </Button>
          ))}
        </div>
      ) : null}
      <ul className="mt-10 divide-y border-y" aria-live="polite">
        {shown.map((project) => (
          <ProjectRow
            key={project.id ?? project.slug ?? project.title}
            project={project}
          />
        ))}
      </ul>
    </section>
  );
}

function ProjectRow({ project }: { project: PublicPortfolioProject }) {
  const links = [
    { label: "Visit site", href: project.websiteUrl },
    { label: "Source code", href: project.repositoryUrl },
  ].filter((link) => link.href);

  return (
    <li className="grid gap-5 py-7 sm:grid-cols-[13rem_minmax(0,1fr)] sm:items-center sm:gap-10">
      {project.imageUrl ? (
        <CmsImage
          src={project.imageUrl}
          alt=""
          width={416}
          height={234}
          sizes="(min-width: 640px) 13rem, 100vw"
          className="aspect-video w-full rounded-lg border bg-muted object-cover"
        />
      ) : (
        <span className="hidden sm:block" />
      )}
      <div>
        <h3 className="font-display text-2xl font-semibold">{project.title}</h3>
        {project.description ? (
          <p className="mt-2 line-clamp-3 max-w-2xl leading-7 text-muted-foreground">
            {project.description}
          </p>
        ) : null}
        {links.length > 0 ? (
          <p className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
            {links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={`${link.label}: ${project.title}`}
                className="font-medium underline decoration-primary underline-offset-4 hover:text-primary"
              >
                {link.label}
              </a>
            ))}
          </p>
        ) : null}
      </div>
    </li>
  );
}
