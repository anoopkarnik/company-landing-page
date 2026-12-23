"use client";

import { track } from "@vercel/analytics";

type ConversionEvent =
  | "booking_opened"
  | "call_booked"
  | "case_study_opened"
  | "cta_clicked"
  | "hero_demo_changed"
  | "lead_form_started"
  | "lead_form_step_completed"
  | "lead_submitted"
  | "portfolio_filtered"
  | "service_opened";

type EventDetails = Record<
  string,
  string | number | boolean | null | undefined
>;

declare global {
  interface Window {
    gtag?: (command: "event", name: string, details?: EventDetails) => void;
  }
}

/**
 * Reports one visitor action. Google Analytics receives it whenever its script
 * is on the page; Vercel's `track` does nothing outside a Vercel deployment.
 */
export function trackConversionEvent(
  event: ConversionEvent,
  details: EventDetails = {},
) {
  if (typeof window === "undefined") return;
  const known = Object.fromEntries(
    Object.entries(details).filter(([, value]) => value != null),
  );
  window.gtag?.("event", event, known);
  track(event, known);
}
