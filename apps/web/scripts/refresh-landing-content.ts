/**
 * Publishes the copy, prices and proof in `lib/constants/landing-content.ts`.
 *
 *   pnpm --filter web refresh:landing-content                    Shows the changes
 *   pnpm --filter web refresh:landing-content --apply            Backs up and writes
 *   pnpm --filter web refresh:landing-content --restore <file>   Undoes one --apply
 *
 * When this machine uses the live database, --apply changes the live site
 * within a minute. Testimonials, case studies, names and consent are never
 * touched, and --restore leaves alone whatever was edited in the admin panel
 * afterwards.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";

import type { Prisma, PrismaClient } from "@workspace/database/client";

import {
  planLandingContent,
  planRestore,
  type Change,
  type ContentRows,
  type Plan,
} from "../lib/functions/landing-content";
import { loadEnvFile } from "./lib/cover-backfill";

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
await loadEnvFile(path.join(appDir, ".env.local"));
await loadEnvFile(path.join(appDir, ".env"));

const args = process.argv.slice(2);
const restoreAt = args.indexOf("--restore");
const restoreFile = restoreAt < 0 ? null : args[restoreAt + 1];
if (restoreAt >= 0 && !restoreFile)
  throw new Error("--restore needs the backup file that --apply printed");

const client = await import("@workspace/database/client");
const db: PrismaClient =
  (client.default as any)?.default ?? client.default ?? client;
const key = process.env.NEXT_PUBLIC_SAAS_NAME?.trim() || "company-landing-page";

type Client = PrismaClient | Prisma.TransactionClient;

async function loadRows(client: Client): Promise<ContentRows> {
  const page = await client.landingPage.findUniqueOrThrow({ where: { key } });
  const query = {
    where: { landingPageId: page.id },
    orderBy: { order: "asc" as const },
  };
  return {
    landingPage: [page],
    servicePackage: await client.servicePackage.findMany(query),
    project: await client.project.findMany(query),
    footerLink: await client.footerLink.findMany(query),
    proofMetric: await client.proofMetric.findMany(query),
  };
}

const short = (value: unknown) => {
  const text = typeof value === "string" ? value : JSON.stringify(value);
  const line = (text ?? "(empty)").replace(/\s+/g, " ");
  return line.length > 90 ? `${line.slice(0, 89)}…` : line;
};

function print(changes: Change[], rows: ContentRows) {
  for (const { table, id, before, after } of changes) {
    const row = rows[table].find((item) => item.id === id);
    console.log(`\n${table}: ${short(row?.title ?? row?.value ?? id)}`);
    for (const field of Object.keys(after))
      console.log(
        `  ${field}\n    - ${short(before[field])}\n    + ${short(after[field])}`,
      );
  }
}

/** Writes all changes or none, and only if the CMS still is what we planned for. */
async function write<T extends { changes: Change[] }>(
  expected: T,
  planAgain: (rows: ContentRows) => T,
  extra: (tx: Prisma.TransactionClient, pageId: number) => Promise<unknown>,
) {
  await db.$transaction(
    async (tx) => {
      const rows = await loadRows(tx);
      if (!isDeepStrictEqual(planAgain(rows), expected))
        throw new Error("The CMS changed in the meantime. Nothing was written.");
      for (const { table, id, after } of expected.changes)
        await (tx[table] as any).update({ where: { id }, data: after });
      await extra(tx, rows.landingPage[0].id as number);
    },
    { timeout: 60_000 },
  );
}

/** The site caches part of this content for up to an hour. */
async function clearCache() {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return;
  const { Redis } = await import("@upstash/redis");
  const name = key.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  await new Redis({ url, token }).del(
    `company-landing:${name || "company-landing"}:landing-page:postgres:v1`,
  );
}

async function publish() {
  const rows = await loadRows(db);
  const plan = planLandingContent(rows);
  print(plan.changes, rows);
  for (const { value, label } of plan.additions)
    console.log(`\nproofMetric: new\n    + ${value} ${label}`);
  console.log(
    `\n${plan.changes.length} records to change, ${plan.additions.length} to add.`,
  );
  if (plan.changes.length + plan.additions.length === 0) return;
  if (!args.includes("--apply")) {
    console.log("Nothing was written. Add --apply to publish.");
    return;
  }

  const folder = path.join(appDir, ".generated/landing-content-backups");
  await mkdir(folder, { recursive: true });
  const backup = path.join(
    folder,
    `${new Date().toISOString().replaceAll(":", "-")}.json`,
  );
  await writeFile(backup, JSON.stringify({ key, plan, rows }, null, 2), {
    mode: 0o600,
    flag: "wx",
  });
  await write(plan, planLandingContent, (tx, landingPageId) =>
    tx.proofMetric.createMany({
      data: plan.additions.map(
        (item) =>
          ({ ...item, landingPageId }) as Prisma.ProofMetricCreateManyInput,
      ),
    }),
  );
  const left = planLandingContent(await loadRows(db));
  if (left.changes.length + left.additions.length > 0)
    throw new Error(`Some changes did not arrive. Backup: ${backup}`);
  await clearCache();
  console.log(`Published and checked. The live page follows within a minute; if it
still shows the old text, reload it once more. To undo it:
  pnpm --filter web refresh:landing-content --restore ${path.relative(appDir, backup)}
Next, refresh the built-in fallback copy: pnpm --filter web sync:cms-constants`);
}

async function restore(file: string) {
  const saved = JSON.parse(
    await readFile(path.resolve(appDir, file), "utf8"),
  ) as { key: string; plan: Plan };
  if (saved.key !== key)
    throw new Error(`This backup belongs to "${saved.key}", not "${key}".`);
  const rows = await loadRows(db);
  const undo = planRestore(saved.plan, rows);
  print(undo.changes, rows);
  await write(
    undo,
    (now) => planRestore(saved.plan, now),
    (tx) =>
      tx.proofMetric.deleteMany({
        where: { id: { in: undo.removals.map(String) } },
      }),
  );
  await clearCache();
  console.log(
    `\n${undo.changes.length} records put back, ${undo.removals.length} removed.`,
  );
  if (undo.keptEdits.length > 0)
    console.log(`Edited since, so left alone:\n  ${undo.keptEdits.join("\n  ")}`);
}

console.log(`Database: ${new URL(process.env.DATABASE_URL).hostname}`);
try {
  await (restoreFile ? restore(restoreFile) : publish());
} finally {
  await db.$disconnect();
}
