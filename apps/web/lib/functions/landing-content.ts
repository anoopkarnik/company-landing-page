/**
 * Works out how the CMS has to change to match `constants/landing-content.ts`.
 * `scripts/refresh-landing-content.ts` writes the result, and `preview` shows it
 * on the pages without writing anything.
 */
import { isDeepStrictEqual } from "node:util";

import { NEW_WORK } from "../constants/new-work";
import {
  FOOTER_LABELS,
  LANDING_COPY,
  PROJECT_DESCRIPTIONS,
  PROJECT_DESCRIPTIONS_BY_TITLE,
  PROOF_METRICS,
  SERVICE_PACKAGES,
} from "../constants/landing-content";

type Fields = Record<string, unknown>;
type Row = Fields & { id: string | number };

export const CONTENT_TABLES = [
  "landingPage",
  "servicePackage",
  "project",
  "footerLink",
  "proofMetric",
] as const;
export type ContentTable = (typeof CONTENT_TABLES)[number];
export type ContentRows = Record<ContentTable, Row[]>;

export type Change = {
  table: ContentTable;
  id: string | number;
  before: Fields;
  after: Fields;
};
/** Additions are proof metrics: the only kind of record this copy creates. */
export type Plan = { changes: Change[]; additions: Row[] };

const proofFields = (order: number): Fields => ({
  ...PROOF_METRICS[order],
  verificationStatus: "VERIFIED",
  isPublished: true,
  order,
});

/** What a row should say. Empty for rows this copy has nothing to say about. */
const NEW_FIELDS: Record<ContentTable, (row: Fields) => Fields> = {
  landingPage: () => LANDING_COPY,
  servicePackage: ({ slug }) => {
    const order = SERVICE_PACKAGES.findIndex((item) => item.slug === slug);
    return order < 0 ? {} : { ...SERVICE_PACKAGES[order], order };
  },
  project: ({ slug, title }) => {
    const text =
      PROJECT_DESCRIPTIONS[slug as string] ??
      PROJECT_DESCRIPTIONS_BY_TITLE[title as string];
    return text ? { description: text, publicDescription: text } : {};
  },
  footerLink: ({ title }) => {
    const label = FOOTER_LABELS[title as string];
    return label ? { title: label } : {};
  },
  proofMetric: ({ value, isPublished }) => {
    const order = PROOF_METRICS.findIndex((item) => item.value === value);
    if (order >= 0) return proofFields(order);
    return isPublished ? { isPublished: false } : {};
  },
};

/** A backup file has no `undefined`, and the database has `null` instead. */
const same = (a: unknown, b: unknown) =>
  isDeepStrictEqual(a ?? null, b ?? null);

const pick = (row: Fields, fields: string[]) =>
  Object.fromEntries(fields.map((field) => [field, row[field]]));

export function planLandingContent(rows: ContentRows): Plan {
  const changes = CONTENT_TABLES.flatMap((table) =>
    rows[table].flatMap((row) => {
      const wanted = NEW_FIELDS[table](row);
      const fields = Object.keys(wanted).filter(
        (field) => !same(row[field], wanted[field]),
      );
      if (fields.length === 0) return [];
      return [
        {
          table,
          id: row.id,
          before: pick(row, fields),
          after: pick(wanted, fields),
        },
      ];
    }),
  );
  const page = rows.landingPage[0];
  const additions = PROOF_METRICS.flatMap(({ value }, order) =>
    rows.proofMetric.some((row) => row.value === value)
      ? []
      : [{ id: `proof-${page.id}-${order}`, ...proofFields(order) }],
  );
  return { changes, additions };
}

/** Undoes a plan, but leaves anything that was edited after publishing. */
export function planRestore({ changes, additions }: Plan, rows: ContentRows) {
  const undo = {
    changes: [] as Change[],
    removals: [] as Array<string | number>,
    keptEdits: [] as string[],
  };
  const find = (table: ContentTable, id: string | number) =>
    rows[table].find((row) => row.id === id);

  for (const { table, id, before, after } of changes) {
    const row = find(table, id);
    if (!row) continue;
    const name = String(row.title ?? id);
    const back: string[] = [];
    for (const field of Object.keys(after)) {
      if (same(row[field], before[field])) continue;
      if (same(row[field], after[field])) back.push(field);
      else undo.keptEdits.push(`${name}: ${field}`);
    }
    if (back.length > 0)
      undo.changes.push({
        table,
        id,
        before: pick(row, back),
        after: pick(before, back),
      });
  }
  for (const addition of additions) {
    const row = find("proofMetric", addition.id);
    if (!row) continue;
    const edited = Object.keys(addition).filter(
      (field) => !same(row[field], addition[field]),
    );
    if (edited.length > 0)
      undo.keptEdits.push(`${addition.value}: ${edited.join(", ")}`);
    else undo.removals.push(addition.id);
  }
  return undo;
}

const previewing = () => process.env.LANDING_CONTENT_PREVIEW === "true";
const updated = <T extends object>(table: ContentTable, row: T): T => ({
  ...row,
  ...NEW_FIELDS[table](row as Fields),
});
const byOrder = (a: { order?: number }, b: { order?: number }) =>
  (a.order ?? 0) - (b.order ?? 0);

type Ranked = { isFeatured?: boolean; order?: number };

export const missingWork = (caseStudies: Array<{ slug: string }>) =>
  NEW_WORK.filter(({ caseStudy }) =>
    caseStudies.every(({ slug }) => slug !== caseStudy.slug),
  );

/**
 * With `LANDING_CONTENT_PREVIEW=true`, public pages show this copy before it is
 * published. Use it only on data the admin panel does not read: a form that
 * opened with previewed text would save it. Footer labels are left out for that
 * reason, because the admin shares their query.
 */
export const preview = {
  page: <T extends object>(row: T): T =>
    previewing() ? updated("landingPage", row) : row,
  services: <T extends { order: number }>(rows: T[]): T[] =>
    previewing()
      ? rows.map((row) => updated("servicePackage", row)).sort(byOrder)
      : rows,
  projects: <T extends object>(rows: T[]): T[] =>
    previewing() ? rows.map((row) => updated("project", row)) : rows,
  /** Also shows case studies that are written, but not in the CMS yet. */
  caseStudies: <T extends { slug: string }>(rows: T[]): T[] => {
    if (!previewing()) return rows;
    const added = missingWork(rows).map(
      ({ caseStudy }) =>
        ({ ...caseStudy, id: caseStudy.slug, updatedAt: new Date() }) as object,
    );
    return ([...added, ...rows] as Array<T & Ranked>).sort(
      (a, b) =>
        Number(b.isFeatured ?? false) - Number(a.isFeatured ?? false) ||
        byOrder(a, b),
    );
  },
  proof: <T extends object>(rows: T[]): T[] =>
    previewing()
      ? PROOF_METRICS.map(
          (metric, order) => ({ id: metric.value, ...proofFields(order) }) as T,
        )
      : rows,
};
