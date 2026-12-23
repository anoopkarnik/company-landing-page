"use client";

import Link from "next/link";
import { useRef } from "react";

import { CmsImage } from "@/components/CmsImage";
import type { FormationId } from "@/components/scene/formations";
import { SceneStage } from "@/components/scene/Scene";
import { trackConversionEvent } from "@/lib/analytics/conversion-events";
import {
  OTHER_WORK,
  OWN_COMPANY_WORK,
  WORK_STORIES,
  type OtherWork,
} from "@/lib/constants/landing-story";
import type { PublicCaseStudy } from "@/lib/ts-types/conversion";

import {
  CtaLink,
  OVER_SCENE,
  SectionHeading,
  shortTitle,
} from "./ConversionPrimitives";
import { ProjectPicture } from "./ProjectPicture";
import { cn } from "@workspace/ui/lib/utils";

type Story = {
  study: PublicCaseStudy;
  formation: FormationId;
  title: string;
  before?: string;
  after?: string;
  fact?: string;
  note?: string;
};

const SPARE_FORMATIONS: FormationId[] = ["sheet", "bars", "voice"];
/** Labels that say what kind of tool was used, not which one. */
const VAGUE_TECHNOLOGIES = new Set(["AI", "OCR", "Responsive UI"]);

/** Written stories first; a CMS without them shows its first case studies. */
export function chooseStories(caseStudies: PublicCaseStudy[]): Story[] {
  const written = WORK_STORIES.flatMap((story) => {
    const study = caseStudies.find((item) => item.slug === story.slug);
    return study ? [{ ...story, study }] : [];
  });
  if (written.length > 0) return written;
  return caseStudies.slice(0, 3).map((study, index) => ({
    study,
    formation: SPARE_FORMATIONS[index],
    title: shortTitle(study.title),
    before: study.challenge ?? undefined,
    after: study.summary ?? undefined,
    fact: (study.metrics ?? [])
      .filter((metric) => metric.verified)
      .slice(0, 2)
      .map((metric) => `${metric.value} ${metric.label}.`)
      .join(" "),
  }));
}

type Listing = { study: PublicCaseStudy; title: string; summary?: string };

/** The case studies there are for a written list, in its order and words. */
const findWritten = (caseStudies: PublicCaseStudy[], list: OtherWork[]) =>
  list.flatMap(({ slug, ...words }): Listing[] => {
    const study = caseStudies.find((item) => item.slug === slug);
    return study ? [{ study, ...words }] : [];
  });

/** What is left, in the written order and words where there are any. */
export function chooseOtherWork(
  caseStudies: PublicCaseStudy[],
  stories: Story[],
): Listing[] {
  const told = new Set([
    ...stories.map((story) => story.study.slug),
    ...OWN_COMPANY_WORK.map(({ slug }) => slug),
  ]);
  const left = caseStudies.filter((study) => !told.has(study.slug));
  const written = findWritten(left, OTHER_WORK);
  const rest = left
    .filter((study) => written.every((item) => item.study !== study))
    .map((study) => ({
      study,
      title: shortTitle(study.title),
      summary: study.summary ?? undefined,
    }));
  return [...written, ...rest].slice(0, OTHER_WORK.length);
}

export function WorkSection({
  caseStudies,
  heading,
  description,
}: {
  caseStudies: PublicCaseStudy[];
  heading?: string | null;
  description?: string | null;
}) {
  const stories = chooseStories(caseStudies);
  const others = chooseOtherWork(caseStudies, stories);
  const own = findWritten(caseStudies, OWN_COMPANY_WORK);
  if (stories.length === 0) return null;

  return (
    <>
      <section
        id="case-studies"
        className="relative z-10 scroll-mt-16"
        aria-labelledby="work-heading"
        data-track-section="work"
      >
        <div className="container pt-24 sm:pt-32">
          <SectionHeading
            id="work-heading"
            title={heading || "What went in, and what came out"}
            description={description}
            className={OVER_SCENE}
          />
        </div>
        {stories.map((story) => (
          <StoryRow key={story.study.slug} story={story} />
        ))}
      </section>
      {others.length + own.length > 0 ? (
        <AlsoBuilt listings={others} own={own} />
      ) : null}
    </>
  );
}

