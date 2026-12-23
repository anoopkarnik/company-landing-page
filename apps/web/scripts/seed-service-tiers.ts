/**
 * Fills an empty CMS with the service packages from
 * `lib/constants/landing-content.ts`: four categories with three levels each.
 *
 *   pnpm --filter web seed:service-tiers -- --dry-run
 *   pnpm --filter web seed:service-tiers
 *
 * Packages that already exist are overwritten. To update a CMS that is in use,
 * prefer `refresh:landing-content`, which makes a backup and can undo itself.
 */
import path from "node:path";
import { fileURLToPath } from "node:url";

import type { PrismaClient } from "@workspace/database/client";

import { SERVICE_PACKAGES } from "../lib/constants/landing-content";

import { loadEnvFile, parseArgs } from "./lib/cover-backfill";

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
await loadEnvFile(path.join(appDir, ".env"));
await loadEnvFile(path.join(appDir, ".env.local"));

const { dryRun } = parseArgs(process.argv.slice(2));

const databaseModule = await import("@workspace/database/client");
const db: PrismaClient =
  (databaseModule.default as any)?.default ??
  databaseModule.default ??
  databaseModule;

const key = process.env.NEXT_PUBLIC_SAAS_NAME?.trim() || "company-landing-page";

try {
  const landingPage = await db.landingPage.findUnique({ where: { key } });
  if (!landingPage)
    throw new Error(`No landing page CMS record for key "${key}"`);

  for (const [order, service] of SERVICE_PACKAGES.entries()) {
    const where = {
      landingPageId_slug: { landingPageId: landingPage.id, slug: service.slug },
    };
    const existing = await db.servicePackage.findUnique({
      where,
      select: { id: true },
    });
    if (!dryRun) {
      const data = {
        ...service,
        priceCurrency: "USD",
        ctaLink: "#start-project",
        isFeatured: false,
        isPublished: true,
        order,
      };
      await db.servicePackage.upsert({
        where,
        create: { ...data, landingPageId: landingPage.id },
        update: data,
      });
    }
    const verb = existing ? "update" : "create";
    console.log(
      `${dryRun ? `would ${verb}` : `${verb}d`}\t${order}\t${service.category}\t${service.slug}\t$${service.priceFrom}\t${service.title}`,
    );
  }
} finally {
  await db.$disconnect();
}
