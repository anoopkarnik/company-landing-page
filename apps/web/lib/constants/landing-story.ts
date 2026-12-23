/**
 * Copy for the landing page that is not in the CMS: which projects tell the
 * story, and what goes in and comes out of each. Headline, prices, process
 * steps and founder details still come from the CMS.
 *
 * Every line here is taken from the matching case study. Keep it that way: a
 * claim that is not in the case study does not belong on the landing page.
 */
import type {
  FormationId,
  ProjectKind,
} from "@/components/scene/formations";

export type WorkStory = {
  slug: string;
  formation: FormationId;
  title: string;
  before: string;
  after: string;
  /** One plain fact about its size or how it is built. */
  fact: string;
  note?: string;
};

/** Case studies told in full, in order. Slugs missing from the CMS drop out. */
export const WORK_STORIES: WorkStory[] = [
  {
    slug: "financial-document-ocr-pipeline",
    formation: "sheet",
    title: "Reading financial screenshots",
    before: "Six kinds of dense terminal screenshots, typed out by hand.",
    after: "Rows in a Google Sheet, ready to review.",
    fact: "The six sample screens hold about 750 values between them.",
  },
  {
    slug: "automated-ga4-search-reporting",
    formation: "bars",
    title: "Preparing the analytics report",
    before: "The same exports, charts and notes, rebuilt for every report.",
    after: "A drafted report with its charts, waiting for an editor.",
    fact: "Collecting, charting and writing are separate steps, so each can change on its own.",
  },
  {
    slug: "voice-driven-restaurant-ordering",
    formation: "voice",
    title: "Taking pizza orders by phone",
    before: "A caller who changes their mind halfway through the order.",
    after: "A confirmed order with only real menu items and prices.",
    fact: "The prototype’s sample data covers 12 menu items and 25 order lines.",
    note: "Proof of concept",
  },
];

export type HeroProject = {
  slug: string;
  kind: ProjectKind;
  label: string;
  caption: string;
};

/** What the three buttons under the hero scene switch between. */
export const HERO_PROJECTS: HeroProject[] = [
  {
    slug: "financial-document-ocr-pipeline",
    kind: "screenshots",
    label: "Screenshots",
    caption: "Financial screenshots become rows in a sheet.",
  },
  {
    slug: "automated-ga4-search-reporting",
    kind: "reports",
    label: "Reports",
    caption: "Analytics exports become a drafted report.",
  },
  {
    slug: "voice-driven-restaurant-ordering",
    kind: "orders",
    label: "Phone orders",
    caption: "A phone call becomes a checked order. Proof of concept.",
  },
];

/** The rest of the work, listed below the stories. Others follow after these. */
export const OTHER_WORK_ORDER = [
  "hrs-hikers-website",
  "fhir-data-validation-service",
  "life-os",
  "saas-forge",
];

/** The result a buyer wants, for each service heading used in the CMS. */
export const SERVICE_OUTCOMES: Record<string, string> = {
  Automation: "Take repetitive work off your team",
  "Data & AI": "Make your data dependable",
  "Product Development": "Launch your first product",
  "Web Presence": "Put a credible site online",
};

/** One line of background under the hero buttons. */
export const CREDENTIALS =
  "MS in Computer Science (AI) from IIIT Hyderabad, two published research papers, and earlier analytics work for clients such as PayPal, Uber and Daimler while at LatentView.";

/** Length of the call behind the CMS appointment link. */
export const CALL_MINUTES = 15;

export type Question = { question: string; answer: string };

export const QUESTIONS: Question[] = [
  {
    question: "Who does the work?",
    answer:
      "I do. The person on your first call also designs the system, builds it and hands it over. There is no account manager in between.",
  },
  {
    question: "What if I don’t have a specification?",
    answer:
      "You don’t need one. Tell me the problem, the tools you use today and what a good result looks like. We work out the scope together.",
  },
  {
    question: "What do I have at the end?",
    answer:
      "A deployed system, its documentation and a handover session for your team. If you want ongoing support, we agree on it at the handover.",
  },
  {
    question: "Is my information kept private?",
    answer:
      "Yes. Your brief stays private, and if you’d rather not be named in a case study, you won’t be.",
  },
  {
    question: "What if we’re not a good fit?",
    answer: "I’ll tell you, along with the most practical next step I can see.",
  },
];
