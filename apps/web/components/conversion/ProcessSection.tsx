"use client";

import { useEffect, useRef, useState } from "react";

import { SceneStage } from "@/components/scene/Scene";
import type { PublicProcessStep } from "@/lib/ts-types/conversion";
import { cn } from "@workspace/ui/lib/utils";

import { OVER_SCENE, SectionHeading } from "./ConversionPrimitives";

const defaultSteps: PublicProcessStep[] = [
  {
    title: "Discover",
    description:
      "Clarify the problem, the people involved, the constraints and what success looks like.",
  },
  {
    title: "Design",
    description:
      "Map the workflow, the architecture and the milestones before writing code.",
  },
  {
    title: "Build",
    description:
      "Ship in visible steps, with working demos, tests and room for feedback.",
  },
  {
    title: "Launch and hand over",
    description:
      "Deploy, document, train your team and agree on any ongoing support.",
  },
];

/** Which step the reader is on: the last one above the middle of the screen. */
function useCurrentStep(count: number) {
  const list = useRef<HTMLOListElement>(null);
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    const items = Array.from(list.current?.children ?? []);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) setCurrent(items.indexOf(entry.target));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [count]);
  return { list, current };
}

export function ProcessSection({
  steps,
  heading,
  description,
}: {
  steps: PublicProcessStep[];
  heading?: string | null;
  description?: string | null;
}) {
  const visible = steps.length > 0 ? steps : defaultSteps;
  const { list, current } = useCurrentStep(visible.length);

  return (
    <section
      id="process"
      className="relative z-10 scroll-mt-16"
      aria-labelledby="process-heading"
      data-track-section="process"
    >
      <div className="container grid gap-x-16 pt-24 sm:pt-32 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        <div className="lg:sticky lg:top-16 lg:flex lg:h-[calc(100svh-4rem)] lg:flex-col lg:justify-center lg:self-start lg:py-8">
          <SectionHeading
            id="process-heading"
            title={heading || "Every step removes some guesswork"}
            description={description}
            className={OVER_SCENE}
          />
          <SceneStage
            formation="odds"
            trigger={list}
            className="mt-4 h-[min(80vw,22rem)] w-full lg:h-auto lg:min-h-0 lg:flex-1"
          />
          <p
            className={cn(
              "max-w-md text-sm leading-6 text-muted-foreground",
              OVER_SCENE,
            )}
          >
            Each tile is one way the project could turn out. The further we get,
            the fewer surprises are left.
          </p>
        </div>
        <ol ref={list} className="py-12 lg:pb-[42svh] lg:pt-[24svh]">
          {visible.map((step, index) => (
            <li
              key={step.id ?? step.title}
              className={cn(
                "flex gap-6 border-t py-8 transition-opacity duration-300 lg:min-h-[44svh] lg:border-t-0 lg:py-0 lg:last:min-h-0",
                index === current ? "lg:opacity-100" : "lg:opacity-60",
              )}
              aria-current={index === current ? "step" : undefined}
            >
              <span
                aria-hidden="true"
                className="font-display text-3xl font-semibold leading-tight text-primary sm:text-4xl"
              >
                {index + 1}
              </span>
              <div className="max-w-md">
                <h3 className="font-display text-3xl font-semibold leading-tight sm:text-4xl">
                  {step.title}
                </h3>
                <p className="mt-4 text-pretty text-lg leading-8 text-muted-foreground">
                  {step.description}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
