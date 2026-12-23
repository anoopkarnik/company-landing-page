"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";

import { SceneStage } from "@/components/scene/Scene";
import { trackConversionEvent } from "@/lib/analytics/conversion-events";
import { CALL_MINUTES } from "@/lib/constants/landing-story";
import type {
  PublicHero,
  PublicServicePackage,
} from "@/lib/ts-types/conversion";
import { Button } from "@workspace/ui/components/shadcn/button";

import { OVER_SCENE, SectionHeading } from "./ConversionPrimitives";
import { ProjectEnquiryForm } from "./ProjectEnquiryForm";

/** The scheduling page, sized and colored for showing inside this one. */
export function embedUrl(link: string, host: string, dark: boolean) {
  const url = new URL(link);
  url.searchParams.set("embed_domain", host);
  url.searchParams.set("embed_type", "Inline");
  if (dark) {
    url.searchParams.set("background_color", "1a1640");
    url.searchParams.set("text_color", "f5f4ff");
    url.searchParams.set("primary_color", "22bef8");
  }
  return url.toString();
}

export function BookingSection({
  appointmentLink,
  hero,
  services,
  heading,
  description,
  successMessage,
}: {
  appointmentLink?: string | null;
  hero?: PublicHero | null;
  services: PublicServicePackage[];
  heading?: string | null;
  description?: string | null;
  successMessage?: string | null;
}) {
  return (
    <section
      id="start-project"
      className="relative z-10 scroll-mt-16"
      aria-label="Get in touch"
      data-track-section="booking"
    >
      {appointmentLink ? (
        <Calendar
          link={appointmentLink}
          notes={[hero?.availability, hero?.responseTime]}
        />
      ) : null}
      <ProjectEnquiryForm
        services={services}
        appointmentLink={appointmentLink}
        heading={
          heading ||
          (appointmentLink ? "Rather write?" : "Tell me what needs to change")
        }
        description={description}
        successMessage={successMessage}
      />
    </section>
  );
}

function Calendar({
  link,
  notes,
}: {
  link: string;
  notes: Array<string | null | undefined>;
}) {
  const row = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [open, setOpen] = useState(false);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (!open) return;
    frame.current?.focus({ preventScroll: true });
    const onMessage = (event: MessageEvent) => {
      if (
        event.origin === "https://calendly.com" &&
        event.data?.event === "calendly.event_scheduled"
      )
        trackConversionEvent("call_booked", { location: "calendar" });
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [open]);

  return (
    <div
      ref={row}
      className="container grid items-center gap-x-12 gap-y-6 py-20 sm:py-28 lg:min-h-[86svh] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]"
    >
      <div className={OVER_SCENE}>
        <SectionHeading
          title={
            <>
              Book a{" "}
              <span className="whitespace-nowrap">{CALL_MINUTES}-minute</span>{" "}
              call
            </>
          }
          description="Tell me what takes too long, or what you want to launch. You’ll leave with a clear next step, even if we’re not a fit."
        />
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          {open ? null : (
            <Button
              type="button"
              className="h-12 rounded-lg px-6 text-base"
              onClick={() => {
                setOpen(true);
                trackConversionEvent("booking_opened", {
                  location: "calendar",
                });
              }}
            >
              Show available times
            </Button>
          )}
          <a
            href={link}
            target="_blank"
            rel="noreferrer noopener"
            className="font-medium underline decoration-primary underline-offset-4 hover:text-primary"
            onClick={() =>
              trackConversionEvent("booking_opened", { location: "new_tab" })
            }
          >
            Open the calendar in a new tab
          </a>
        </div>
        <ul className="mt-8 space-y-1 text-muted-foreground">
          {notes.filter(Boolean).map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </div>
      {open ? (
        <iframe
          ref={frame}
          title="Choose a time for a call"
          src={embedUrl(
            link,
            window.location.hostname,
            resolvedTheme === "dark",
          )}
          className="h-[44rem] w-full rounded-2xl border bg-card"
        />
      ) : (
        <SceneStage
          formation="calendar"
          trigger={row}
          className="h-[min(84vw,24rem)] w-full lg:h-[min(62svh,34rem)]"
        />
      )}
    </div>
  );
}
