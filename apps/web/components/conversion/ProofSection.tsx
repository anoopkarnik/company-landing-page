import { CmsImage } from "@/components/CmsImage";
import type {
  PublicClientLogo,
  PublicProofMetric,
} from "@/lib/ts-types/conversion";

/** Only approved logos and verified numbers ever reach this section. */
export function ProofSection({
  logos,
  metrics,
  trustHeading,
  proofHeading,
}: {
  logos: PublicClientLogo[];
  metrics: PublicProofMetric[];
  trustHeading?: string | null;
  proofHeading?: string | null;
}) {
  const approvedLogos = logos.filter((logo) => logo.approved === true);
  const verifiedMetrics = metrics
    .filter((metric) => metric.verified === true)
    .slice(0, 3);
  if (approvedLogos.length === 0 && verifiedMetrics.length === 0) return null;

  return (
    <section
      className="relative z-10 border-y bg-card"
      aria-labelledby="proof-heading"
      data-track-section="proof"
    >
      <div className="container py-14 sm:py-16">
        <h2 id="proof-heading" className="sr-only">
          {proofHeading || "Results"}
        </h2>
        {verifiedMetrics.length > 0 ? (
          <dl className="grid gap-10 md:grid-cols-3 md:gap-8 lg:gap-14">
            {verifiedMetrics.map((metric) => (
              <div
                key={metric.id ?? `${metric.value}-${metric.label}`}
                className="flex flex-col-reverse justify-end"
              >
                <dt className="mt-3 max-w-xs text-pretty text-lg leading-7">
                  {metric.label}
                  {metric.context ? (
                    <span className="mt-1 block text-base leading-6 text-muted-foreground">
                      {metric.context}
                    </span>
                  ) : null}
                </dt>
                <dd className="font-display text-6xl font-semibold leading-none tracking-[-0.03em]">
                  {metric.value}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
        {approvedLogos.length > 0 ? (
          <div className={verifiedMetrics.length > 0 ? "mt-14" : undefined}>
            <p className="text-muted-foreground">
              {trustHeading || "Selected clients"}
            </p>
            <ul className="mt-6 flex flex-wrap items-center gap-x-12 gap-y-6">
              {approvedLogos.map((logo) => (
                <li key={logo.id ?? logo.name}>
                  {logo.websiteUrl ? (
                    <a
                      href={logo.websiteUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      <ClientLogo logo={logo} />
                    </a>
                  ) : (
                    <ClientLogo logo={logo} />
                  )}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function ClientLogo({ logo }: { logo: PublicClientLogo }) {
  return logo.logoUrl ? (
    <CmsImage
      src={logo.logoUrl}
      alt={logo.name}
      width={144}
      height={36}
      className="h-9 w-auto max-w-36 object-contain opacity-75 grayscale dark:brightness-0 dark:invert"
    />
  ) : (
    <span className="font-semibold">{logo.name}</span>
  );
}
