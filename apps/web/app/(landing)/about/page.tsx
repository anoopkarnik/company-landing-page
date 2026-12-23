import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";

import { CmsImage } from "@/components/CmsImage";
import { CtaLink } from "@/components/conversion/ConversionPrimitives";
import FooterSection from "@/components/landing/FooterSection";
import NavbarSection from "@/components/landing/NavbarSection";
import { companyName } from "@/lib/constants/appDetails";
import { getQueryClient, trpc } from "@/trpc/server";
import { getPublicFounder } from "@/trpc/routers/conversionProcedures";

export const dynamic = "force-dynamic";

const getFounder = cache(getPublicFounder);

const paragraphs = (text?: string | null) =>
  (text ?? "").split(/\n+/).filter((paragraph) => paragraph.trim());

export async function generateMetadata(): Promise<Metadata> {
  const founder = await getFounder();
  if (!founder) return { title: "About" };
  const title = `About ${founder.name}`;
  const description = paragraphs(founder.shortBio)[0];
  return {
    title,
    description,
    alternates: { canonical: "/about" },
    openGraph: {
      type: "profile",
      title: `${title} | ${companyName}`,
      description,
      url: "/about",
      images: founder.imageUrl ? [{ url: founder.imageUrl }] : undefined,
    },
  };
}

export default async function AboutPage() {
  const queryClient = getQueryClient();
  const [founder] = await Promise.all([
    getFounder(),
    queryClient.ensureQueryData(trpc.landing.getLandingInfo.queryOptions()),
  ]);
  if (!founder) notFound();

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <div className="flex min-h-screen flex-col">
        <NavbarSection />
        <main className="flex-1">
          <section className="container grid items-center gap-x-16 gap-y-12 py-14 sm:py-20 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
            <div>
              <h1 className="text-balance font-display text-5xl font-semibold leading-[1.02] tracking-[-0.03em] sm:text-6xl">
                {founder.name}
              </h1>
              <p className="mt-5 text-xl text-muted-foreground">
                {[founder.title, founder.location].filter(Boolean).join(", ")}
              </p>
              <div className="mt-8 max-w-xl space-y-5 text-pretty text-lg leading-8">
                {paragraphs(founder.shortBio).map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
              <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-5">
                <CtaLink href="/#start-project" location="about">
                  Book a call
                </CtaLink>
                <ul className="flex flex-wrap gap-x-5 gap-y-2">
                  {founder.socialLinks.map((link) => (
                    <li key={link.url}>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noreferrer noopener me"
                        className="font-medium underline decoration-primary underline-offset-4 hover:text-primary"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            {founder.imageUrl ? (
              <CmsImage
                src={founder.imageUrl}
                alt={`Portrait of ${founder.name}`}
                width={984}
                height={718}
                priority
                sizes="(min-width: 1024px) 480px, 100vw"
                className="aspect-[4/3] w-full rounded-2xl object-cover object-top lg:aspect-[4/4.6]"
              />
            ) : null}
          </section>

          <section className="rounded-t-[2rem] border-t bg-card sm:rounded-t-[3rem]">
            <div className="container grid gap-x-16 gap-y-16 py-20 sm:py-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
              {founder.longBio ? (
                <div>
                  <h2 className="font-display text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
                    How I got here
                  </h2>
                  <div className="mt-7 max-w-xl space-y-5 text-pretty text-lg leading-8 text-muted-foreground">
                    {paragraphs(founder.longBio).map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                </div>
              ) : null}
              {founder.journey.length > 0 ? (
                <div>
                  <h2 className="font-display text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
                    Where I’ve worked and studied
                  </h2>
                  <ol className="mt-7 divide-y border-y">
                    {founder.journey.map((entry) => (
                      <li
                        key={`${entry.label}-${entry.title}`}
                        className="grid gap-x-8 gap-y-1 py-6 sm:grid-cols-[7rem_minmax(0,1fr)]"
                      >
                        <p className="leading-7 text-muted-foreground">
                          {entry.label}
                        </p>
                        <div>
                          <h3 className="text-lg font-semibold leading-7">
                            {entry.title}
                          </h3>
                          {entry.description ? (
                            <p className="mt-1.5 text-pretty leading-7 text-muted-foreground">
                              {entry.description}
                            </p>
                          ) : null}
                        </div>
                      </li>
                    ))}
                  </ol>
                  {founder.education ? (
                    <p className="mt-6 leading-7 text-muted-foreground">
                      {founder.education}
                    </p>
                  ) : null}
                </div>
              ) : null}
            </div>
          </section>
        </main>
        <FooterSection />
      </div>
    </HydrationBoundary>
  );
}
