import localFont from "next/font/local";

export const geistSans = localFont({
    src: "./fontFiles/GeistVF.woff",
    variable: "--font-geist-sans",
    weight: "100 900",
  });

export const geistMono = localFont({
    src: "./fontFiles/GeistMonoVF.woff",
    variable: "--font-geist-mono",
    weight: "100 900",
    // Only code blocks use it, so most pages should not download it up front.
    preload: false,
  });

export const cyberdyne = localFont({
    src: "./fontFiles/Cyberdyne.woff2",
    variable: "--font-cyberdyne",
    weight: "100 900",
  });

export const funnelDisplay = localFont({
    src: "./fontFiles/FunnelDisplayVF.woff2",
    variable: "--font-funnel-display",
    weight: "300 800",
  });
