/**
 * Adds the projects in `lib/constants/new-work.ts` to the CMS, each with its
 * case study.
 *
 *   pnpm --filter web publish:new-work            Shows what would be added
 *   pnpm --filter web publish:new-work --apply    Adds it
 *
 * When this machine uses the live database, --apply changes the live site
 * within a minute. Deploy first: the pictures come with the code. Anything
 * already in the CMS is left alone. To take a case study down again, unpublish
 * it in the admin panel.
 */
import path from "node:path";
import { fileURLToPath } from "node:url";

import type { PrismaClient } from "@workspace/database/client";

import { missingWork } from "../lib/functions/landing-content";
import { serializeMdx } from "../lib/functions/serialize-mdx";
import { loadEnvFile } from "./lib/cover-backfill";

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
await loadEnvFile(path.join(appDir, ".env.local"));
await loadEnvFile(path.join(appDir, ".env"));

const client = await import("@workspace/database/client");
const db: PrismaClient =
  (client.default as any)?.default ?? client.default ?? client;
const key = process.env.NEXT_PUBLIC_SAAS_NAME?.trim() || "company-landing-page";

console.log(`Database: ${new URL(process.env.DATABASE_URL).hostname}`);
try {
  const { id: landingPageId } = await db.landingPage.findUniqueOrThrow({
    where: { key },
    select: { id: true },
  });
  const work = missingWork(
    await db.caseStudy.findMany({
      where: { landingPageId },
      select: { slug: true },
    }),
  );
  for (const { caseStudy } of work) {
    // Fail before writing if an article cannot be shown.
    await Promise.all(
      [
        caseStudy.solutionMdx,
        caseStudy.contributionMdx,
        caseStudy.architectureMdx,
        caseStudy.outcomeMdx,
      ].map(serializeMdx),
    );
    console.log(`  + ${caseStudy.slug}: ${caseStudy.title}`);
  }

  if (work.length === 0) {
    console.log("Everything is in the CMS already.");
  } else if (!process.argv.includes("--apply")) {
    console.log("Nothing was written. Add --apply to publish.");
  } else {
    await db.$transaction(async (tx) => {
      for (const { project, caseStudy } of work) {
        const { id: projectId } = await tx.project.upsert({
          where: { landingPageId_slug: { landingPageId, slug: project.slug } },
          create: { ...project, landingPageId },
          update: {},
        });
        await tx.caseStudy.create({
          data: { ...caseStudy, landingPageId, projectId },
        });
      }
    });
    console.log("Published. The live page follows within a minute.");
  }
} finally {
  await db.$disconnect();
}
