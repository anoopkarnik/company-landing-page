import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  PlayCircle,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";

import { CmsImage } from "@/components/CmsImage";
import FooterSection from "@/components/landing/FooterSection";
import NavbarSection from "@/components/landing/NavbarSection";
import { MdxContent } from "@/components/mdx/MdxContent";
import { serializeMdx } from "@/lib/functions/serialize-mdx";
import { getPublicCaseStudyBySlug } from "@/trpc/routers/conversionProcedures";
import { Badge } from "@workspace/ui/components/shadcn/badge";
import { Button } from "@workspace/ui/components/shadcn/button";

interface Props {
  params: Promise<{ slug: string }>;
}

const getStudy = cache((slug: string) => getPublicCaseStudyBySlug(slug));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const study = await getStudy(slug);
  if (!study) {
    return {
      title: "Case study not found",
      robots: { index: false, follow: false },
    };
  }
  const title = study.seoTitle || study.title;
  const description = study.seoDescription || study.summary || undefined;
  return {
    title,
    description,
    alternates: { canonical: `/case-studies/${study.slug}` },
    openGraph: {
      type: "article",
      title,
      description,
      url: `/case-studies/${study.slug}`,
      modifiedTime: study.updatedAt,
      images: study.coverImageUrl ? [{ url: study.coverImageUrl }] : undefined,
    },
    twitter: {
      card: study.coverImageUrl ? "summary_large_image" : "summary",
      title,
      description,
      images: study.coverImageUrl ? [study.coverImageUrl] : undefined,
    },
  };
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const study = await getStudy(slug);
  if (!study) notFound();
  const visualLayout = Boolean(
    study.solutionMdx?.includes('className="case-study-story'),
  );
  const verifiedMetrics = study.metrics.filter((metric) => metric.verified);

  const [solution, contribution, outcome, architecture] = await Promise.all([
    serializeMdx(study.solutionMdx || ""),
    serializeMdx(study.contributionMdx || ""),
    serializeMdx(study.outcomeMdx || ""),
    serializeMdx(study.architectureMdx || ""),
  ]);
  const sections = [
    {
      id: "the-problem",
      label: "The problem",
      visible: Boolean(study.challenge),
    },
    {
      id: "the-build",
      label: "Solution and workflows",
      visible: Boolean(solution.compiledSource),
    },
    {
      id: "contribution",
      label: "What I owned",
      visible: Boolean(contribution.compiledSource),
    },
    {
      id: "architecture",
      label: "Architecture and engineering",
      visible: Boolean(architecture.compiledSource),
    },
    {
      id: "outcome",
      label: "Outcomes and lessons",
      visible: Boolean(outcome.compiledSource),
    },
    {
      id: "visual-evidence",
      label: "Product views",
      visible: study.gallery.length > 0,
    },
  ].filter((section) => section.visible);
  const baseUrl = (
    process.env.NEXT_PUBLIC_URL || "http://localhost:3000"
  ).replace(/\/$/, "");
  const structuredData = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Article",
    headline: study.title,
    description: study.summary,
    image: study.coverImageUrl || undefined,
    dateModified: study.updatedAt,
    author: { "@type": "Person", name: "Anoop Karnik Dasika" },
    publisher: { "@type": "Organization", name: "Bayesian Labs" },
    about: study.technologies,
    mainEntityOfPage: `${baseUrl}/case-studies/${study.slug}`,
  }).replace(/</g, "\\u003c");

  return (
    <div className="flex min-h-screen flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredData }}
      />
      <NavbarSection showLandingRoutes={false} />
      <main className="flex-1">
        <article>
          <header className="border-b bg-muted/20">
            <div className="container py-14 sm:py-20">
              <Link
                href="/case-studies"
                className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="size-4" aria-hidden="true" /> All case
                studies
              </Link>
              <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_0.85fr] lg:items-center">
                <div>
                  <div className="flex flex-wrap gap-2">
                    {study.clientName ? (
                      <Badge variant="secondary">{study.clientName}</Badge>
                    ) : null}
                    {study.industry ? (
                      <Badge variant="outline">{study.industry}</Badge>
                    ) : null}
                    {study.timeline ? (
                      <Badge variant="outline">{study.timeline}</Badge>
                    ) : null}
                  </div>
                  <h1 className="mt-5 text-balance text-4xl font-bold tracking-tight sm:text-6xl">
                    {study.title}
                  </h1>
                  <p className="mt-6 max-w-3xl text-lg leading-8 text-muted-foreground">
                    {study.summary}
                  </p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    {study.projectUrl ? (
                      <Button asChild>
                        <a
                          href={study.projectUrl}
                          target="_blank"
                          rel="noreferrer noopener"
                        >
                          View project <ArrowUpRight aria-hidden="true" />
                        </a>
                      </Button>
                    ) : null}
                    {study.demoVideoUrl ? (
                      <Button asChild variant="outline">
                        <a
                          href={study.demoVideoUrl}
                          target="_blank"
                          rel="noreferrer noopener"
                        >
                          <PlayCircle aria-hidden="true" /> Watch demo
                        </a>
                      </Button>
                    ) : null}
                  </div>
                </div>
                {study.coverImageUrl ? (
                  <div className="overflow-hidden rounded-3xl border bg-muted shadow-2xl">
                    <CmsImage
                      src={study.coverImageUrl}
                      alt={`${study.title} preview`}
                      width={1200}
                      height={750}
                      sizes="(min-width: 1024px) 600px, 100vw"
                      priority
                      className="aspect-[16/10] h-full w-full object-cover"
                    />
                  </div>
                ) : null}
              </div>
            </div>
          </header>

          {visualLayout ? (
            <div className="border-b bg-background lg:sticky lg:top-16 lg:z-20">
              <nav
                aria-label="Case study contents"
                className="container flex flex-wrap gap-x-6 gap-y-1 py-3"
              >
                {sections.map((section) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="rounded-sm py-2 text-sm text-muted-foreground hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    {section.label}
                  </a>
                ))}
              </nav>
            </div>
          ) : null}
          <div
            className={`container grid gap-12 py-16 lg:py-20 ${visualLayout ? "" : "lg:grid-cols-[minmax(0,1fr)_280px]"}`}
          >
            <div className="min-w-0 space-y-14">
              <div className={visualLayout ? "hidden" : "lg:hidden"}>
                <CaseStudyContents sections={sections} />
              </div>
              {study.challenge ? (
                <CaseSection
                  eyebrow="The problem"
                  title="What needed to change"
                >
                  <p className="max-w-4xl text-lg leading-8 text-muted-foreground">
                    {study.challenge}
                  </p>
                </CaseSection>
              ) : null}
              {solution.compiledSource ? (
                <CaseSection
                  eyebrow="The build"
                  title="Solution and implementation"
                >
                  <MdxArticle source={solution} wide={visualLayout} />
                </CaseSection>
              ) : null}
              {contribution.compiledSource ? (
                <CaseSection eyebrow="Contribution" title="What I owned">
                  <MdxArticle source={contribution} wide={visualLayout} />
                </CaseSection>
              ) : null}
              {architecture.compiledSource ? (
                <CaseSection
                  eyebrow="Architecture"
                  title="How the system fits together"
                >
                  <MdxArticle source={architecture} wide={visualLayout} />
                </CaseSection>
              ) : null}
              {outcome.compiledSource ? (
                <CaseSection eyebrow="Outcome" title="What the work changed">
                  <MdxArticle source={outcome} wide={visualLayout} />
                </CaseSection>
              ) : null}
              {study.gallery.length ? (
                <CaseSection
                  eyebrow="Visual evidence"
                  title="Product and workflow views"
                >
                  <div className="grid gap-5 sm:grid-cols-2">
                    {study.gallery.map((media, index) => (
                      <figure
                        key={`${media.url}-${index}`}
                        className="overflow-hidden rounded-2xl border bg-card"
                      >
                        <CmsImage
                          src={media.url}
                          alt={media.alt || `${study.title} view ${index + 1}`}
                          width={1200}
                          height={750}
                          sizes="(min-width: 640px) 50vw, 100vw"
                          className="aspect-[16/10] w-full object-cover"
                        />
                        {media.caption ? (
                          <figcaption className="p-3 text-sm text-muted-foreground">
                            {media.caption}
                          </figcaption>
                        ) : null}
                      </figure>
                    ))}
                  </div>
                </CaseSection>
              ) : null}
            </div>

            <aside
              className={
                visualLayout
                  ? "grid gap-6 border-t pt-10 md:grid-cols-3"
                  : "space-y-6 lg:sticky lg:top-24 lg:self-start"
              }
            >
              <div className={visualLayout ? "hidden" : "hidden lg:block"}>
                <CaseStudyContents sections={sections} />
              </div>
              {verifiedMetrics.length ? (
                <div className="rounded-2xl border bg-card p-5">
                  <h2 className="font-semibold">Project facts</h2>
                  <dl className="mt-4 space-y-5">
                    {verifiedMetrics.map((metric) => (
                      <div key={`${metric.value}-${metric.label}`}>
                        <dd className="text-2xl font-bold text-primary">
                          {metric.value}
                        </dd>
                        <dt className="mt-1 text-sm text-muted-foreground">
                          {metric.label}
                        </dt>
                      </div>
                    ))}
                  </dl>
                </div>
              ) : null}
              {study.technologies.length ? (
                <div className="rounded-2xl border bg-card p-5">
                  <h2 className="font-semibold">Technology</h2>
                  <ul className="mt-4 space-y-2">
                    {study.technologies.map((technology) => (
                      <li
                        key={technology}
                        className="flex items-center gap-2 text-sm text-muted-foreground"
                      >
                        <CheckCircle2
                          className="size-4 text-primary"
                          aria-hidden="true"
                        />{" "}
                        {technology}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              <div className="rounded-2xl bg-primary p-5 text-primary-foreground">
                <h2 className="font-semibold">Have a related problem?</h2>
                <p className="mt-2 text-sm opacity-85">
                  Share the current workflow and desired outcome. A short brief
                  is enough.
                </p>
                <Button asChild variant="secondary" className="mt-5 w-full">
                  <Link href="/#start-project">Start a project</Link>
                </Button>
              </div>
            </aside>
          </div>
        </article>
      </main>
      <FooterSection />
    </div>
  );
}

function CaseSection({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={eyebrow.toLowerCase().replaceAll(" ", "-")}
      className="scroll-mt-40"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
        {eyebrow}
      </p>
      <h2 className="mt-2 text-3xl font-bold tracking-tight">{title}</h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function MdxArticle({
  source,
  wide = false,
}: {
  source: Awaited<ReturnType<typeof serializeMdx>>;
  wide?: boolean;
}) {
  return (
    <div
      className={`prose prose-zinc break-words dark:prose-invert prose-a:text-primary prose-img:rounded-2xl ${wide ? "max-w-none [&_details_p]:max-w-[80ch] [&_details_li]:max-w-[80ch]" : "max-w-[72ch]"}`}
    >
      <MdxContent
        source={source as Parameters<typeof MdxContent>[0]["source"]}
      />
    </div>
  );
}

function CaseStudyContents({
  sections,
}: {
  sections: Array<{ id: string; label: string }>;
}) {
  return (
    <nav
      aria-label="Case study contents"
      className="rounded-2xl border bg-card p-5"
    >
      <h2 className="font-semibold">In this case study</h2>
      <ul className="mt-3 space-y-1">
        {sections.map((section) => (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              className="block rounded-sm py-1.5 text-sm text-muted-foreground hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {section.label}
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs leading-5 text-muted-foreground">
        Expand the technical sections for implementation details.
      </p>
    </nav>
  );
}
