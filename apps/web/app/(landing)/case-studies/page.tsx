import type { Metadata } from "next";

import {
  CaseStudyCard,
  CtaLink,
} from "@/components/conversion/ConversionPrimitives";
import { PortfolioExplorer } from "@/components/conversion/PortfolioExplorer";
import FooterSection from "@/components/landing/FooterSection";
import NavbarSection from "@/components/landing/NavbarSection";
import { shareImage } from "@/lib/constants/appDetails";
import {
  getPublicCaseStudies,
  getPublicPortfolio,
} from "@/trpc/routers/conversionProcedures";

const title = "Work and case studies";
const description =
  "Automations, data systems and products, with the problem, the decisions and the result of each one.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/case-studies" },
  openGraph: { title, description, url: "/case-studies", images: [shareImage] },
};

export default async function CaseStudiesPage() {
  const [studies, portfolio] = await Promise.all([
    getPublicCaseStudies(),
    getPublicPortfolio(),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <NavbarSection />
      <main className="flex-1">
        <header className="container py-16 sm:py-24">
          <h1 className="max-w-3xl text-balance font-display text-5xl font-semibold leading-[1.02] tracking-[-0.03em] sm:text-6xl">
            What I’ve built, and how
          </h1>
          <p className="mt-6 max-w-2xl text-pretty text-lg leading-8 text-muted-foreground">
            Each case study covers the problem, the decisions and the result.
            Clients who prefer privacy stay unnamed.
          </p>
        </header>
        <section
          aria-label="Case studies"
          className="rounded-t-[2rem] border-t bg-card sm:rounded-t-[3rem]"
        >
          <div className="container py-16 sm:py-24">
            {studies.length ? (
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {studies.map((study, index) => (
                  <CaseStudyCard
                    key={study.id}
                    study={study}
                    priority={index < 2}
                  />
                ))}
              </div>
            ) : (
              <div className="max-w-xl">
                <h2 className="font-display text-2xl font-semibold">
                  Case studies are on their way
                </h2>
                <p className="mt-3 leading-7 text-muted-foreground">
                  Until then, a short call is the quickest way to hear about
                  similar work.
                </p>
                <CtaLink
                  href="/#start-project"
                  location="case_studies_empty"
                  className="mt-7"
                >
                  Book a call
                </CtaLink>
              </div>
            )}
            <div className="mt-24 empty:hidden sm:mt-32">
              <PortfolioExplorer {...portfolio} />
            </div>
          </div>
        </section>
      </main>
      <FooterSection />
    </div>
  );
}
