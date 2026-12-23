import { ChevronDown } from "lucide-react";

import { QUESTIONS } from "@/lib/constants/landing-story";
import type { PublicServicePackage } from "@/lib/ts-types/conversion";

import { SectionHeading } from "./ConversionPrimitives";

/** The cheapest package, read from the list so it can never go stale. */
export function lowestPrice(services: PublicServicePackage[]) {
  const amount = (label: string) => Number(label.replace(/[^\d.]/g, ""));
  return services
    .map((service) => service.priceFrom)
    .filter((label): label is string => Boolean(label) && amount(label) > 0)
    .sort((a, b) => amount(a) - amount(b))[0];
}

export function QuestionsSection({
  services,
}: {
  services: PublicServicePackage[];
}) {
  const lowest = lowestPrice(services);
  const questions = [
    ...(lowest
      ? [
          {
            question: "What does a project cost?",
            answer: `Projects start at ${lowest}. Each service above lists its starting price and timeline. We confirm the final scope, timing and price after a short call.`,
          },
        ]
      : []),
    ...QUESTIONS,
  ];

  return (
    <section
      id="questions"
      className="relative z-10 scroll-mt-16 border-t bg-card"
      aria-labelledby="questions-heading"
      data-track-section="questions"
    >
      <div className="container grid gap-x-16 gap-y-8 py-20 sm:py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
        <SectionHeading id="questions-heading" title="Before you book" />
        <div className="divide-y border-y">
          {questions.map(({ question, answer }) => (
            <details key={question} className="group/question">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-lg font-medium outline-none transition-colors hover:text-primary focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                {question}
                <ChevronDown
                  className="size-5 shrink-0 text-muted-foreground transition-transform group-open/question:rotate-180 motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </summary>
              <p className="max-w-2xl text-pretty pb-6 leading-8 text-muted-foreground">
                {answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
