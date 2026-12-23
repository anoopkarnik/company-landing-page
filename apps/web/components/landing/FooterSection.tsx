"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { useSuspenseQuery } from "@tanstack/react-query";

import { CmsImage } from "@/components/CmsImage";
import type { FooterProps, FooterSectionProps } from "@/lib/ts-types/landing";
import { useTRPC } from "@/trpc/client";

const siteLinks: FooterProps[] = [
  { label: "Work", href: "/case-studies", type: "Site" },
  { label: "Services", href: "/#services", type: "Site" },
  { label: "About", href: "/about", type: "Site" },
  { label: "Blog", href: "/blog", type: "Site" },
  { label: "Documentation", href: "/doc", type: "Site" },
];

const FooterSection = () => {
  const trpc = useTRPC();
  const { data } = useSuspenseQuery(trpc.landing.getLandingInfo.queryOptions());
  const footer = data.footerSection as FooterSectionProps;
  const email = data.contactUs?.supportEmailAddress?.trim();
  const title = footer.title?.trim();
  const creator = footer.creator?.trim();
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const logo =
    mounted && resolvedTheme === "dark" ? footer.darkLogo : footer.logo;
  const links = [...siteLinks, ...(footer.footerList ?? [])];
  const groups = [...new Set(links.map((link) => link.type))];

  return (
    <footer id="footer" className="relative z-10 border-t bg-background">
      <div className="container grid grid-cols-2 gap-x-8 gap-y-12 py-16 md:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))]">
        <div className="col-span-2 md:col-span-1">
          <Link href="/" className="inline-flex items-center gap-3">
            {logo ? (
              <CmsImage
                src={logo}
                alt=""
                width={40}
                height={40}
                className="size-10 object-contain"
              />
            ) : null}
            <span className="font-cyberdyne font-semibold">{title}</span>
          </Link>
          {email ? (
            <p className="mt-5">
              <a
                href={`mailto:${email}`}
                className="underline decoration-primary underline-offset-4 hover:text-primary"
              >
                {email}
              </a>
            </p>
          ) : null}
        </div>
        {groups.map((group) => (
          <nav key={group} aria-label={group}>
            <p className="font-semibold">{group}</p>
            <ul className="mt-4 space-y-3">
              {links
                .filter((link) => link.type === group)
                .map((link) => (
                  <li key={`${link.label}-${link.href}`}>
                    <FooterLink link={link} />
                  </li>
                ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="container">
        <p className="border-t py-8 text-sm text-muted-foreground">
          &copy; <span suppressHydrationWarning>{new Date().getFullYear()}</span>{" "}
          {title}
          {creator && creator !== title ? (
            <>
              . Made by{" "}
              <a
                href={footer.creatorLink}
                target="_blank"
                rel="noreferrer noopener"
                className="underline underline-offset-4 hover:text-foreground"
              >
                {creator}
              </a>
            </>
          ) : null}
        </p>
      </div>
    </footer>
  );
};

function FooterLink({ link }: { link: FooterProps }) {
  const className =
    "text-muted-foreground transition-colors hover:text-foreground";
  return link.href?.startsWith("/") ? (
    <Link href={link.href} className={className}>
      {link.label}
    </Link>
  ) : (
    <a
      href={link.href}
      target="_blank"
      rel="noreferrer noopener"
      className={className}
    >
      {link.label}
    </a>
  );
}

export default FooterSection;
