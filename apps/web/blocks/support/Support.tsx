"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  BookOpen,
  CalendarDays,
  FileText,
  Mail,
  MessageCircleQuestion,
  Newspaper,
  X,
} from "lucide-react";

import Message from "@/components/support/Message";
import Newsletter from "@/components/support/Newsletter";
import { trackConversionEvent } from "@/lib/analytics/conversion-events";
import { useTRPC } from "@/trpc/client";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@workspace/ui/components/shadcn/popover";

type Panel = "message" | "newsletter" | null;

const optionStyle =
  "flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left font-medium outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-5 [&_svg]:text-muted-foreground";

/**
 * The help button in the corner. A popover, not a menu: menus take over the
 * Tab key, which would make the forms inside impossible to fill in.
 */
const Support = () => {
  const [open, setOpen] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const trpc = useTRPC();
  const { data } = useQuery({
    ...trpc.landing.getLandingInfo.queryOptions(),
    // The widget lives outside page-level hydration boundaries. Waiting for
    // the browser avoids a server-side HTTP call back into this application.
    enabled: typeof window !== "undefined",
  });
  const supportEmail = data?.contactUs?.supportEmailAddress;
  const candidate = data?.heroSection?.appointmentLink?.trim();
  const appointmentLink =
    candidate && /^https?:\/\//.test(candidate) ? candidate : null;

  const close = () => setOpen(false);

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setPanel(null);
      }}
    >
      <PopoverTrigger
        aria-label={open ? "Close help" : "Help and contact"}
        className="fixed bottom-4 right-4 z-50 grid size-12 cursor-pointer place-items-center rounded-full border bg-card text-foreground shadow-lg outline-none transition-colors hover:border-primary hover:text-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:bottom-6 sm:right-6 print:hidden"
      >
        {open ? (
          <X className="size-5" aria-hidden="true" />
        ) : (
          <MessageCircleQuestion className="size-6" aria-hidden="true" />
        )}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        side="top"
        sideOffset={12}
        collisionPadding={16}
        aria-label="Help and contact"
        className={panel ? "w-80 rounded-xl p-5" : "w-64 rounded-xl p-2"}
      >
        {panel === "message" ? <Message setActivePanel={setPanel} /> : null}
        {panel === "newsletter" ? (
          <Newsletter setActivePanel={setPanel} />
        ) : null}
        {panel === null ? (
          <ul>
            {appointmentLink ? (
              <li>
                <a
                  href={appointmentLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={optionStyle}
                  onClick={() => {
                    close();
                    trackConversionEvent("booking_opened", {
                      location: "support",
                    });
                  }}
                >
                  <CalendarDays aria-hidden="true" /> Book a call
                </a>
              </li>
            ) : null}
            {supportEmail ? (
              <li>
                <button
                  type="button"
                  className={optionStyle}
                  onClick={() => setPanel("message")}
                >
                  <Mail aria-hidden="true" /> Send a message
                </button>
              </li>
            ) : null}
            <li>
              <button
                type="button"
                className={optionStyle}
                onClick={() => setPanel("newsletter")}
              >
                <Newspaper aria-hidden="true" /> Get the newsletter
              </button>
            </li>
            <li>
              <Link href="/blog" className={optionStyle} onClick={close}>
                <FileText aria-hidden="true" /> Read the blog
              </Link>
            </li>
            <li>
              <Link href="/doc" className={optionStyle} onClick={close}>
                <BookOpen aria-hidden="true" /> Read the documentation
              </Link>
            </li>
          </ul>
        ) : null}
      </PopoverContent>
    </Popover>
  );
};

export default Support;
