
import type { Metadata } from "next";
import "@workspace/ui/globals.css";
import "@workspace/ui/styles/animations/scroll.css";
import "@workspace/ui/styles/animations/heroBackgroundAnimation.css";
import "@workspace/ui/styles/animations/headline.css";
import { ThemeProvider } from "@workspace/ui/providers/theme-provider";

import { Toaster } from "@workspace/ui/components/shadcn/sonner";
import {
  geistSans,
  geistMono,
  cyberdyne,
  funnelDisplay,
} from "@workspace/ui/typography/font";
import { companyName, shareImage } from "../lib/constants/appDetails";
import { Analytics } from "@vercel/analytics/react";
import { GoogleAnalytics } from "@next/third-parties/google";
import { TRPCReactProvider } from "@/trpc/client";
import Support from "@/blocks/support/Support";

// Either name works. The NEXT_PUBLIC_ one is fixed at build time; the plain one
// is also read when the server starts. Local development is never counted.
const googleAnalyticsId =
  process.env.NODE_ENV === "production" &&
  (
    process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_MEASUREMENT_ID ||
    process.env.GOOGLE_ANALYTICS_MEASUREMENT_ID
  )?.trim();
// Vercel serves this script only on its own hosting; elsewhere it is a 404.
const onVercel = Boolean(process.env.VERCEL);

const publicUrl = process.env.NEXT_PUBLIC_URL || "https://bayesian-labs.com";

export const metadata: Metadata = {
  metadataBase: new URL(publicUrl),
  title: {
    default: `${companyName} — AI Automation & Full-Stack Product Development`,
    template: `%s | ${companyName}`,
  },
  description:
    "AI automation, n8n workflows, production-ready MVPs, and data integrations built end-to-end for founders and operations teams.",
  keywords: [
    "AI automation consultant",
    "n8n automation",
    "MVP development",
    "full-stack product development",
    "data engineering",
    "Hyderabad software consultant",
  ],
  authors: [{ name: "Anoop Karnik Dasika", url: publicUrl }],
  creator: "Anoop Karnik Dasika",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: publicUrl,
    siteName: companyName,
    title: `${companyName} — AI Automation & Full-Stack Product Development`,
    description:
      "AI automation, n8n workflows, production-ready MVPs, and data integrations built end-to-end.",
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title: `${companyName} — AI Automation & Full-Stack Product Development`,
    description:
      "AI automation, n8n workflows, production-ready MVPs, and data integrations built end-to-end.",
    images: [shareImage],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const themeColor = process.env.NEXT_PUBLIC_THEME || "bayesian";

  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`theme-${themeColor}`}
    >
      <body
        className={`${geistSans.className} ${geistMono.variable} ${cyberdyne.variable} ${funnelDisplay.variable} antialiased`}
      >
        <TRPCReactProvider>
          <ThemeProvider>
            {children}
            <Support />
            <Toaster />
            {onVercel ? <Analytics /> : null}
            {googleAnalyticsId ? (
              <GoogleAnalytics gaId={googleAnalyticsId} />
            ) : null}
          </ThemeProvider>
        </TRPCReactProvider>
      </body>
    </html>
  );
}
