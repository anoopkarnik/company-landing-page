"use client";

import Link from "next/link";
import { useState } from "react";

import { SceneStage, useScene } from "@/components/scene/Scene";
import { trackConversionEvent } from "@/lib/analytics/conversion-events";
import { CASE_STUDY_DIAGRAMS } from "@/lib/constants/case-study-diagrams";
import { CREDENTIALS, HERO_PROJECTS } from "@/lib/constants/landing-story";
import type { PublicCaseStudy, PublicHero } from "@/lib/ts-types/conversion";
import { cn } from "@workspace/ui/lib/utils";

import { BOOKING_HREF, CtaLink, OVER_SCENE } from "./ConversionPrimitives";
import { Headline } from "./Headline";

export function ConversionHero({
  hero,
  fallbackHeadline,
  fallbackDescription,
  caseStudies,
}: {
  hero?: PublicHero | null;
  fallbackHeadline?: string;
  fallbackDescription?: string;
  caseStudies: PublicCaseStudy[];
}) {
  const headline = hero?.headline?.trim() || fallbackHeadline?.trim();
  const description = hero?.subheadline?.trim() || fallbackDescription?.trim();
  const secondHref = hero?.secondaryCtaHref?.trim() || "#case-studies";
  // Without projects there is no work section to jump to.
  const showSecond =
    caseStudies.length > 0 || !secondHref.endsWith("#case-studies");

  return (
    <section
      className="relative z-10"
      aria-label="Introduction"
      data-track-section="hero"
    >
      <div className="container grid items-center gap-x-8 lg:min-h-[calc(100svh-4rem)] lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)]">
        <div className="pb-6 pt-14 sm:pt-20 lg:py-16">
          {headline ? <Headline text={headline} /> : null}
          {description ? (
            <p className="mt-7 max-w-[34rem] text-pretty text-lg leading-8 text-muted-foreground sm:text-xl sm:leading-9">
              {description}
            </p>
          ) : null}
          <div className="mt-9 flex flex-wrap gap-3">
            <CtaLink
              href={hero?.primaryCtaHref?.trim() || BOOKING_HREF}
              location="hero"
            >
              {hero?.primaryCtaLabel?.trim() || "Book a call"}
            </CtaLink>
            {showSecond ? (
              <CtaLink href={secondHref} location="hero" variant="outline">
                {hero?.secondaryCtaLabel?.trim() || "See the work"}
              </CtaLink>
            ) : null}
          </div>
          <p className="mt-10 max-w-[34rem] text-pretty text-sm leading-6 text-muted-foreground">
            {CREDENTIALS}
          </p>
        </div>
        <HeroDemo caseStudies={caseStudies} />
      </div>
    </section>
  );
}

/** The scene with three real projects to switch between. */
function HeroDemo({ caseStudies }: { caseStudies: PublicCaseStudy[] }) {
  const { status, setProject } = useScene();
  const [selected, setSelected] = useState(0);
  const project = HERO_PROJECTS[selected];
  const steps = (CASE_STUDY_DIAGRAMS[project.slug] ?? []).map(
    (stage) => stage.label,
  );
  const hasCaseStudy = caseStudies.some((study) => study.slug === project.slug);

  return (
    <div className="flex flex-col items-center pb-14 lg:h-[calc(100svh-4rem)] lg:min-h-[560px] lg:pb-8 lg:pt-2">
      <div className="flex min-h-0 w-full flex-1 justify-center">
        <SceneStage
          formation="funnel"
          firstView
          labels={steps}
          className="h-[min(100vw,30rem)] -translate-x-10 lg:h-full"
        />
      </div>
      <p className="sr-only">Steps in this project: {steps.join(", ")}.</p>
      <div className="mt-2 flex flex-col items-center gap-3 text-center">
        <div
          role="group"
          aria-label="Choose a project to show"
          className="flex rounded-full border bg-card p-1"
        >
          {HERO_PROJECTS.map((option, index) => (
            <button
              key={option.kind}
              type="button"
              aria-pressed={index === selected}
              onClick={() => {
                setSelected(index);
                setProject(option.kind);
                trackConversionEvent("hero_demo_changed", {
                  project: option.kind,
                });
              }}
              className={cn(
                "cursor-pointer whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:px-4",
                index === selected
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
        <p
          className={cn(
            "max-w-sm text-sm leading-6 text-muted-foreground",
            OVER_SCENE,
          )}
          aria-live={status === "loading" ? "off" : "polite"}
        >
          {project.caption}{" "}
          {hasCaseStudy ? (
            <Link
              href={`/case-studies/${project.slug}`}
              className="whitespace-nowrap font-medium text-foreground underline decoration-primary underline-offset-4 hover:text-primary"
              onClick={() =>
                trackConversionEvent("case_study_opened", {
                  slug: project.slug,
                  location: "hero",
                })
              }
            >
              How it works
            </Link>
          ) : null}
        </p>
      </div>
    </div>
  );
}
