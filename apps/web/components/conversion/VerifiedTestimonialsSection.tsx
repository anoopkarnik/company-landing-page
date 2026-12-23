import { CmsImage } from "@/components/CmsImage";
import type { PublicTestimonial } from "@/lib/ts-types/conversion";

import { SectionHeading } from "./ConversionPrimitives";

/**
 * Appears by itself once a real quote is published in the CMS with both
 * "verified" and "consent granted" ticked. Until then the page says nothing.
 */
export function VerifiedTestimonialsSection({
  testimonials,
}: {
  testimonials: PublicTestimonial[];
}) {
  const verified = testimonials
    .filter((item) => item.verified === true && item.consentGranted === true)
    .slice(0, 3);
  if (verified.length === 0) return null;

  return (
    <section
      id="testimonials"
      className="relative z-10 border-t bg-card"
      aria-labelledby="testimonials-heading"
      data-track-section="verified-testimonials"
    >
      <div className="container py-20 sm:py-24">
        <SectionHeading id="testimonials-heading" title="In their words" />
        <div className="mt-12 grid gap-x-12 gap-y-12 lg:grid-cols-[repeat(auto-fit,minmax(18rem,1fr))]">
          {verified.map((item) => (
            <figure
              key={item.id ?? item.name}
              className="flex flex-col border-l-2 border-primary pl-6"
            >
              <blockquote className="flex-1 text-pretty font-display text-2xl leading-snug">
                “{item.quote}”
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-4">
                {item.imageUrl ? (
                  <CmsImage
                    src={item.imageUrl}
                    alt=""
                    width={48}
                    height={48}
                    className="size-12 rounded-full object-cover"
                  />
                ) : null}
                <div className="leading-6">
                  <p className="font-medium">{item.name}</p>
                  <p className="text-muted-foreground">
                    {[item.role, item.company].filter(Boolean).join(", ")}
                  </p>
                  {item.sourceUrl ? (
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="underline decoration-primary underline-offset-4 hover:text-primary"
                    >
                      See the original
                    </a>
                  ) : null}
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
