import Link from "next/link";

import { CmsImage } from "@/components/CmsImage";
import type { PublicFounderProfile } from "@/lib/ts-types/conversion";

import { SectionHeading } from "./ConversionPrimitives";

export function FounderSection({
  founder,
  heading,
}: {
  founder?: PublicFounderProfile | null;
  heading?: string | null;
}) {
  if (!founder?.name && !founder?.shortBio) return null;

  return (
    <section
      id="about"
      className="relative z-10 scroll-mt-16 rounded-t-[2rem] border-t bg-card sm:rounded-t-[3rem]"
      aria-labelledby="about-heading"
      data-track-section="founder"
    >
      <div className="container grid items-center gap-x-16 gap-y-10 py-20 sm:py-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
        {founder.imageUrl ? (
          <CmsImage
            src={founder.imageUrl}
            alt={founder.name ? `Portrait of ${founder.name}` : "Portrait"}
            width={984}
            height={718}
            sizes="(min-width: 1024px) 480px, 100vw"
            className="aspect-[4/3] w-full max-w-lg rounded-2xl object-cover object-top lg:aspect-[4/4.4]"
          />
        ) : null}
        <div>
          <SectionHeading
            id="about-heading"
            title={
              heading ||
              `You work with ${founder.name?.split(" ")[0] || "me"}, start to finish`
            }
          />
          {founder.shortBio ? (
            <div className="mt-6 max-w-xl space-y-4 text-pretty text-lg leading-8 text-muted-foreground">
              {founder.shortBio
                .split(/\n+/)
                .filter(Boolean)
                .map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
            </div>
          ) : null}
          <p className="mt-8">
            <Link
              href="/about"
              className="text-lg font-medium underline decoration-primary underline-offset-4 hover:text-primary"
            >
              More about {founder.name?.split(" ")[0] || "me"}
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
