"use client";

import { useSuspenseQuery } from "@tanstack/react-query";

import NavbarSection from "@/components/landing/NavbarSection";
import FooterSection from "@/components/landing/FooterSection";
import { SceneProvider } from "@/components/scene/Scene";
import type {
  PublicConversionData,
  PublicFounderProfile,
  PublicServicePackage,
} from "@/lib/ts-types/conversion";
import { useTRPC } from "@/trpc/client";

import { BookingSection } from "./BookingSection";
import { ConversionHero } from "./ConversionHero";
import { FounderSection } from "./FounderSection";
import { ProcessSection } from "./ProcessSection";
import { ProofSection } from "./ProofSection";
import { QuestionsSection } from "./QuestionsSection";
import { ServicePackagesSection } from "./ServicePackagesSection";
import { VerifiedTestimonialsSection } from "./VerifiedTestimonialsSection";
import { WorkSection } from "./WorkSection";

function externalUrl(value?: string | null) {
  const candidate = value?.trim();
  return candidate && /^https?:\/\//.test(candidate) ? candidate : null;
}

export default function ConversionLanding() {
  const trpc = useTRPC();
  const { data: landing } = useSuspenseQuery(
    trpc.landing.getLandingInfo.queryOptions(),
  );
  const { data } = useSuspenseQuery(
    trpc.conversion.getPublicConversionData.queryOptions(),
  );
  // Every field can be empty: the server sends blanks when the CMS is down.
  const conversion = data as PublicConversionData;
  const caseStudies = conversion.caseStudies ?? [];

  const services: PublicServicePackage[] =
    conversion.servicePackages && conversion.servicePackages.length > 0
      ? conversion.servicePackages
      : (landing.serviceSection?.services ?? []).map((service: any) => ({
          id: service.id,
          title: service.title,
          description: service.description,
          deliverables: [] as string[],
        }));

  const founder: PublicFounderProfile | null =
    conversion.founderProfile ??
    (landing.teamSection?.teamList?.[0]
      ? {
          name: landing.teamSection.teamList[0].name,
          title: landing.teamSection.teamList[0].position,
          shortBio: landing.teamSection.teamList[0].description,
          imageUrl: landing.teamSection.teamList[0].imageUrl,
          socialLinks: landing.teamSection.teamList[0].socialNetworks?.map(
            (social: any) => ({ label: social.name, url: social.url }),
          ),
        }
      : null);

  const appointmentLink =
    externalUrl(conversion.appointmentLink) ||
    externalUrl(landing.heroSection?.appointmentLink) ||
    null;
  const headings = conversion.headings ?? {};

  return (
    <SceneProvider>
      <div className="relative flex min-h-screen flex-col overflow-x-clip">
        <ConversionStructuredData
          title={landing.navbarSection?.title}
          logo={landing.navbarSection?.logo}
          founder={founder}
          services={services}
        />
        <NavbarSection />
        <main>
          <ConversionHero
            hero={conversion.hero}
            fallbackHeadline={landing.heroSection?.tagline}
            fallbackDescription={landing.heroSection?.description}
            caseStudies={caseStudies}
          />
          <ProofSection
            logos={conversion.clientLogos ?? []}
            metrics={conversion.proofMetrics ?? []}
            trustHeading={headings.trust}
            proofHeading={headings.proof}
          />
          <WorkSection
            caseStudies={caseStudies}
            heading={headings.caseStudies}
            description={headings.caseStudiesDescription}
          />
          <VerifiedTestimonialsSection
            testimonials={conversion.verifiedTestimonials ?? []}
          />
          <ServicePackagesSection
            services={services}
            heading={
              headings.servicePackages || landing.serviceSection?.heading
            }
            description={
              headings.servicePackagesDescription ||
              landing.serviceSection?.description
            }
          />
          <ProcessSection
            steps={conversion.processSteps ?? []}
            heading={headings.process}
            description={headings.processDescription}
          />
          <FounderSection founder={founder} heading={headings.founder} />
          <QuestionsSection services={services} />
          <BookingSection
            services={services}
            hero={conversion.hero}
            appointmentLink={appointmentLink}
            heading={headings.lead}
            description={headings.leadDescription}
            successMessage={headings.leadSuccessMessage}
          />
        </main>
        <FooterSection />
      </div>
    </SceneProvider>
  );
}

function ConversionStructuredData({
  title,
  logo,
  founder,
  services,
}: {
  title?: string | null;
  logo?: string | null;
  founder?: PublicFounderProfile | null;
  services: PublicServicePackage[];
}) {
  const baseUrl = process.env.NEXT_PUBLIC_URL?.replace(/\/$/, "");
  const graph: Array<Record<string, unknown>> = [];

  if (title) {
    graph.push({
      "@type": "Organization",
      "@id": baseUrl ? `${baseUrl}/#organization` : undefined,
      name: title,
      url: baseUrl || undefined,
      logo: logo || undefined,
    });
  }
  if (founder?.name) {
    graph.push({
      "@type": "Person",
      "@id": baseUrl ? `${baseUrl}/#founder` : undefined,
      name: founder.name,
      jobTitle: founder.title || undefined,
      description: founder.shortBio || undefined,
      image: founder.imageUrl || undefined,
      sameAs: (founder.socialLinks ?? []).map((link) => link.url),
      worksFor: title
        ? { "@id": baseUrl ? `${baseUrl}/#organization` : undefined }
        : undefined,
    });
  }
  services.forEach((service) => {
    graph.push({
      "@type": "Service",
      name: service.title,
      description: service.description,
      provider: title
        ? { "@id": baseUrl ? `${baseUrl}/#organization` : undefined }
        : undefined,
    });
  });

  if (graph.length === 0) return null;
  const json = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": graph,
  }).replace(/</g, "\\u003c");
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}
