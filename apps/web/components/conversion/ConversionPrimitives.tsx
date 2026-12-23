"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

import { CmsImage } from "@/components/CmsImage";
import { trackConversionEvent } from "@/lib/analytics/conversion-events";
import type { PublicCaseStudy } from "@/lib/ts-types/conversion";
import { Badge } from "@workspace/ui/components/shadcn/badge";
import { Button } from "@workspace/ui/components/shadcn/button";
import { cn } from "@workspace/ui/lib/utils";

/** The booking section; the brief form sits below the calendar inside it. */
export const BOOKING_HREF = "#start-project";
export const BRIEF_HREF = "#project-brief";

/** Fades the 3D tiles out behind text they can pass, so it stays readable. */
export const OVER_SCENE =
  "relative isolate before:absolute before:-inset-x-6 before:-inset-y-4 before:-z-10 before:rounded-[2rem] before:bg-background/85 before:blur-lg";

export function SectionHeading({
  id,
  title,
  description,
  className,
}: {
  id?: string;
  title: ReactNode;
  description?: string | null;
  className?: string;
}) {
  return (
    <header className={cn("max-w-2xl", className)}>
      <h2
        id={id}
        className="text-balance font-display text-4xl font-semibold leading-[1.05] tracking-[-0.02em] sm:text-5xl"
      >
        {title}
      </h2>
      {description ? (
        <p className="mt-5 text-pretty text-lg leading-8 text-muted-foreground">
          {description}
        </p>
      ) : null}
    </header>
  );
}

/** A button-shaped link that reports where on the page it was used. */
export function CtaLink({
  href,
  location,
  variant = "default",
  className,
  children,
}: {
  href: string;
  location: string;
  variant?: ComponentProps<typeof Button>["variant"];
  className?: string;
  children: ReactNode;
}) {
  const external = /^(https?:)?\/\//.test(href);
  return (
    <Button
      asChild
      variant={variant}
      className={cn("h-12 rounded-lg px-6 text-base", className)}
    >
      <Link
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noreferrer noopener" : undefined}
        onClick={() =>
          trackConversionEvent("cta_clicked", { location, destination: href })
        }
      >
        {children}
      </Link>
    </Button>
  );
}

/** Long CMS titles read "Name: explanation". Short lists only need the name. */
export function shortTitle(title: string) {
  return title.split(":")[0].trim();
}

export function CaseStudyCard({
  study,
  priority = false,
}: {
  study: PublicCaseStudy;
  priority?: boolean;
}) {
  const verifiedMetrics = (study.metrics ?? []).filter(
    (metric) => metric.verified === true,
  );

  return (
    <article
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-card transition-colors focus-within:border-primary hover:border-primary/60"
      data-track="case-study-card"
      data-case-study-slug={study.slug}
    >
      {study.coverImageUrl ? (
        <CmsImage
          src={study.coverImageUrl}
          alt=""
          width={800}
          height={420}
          sizes="(min-width: 1280px) 400px, (min-width: 768px) 50vw, 100vw"
          priority={priority}
          className="aspect-[40/21] w-full border-b bg-muted object-cover"
        />
      ) : null}
      <div className="flex flex-1 flex-col p-6">
        {study.clientName || study.timeline ? (
          <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
            {study.clientName ? (
              <Badge variant="secondary">{study.clientName}</Badge>
            ) : null}
            {study.timeline}
          </div>
        ) : null}
        <h3 className="font-display text-2xl font-semibold leading-tight">
          <Link
            href={`/case-studies/${study.slug}`}
            className="outline-none after:absolute after:inset-0 group-hover:text-primary"
            onClick={() =>
              trackConversionEvent("case_study_opened", {
                slug: study.slug,
                location: "case_study_card",
              })
            }
          >
            {study.title}
          </Link>
        </h3>
        {study.summary ? (
          <p className="mt-3 line-clamp-4 leading-7 text-muted-foreground">
            {study.summary}
          </p>
        ) : null}
        {verifiedMetrics.length > 0 ? (
          <dl className="mt-auto grid grid-cols-2 gap-4 pt-6">
            {verifiedMetrics.slice(0, 2).map((metric) => (
              <div
                key={`${metric.value}-${metric.label}`}
                className="flex flex-col-reverse justify-end"
              >
                <dt className="text-sm leading-5 text-muted-foreground">
                  {metric.label}
                </dt>
                <dd className="font-display text-2xl font-semibold">
                  {metric.value}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
    </article>
  );
}

export function DeliverableList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li key={item} className="flex gap-3 leading-6 text-muted-foreground">
          <Check
            className="mt-1 size-4 shrink-0 text-primary"
            aria-hidden="true"
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
