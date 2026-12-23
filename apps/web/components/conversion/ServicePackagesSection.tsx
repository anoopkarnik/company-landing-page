"use client";

import Link from "next/link";
import { ChevronDown } from "lucide-react";

import { trackConversionEvent } from "@/lib/analytics/conversion-events";
import { SERVICE_OUTCOMES } from "@/lib/constants/landing-story";
import {
  groupServicePackages,
  SERVICE_CATEGORY_DESCRIPTIONS,
} from "@/lib/service-packages";
import type { PublicServicePackage } from "@/lib/ts-types/conversion";
import { Button } from "@workspace/ui/components/shadcn/button";

import {
  BOOKING_HREF,
  BRIEF_HREF,
  DeliverableList,
  SectionHeading,
} from "./ConversionPrimitives";

const own = (record: Record<string, string>, key: string) =>
  Object.hasOwn(record, key) ? record[key] : undefined;

/** A price list: every package shows its price and timeline without a click. */
export function ServicePackagesSection({
  services,
  heading,
  description,
}: {
  services: PublicServicePackage[];
  heading?: string;
  description?: string;
}) {
  if (services.length === 0) return null;

  return (
    <section
      id="services"
      className="relative z-10 scroll-mt-16 border-t bg-card"
      aria-labelledby="services-heading"
      data-track-section="service-packages"
    >
      <div className="container py-20 sm:py-28">
        <SectionHeading
          id="services-heading"
          title={heading || "Services and starting prices"}
          description={description}
        />
        <div className="mt-14 space-y-16 sm:mt-20">
          {groupServicePackages(services).map((group) => (
            <ServiceGroup key={group.category} group={group} />
          ))}
        </div>
      </div>
    </section>
  );
}

function ServiceGroup({
  group,
}: {
  group: { category: string; packages: PublicServicePackage[] };
}) {
  const outcome = own(SERVICE_OUTCOMES, group.category);
  const summary = own(SERVICE_CATEGORY_DESCRIPTIONS, group.category);

  return (
    <article className="grid gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)]">
      <header className="max-w-md lg:pt-4">
        <h3 className="text-balance font-display text-2xl font-semibold leading-tight sm:text-3xl">
          {outcome ?? group.category}
        </h3>
        <p className="mt-3 text-pretty leading-7 text-muted-foreground">
          {outcome ? (
            <span className="font-medium text-foreground">
              {group.category}.{" "}
            </span>
          ) : null}
          {summary}
        </p>
      </header>
      <div className="divide-y border-y">
        {group.packages.map((service) => (
          <PackageRow
            key={service.id ?? service.slug ?? service.title}
            service={service}
          />
        ))}
      </div>
    </article>
  );
}

function PackageRow({ service }: { service: PublicServicePackage }) {
  const key = service.slug || service.title;
  // The CMS default means "the enquiry form", with this package chosen.
  const href =
    !service.ctaHref || service.ctaHref === BOOKING_HREF
      ? `/?service=${encodeURIComponent(key)}${BRIEF_HREF}`
      : service.ctaHref;

  return (
    <details
      className="group/package"
      data-service-slug={service.slug ?? undefined}
      onToggle={(event) => {
        if (event.currentTarget.open)
          trackConversionEvent("service_opened", { service: key });
      }}
    >
      <summary className="grid cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto_1.25rem] items-center gap-x-4 gap-y-1 py-5 outline-none transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-ring sm:grid-cols-[minmax(0,1fr)_8.5rem_7.5rem_1.25rem] [&::-webkit-details-marker]:hidden">
        <h4 className="text-lg font-medium leading-snug">
          {service.title}
          {service.featured ? (
            <span className="ml-3 text-sm font-normal text-muted-foreground">
              Popular
            </span>
          ) : null}
        </h4>
        <span className="col-start-1 row-start-2 text-muted-foreground sm:col-start-2 sm:row-start-1">
          {service.timeline}
        </span>
        <span className="col-start-2 row-span-2 row-start-1 self-center whitespace-nowrap text-right font-display text-xl font-semibold sm:col-start-3 sm:row-span-1">
          {service.priceFrom ? (
            <>
              <span className="mr-1 font-sans text-sm font-normal text-muted-foreground">
                from
              </span>
              {service.priceFrom}
            </>
          ) : null}
        </span>
        <ChevronDown
          className="col-start-3 row-span-2 row-start-1 size-5 self-center text-muted-foreground transition-transform group-open/package:rotate-180 motion-reduce:transition-none sm:col-start-4 sm:row-span-1"
          aria-hidden="true"
        />
      </summary>
      <div className="max-w-2xl pb-8 pt-1">
        <p className="text-pretty leading-7">{service.description}</p>
        {service.idealFor ? (
          <p className="mt-3 text-pretty leading-7 text-muted-foreground">
            <span className="font-medium text-foreground">Good fit: </span>
            {service.idealFor}
          </p>
        ) : null}
        {(service.deliverables ?? []).length > 0 ? (
          <div className="mt-6">
            <p className="mb-3 font-medium">What you get</p>
            <DeliverableList items={service.deliverables ?? []} />
          </div>
        ) : null}
        <Button asChild variant="outline" className="mt-7 h-11 px-5 text-base">
          <Link
            href={href}
            data-service={key}
            onClick={() =>
              trackConversionEvent("cta_clicked", {
                location: "service_package",
                service: key,
              })
            }
          >
            {service.ctaLabel || "Discuss this project"}
          </Link>
        </Button>
      </div>
    </details>
  );
}