function StoryRow({ story }: { story: Story }) {
  const row = useRef<HTMLElement>(null);
  const { study } = story;
  const tools = (study.technologies ?? []).filter(
    (technology) => !VAGUE_TECHNOLOGIES.has(technology),
  );

  return (
    <article
      ref={row}
      className="container grid items-center gap-x-12 gap-y-4 py-12 lg:min-h-[86svh] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:py-16"
    >
      <div className={cn("max-w-xl", OVER_SCENE)}>
        <h3 className="flex flex-wrap items-center gap-x-4 gap-y-2 text-lg font-medium text-muted-foreground">
          {story.title}
          {story.note ? (
            <span className="rounded-full border px-3 py-0.5 text-sm font-normal">
              {story.note}
            </span>
          ) : null}
        </h3>
        <dl className="mt-6 space-y-6">
          {story.before ? (
            <div>
              <dt className="font-semibold text-unsorted">In</dt>
              <dd className="mt-1 line-clamp-4 text-pretty font-display text-xl leading-snug text-muted-foreground sm:text-2xl">
                {story.before}
              </dd>
            </div>
          ) : null}
          {story.after ? (
            <div>
              <dt className="font-semibold text-primary">Out</dt>
              <dd className="mt-1 line-clamp-5 text-pretty font-display text-3xl font-semibold leading-[1.12] tracking-[-0.015em] sm:text-4xl">
                {story.after}
              </dd>
              {study.coverImageUrl ? (
                <dd className="mt-6">
                  <ProjectPicture
                    src={study.coverImageUrl}
                    title={story.title}
                    sizes="(min-width: 640px) 36rem, 100vw"
                  />
                </dd>
              ) : null}
            </div>
          ) : null}
        </dl>
        {story.fact || tools.length > 0 ? (
          <div className="mt-8 space-y-1 leading-7 text-muted-foreground">
            {story.fact ? <p className="text-pretty">{story.fact}</p> : null}
            {tools.length > 0 ? (
              <p>
                Built with {new Intl.ListFormat("en").format(tools.slice(0, 5))}
                .
              </p>
            ) : null}
          </div>
        ) : null}
        <CtaLink
          href={`/case-studies/${study.slug}`}
          location="work_story"
          variant="outline"
          className="mt-8"
        >
          Read the case study
        </CtaLink>
      </div>
      <SceneStage
        formation={story.formation}
        trigger={row}
        className="h-[min(92vw,26rem)] w-full lg:h-[min(72svh,42rem)]"
      />
    </article>
  );
}

const trackOpened = (slug: string) =>
  trackConversionEvent("case_study_opened", { slug, location: "other_work" });

function AlsoBuilt({ listings, own }: { listings: Listing[]; own: Listing[] }) {
  return (
    <section
      id="selected-work"
      className="relative z-10 scroll-mt-16 rounded-t-[2rem] border-t bg-card sm:rounded-t-[3rem]"
      aria-labelledby="other-work-heading"
      data-track-section="other-work"
    >
      <div className="container py-20 sm:py-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2
            id="other-work-heading"
            className="font-display text-3xl font-semibold tracking-[-0.02em] sm:text-4xl"
          >
            Also built
          </h2>
          <Link
            href="/case-studies"
            className="font-medium underline decoration-primary underline-offset-4 hover:text-primary"
          >
            All work
          </Link>
        </div>
        <ul className="mt-10 divide-y border-y">
          {listings.map(({ study, title, summary }) => (
            <li
              key={study.slug}
              className="group relative grid gap-5 py-7 sm:grid-cols-[11rem_minmax(0,1fr)] sm:items-center lg:grid-cols-[13rem_minmax(0,1fr)_auto] lg:gap-10"
            >
              {study.coverImageUrl ? (
                <CmsImage
                  src={study.coverImageUrl}
                  alt=""
                  width={416}
                  height={218}
                  sizes="(min-width: 640px) 13rem, 100vw"
                  className="aspect-[40/21] w-full rounded-lg border bg-muted object-cover"
                />
              ) : (
                <span className="hidden sm:block" />
              )}
              <div>
                <h3 className="font-display text-2xl font-semibold">
                  <Link
                    href={`/case-studies/${study.slug}`}
                    className="outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:ring-2 focus-visible:after:ring-ring group-hover:text-primary"
                    onClick={() => trackOpened(study.slug)}
                  >
                    {title}
                  </Link>
                </h3>
                {summary ? (
                  <p className="mt-2 line-clamp-3 max-w-2xl text-pretty leading-7 text-muted-foreground">
                    {summary}
                  </p>
                ) : null}
              </div>
              {study.clientName && study.clientName !== title ? (
                <p className="text-sm text-muted-foreground sm:col-start-2 lg:col-start-3 lg:text-right">
                  {study.clientName}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
        {own.length > 0 ? <OwnCompanyWork listings={own} /> : null}
      </div>
    </section>
  );
}

function OwnCompanyWork({ listings }: { listings: Listing[] }) {
  return (
    <>
      <h3 className="mt-16 font-display text-2xl font-semibold tracking-[-0.01em] sm:text-3xl">
        Built for SaaS Forge, my own company
      </h3>
      <ul className="mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2">
        {listings.map(({ study, title, summary }) => (
          <li key={study.slug} className="group relative">
            {study.coverImageUrl ? (
              <CmsImage
                src={study.coverImageUrl}
                alt=""
                width={1200}
                height={630}
                sizes="(min-width: 640px) 36rem, 100vw"
                className="aspect-[40/21] w-full rounded-2xl border bg-muted object-cover"
              />
            ) : null}
            <h4 className="mt-5 font-display text-2xl font-semibold">
              <Link
                href={`/case-studies/${study.slug}`}
                className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-ring group-hover:text-primary"
                onClick={() => trackOpened(study.slug)}
              >
                {title}
              </Link>
            </h4>
            {summary ? (
              <p className="mt-2 text-pretty leading-7 text-muted-foreground">
                {summary}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </>
  );
}
