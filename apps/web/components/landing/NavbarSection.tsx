"use client";

import { useEffect, useState } from "react";
import { GitHubLogoIcon } from "@radix-ui/react-icons";
import { MenuIcon } from "lucide-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSuspenseQuery } from "@tanstack/react-query";

import { CmsImage } from "@/components/CmsImage";
import { trackConversionEvent } from "@/lib/analytics/conversion-events";
import { useTRPC } from "@/trpc/client";
import { Button } from "@workspace/ui/components/shadcn/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@workspace/ui/components/shadcn/sheet";

import { ModeToggle } from "./ModeToggle";

const routes = [
  { label: "Work", href: "/#case-studies" },
  { label: "Services", href: "/#services" },
  { label: "How I work", href: "/#process" },
  { label: "About", href: "/#about" },
  { label: "Blog", href: "/blog" },
];
const BOOKING = "/#start-project";

const NavbarSection = () => {
  const trpc = useTRPC();
  const { data } = useSuspenseQuery(trpc.landing.getLandingInfo.queryOptions());
  const navbar = data.navbarSection;
  const [isOpen, setIsOpen] = useState(false);
  const onLandingPage = usePathname() === "/";
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const githubLink = navbar?.githubLink?.trim();
  const donateNowLink = /^https?:\/\//.test(navbar?.donateNowLink?.trim() || "")
    ? navbar.donateNowLink.trim()
    : null;

  useEffect(() => setMounted(true), []);

  // On the landing page a bare "#section" scrolls without asking the server.
  const resolveHref = (href: string) =>
    onLandingPage ? href.replace(/^\/#/, "#") : href;
  const trackBooking = (location: string) =>
    trackConversionEvent("cta_clicked", { location, destination: BOOKING });
  const logo =
    mounted && resolvedTheme === "dark" ? navbar?.darkLogo : navbar?.logo;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <nav
        className="container flex h-16 items-center justify-between gap-4"
        aria-label="Primary navigation"
      >
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2.5"
          data-track="navbar-logo"
        >
          {logo ? (
            <CmsImage
              src={logo}
              alt=""
              width={36}
              height={36}
              className="size-9 object-contain"
              priority
            />
          ) : (
            <span className="grid size-9 place-items-center rounded-xl bg-primary font-bold text-primary-foreground">
              {navbar?.title?.slice(0, 1) || "B"}
            </span>
          )}
          <span className="truncate font-cyberdyne text-sm font-semibold sm:text-base">
            {navbar?.title}
          </span>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {routes.map((route) => (
            <Link
              key={route.href}
              href={resolveHref(route.href)}
              className="rounded-md px-3 py-2 font-medium text-muted-foreground transition-colors hover:text-foreground"
              data-track="navbar-link"
            >
              {route.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <ModeToggle />
          {githubLink ? (
            <Button
              asChild
              size="icon-sm"
              variant="ghost"
              className="hidden lg:inline-flex"
            >
              <a
                href={githubLink}
                target="_blank"
                rel="noreferrer noopener"
                aria-label="Source code on GitHub"
                data-track="navbar-github"
              >
                <GitHubLogoIcon />
              </a>
            </Button>
          ) : null}
          {donateNowLink ? (
            <Button
              asChild
              size="sm"
              variant="ghost"
              className="hidden lg:inline-flex"
            >
              <a href={donateNowLink} target="_blank" rel="noreferrer noopener">
                Donate
              </a>
            </Button>
          ) : null}
          <Button asChild className="ml-1 hidden sm:inline-flex">
            <Link
              href={resolveHref(BOOKING)}
              onClick={() => trackBooking("navbar")}
            >
              Book a call
            </Link>
          </Button>

          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Open navigation menu"
                className="lg:hidden"
              >
                <MenuIcon className="size-5" aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="gap-0 p-0">
              <SheetHeader className="border-b px-5 py-5 text-left">
                <SheetTitle>{navbar?.title}</SheetTitle>
                <SheetDescription className="sr-only">
                  Pages and sections of this site
                </SheetDescription>
              </SheetHeader>
              <div className="flex flex-1 flex-col overflow-y-auto p-5">
                <nav className="flex flex-col" aria-label="Mobile navigation">
                  {[
                    ...routes,
                    { label: "Documentation", href: "/doc" },
                  ].map((route) => (
                    <Link
                      key={route.href}
                      href={resolveHref(route.href)}
                      onClick={() => setIsOpen(false)}
                      className="border-b py-4 text-lg font-medium"
                      data-track="mobile-navbar-link"
                    >
                      {route.label}
                    </Link>
                  ))}
                </nav>
                <Button asChild className="mt-7 h-12 text-base">
                  <Link
                    href={resolveHref(BOOKING)}
                    onClick={() => {
                      setIsOpen(false);
                      trackBooking("mobile_navbar");
                    }}
                  >
                    Book a call
                  </Link>
                </Button>
                {githubLink ? (
                  <Button asChild variant="outline" className="mt-3 h-12 text-base">
                    <a
                      href={githubLink}
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      <GitHubLogoIcon /> Source code
                    </a>
                  </Button>
                ) : null}
                {donateNowLink ? (
                  <Button asChild variant="outline" className="mt-3 h-12 text-base">
                    <a
                      href={donateNowLink}
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      Donate
                    </a>
                  </Button>
                ) : null}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
};

export default NavbarSection;
