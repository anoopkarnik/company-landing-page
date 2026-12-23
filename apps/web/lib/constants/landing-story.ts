/**
 * Copy for the landing page that is not in the CMS: which projects tell the
 * story, and what goes in and comes out of each. Headline, prices, process
 * steps and founder details still come from the CMS.
 *
 * Every line here is taken from the matching case study. Keep it that way: a
 * claim that is not in the case study does not belong on the landing page.
 */
import type { FormationId, ProjectKind } from "@/components/scene/formations";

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
    fact: "An off-the-shelf reader managed four of the six layouts. The other two needed custom tuning.",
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

export type OtherWork = { slug: string; title: string; summary: string };

/** The rest of the work, listed below the stories. Others follow after these. */
export const OTHER_WORK: OtherWork[] = [
  {
    slug: "ekarvo",
    title: "Ekarvo",
    summary:
      "An enterprise product I built with one other developer. It helps teams plan work before they promise a date, and check that it was really done.",
  },
  {
    slug: "hrs-hikers-website",
    title: "HRS Hikers",
    summary:
      "A website for a hiking and camping company, with separate paths for individuals, parents and schools.",
  },
  {
    slug: "fhir-data-validation-service",
    title: "Health record validation",
    summary:
      "Checks almost fifty types of health records as they arrive, so bad data is caught at the source.",
  },
  {
    slug: "life-os",
    title: "Life OS",
    summary:
      "My own product: a self-hosted app that keeps commitments, learning, money and relationships in one place.",
  },
  {
    slug: "saas-forge",
    title: "SaaS Forge",
    summary:
      "My open-source starter for web, desktop and mobile products. Choose the modules you need and keep the code.",
  },
];

/** Shown apart from the list above, under a heading that says whose it is. */
export const OWN_COMPANY_WORK: OtherWork[] = [
  {
    slug: "build-in-public-videos",
    title: "Build in public videos",
    summary:
      "Turns the day's work into a narrated film and a post for X, ready to check and publish.",
  },
  {
    slug: "screen-time-control",
    title: "Screen-time control",
    summary:
      "Tracks time on every device and blocks distractions with the same rules in the browser and on the phone.",
  },
  {
    slug: "job-application-assistant",
    title: "Job application assistant",
    summary:
      "Writes the resume and cover letter from a library of real experience, without inventing facts.",
  },
  {
    slug: "strength-flexibility-endurance-training",
    title: "Fitness training",
    summary:
      "Tests strength, flexibility and endurance, gives each a level and plans the next workout.",
  },
];

/** The result a buyer wants, for each service heading used in the CMS. */
export const SERVICE_OUTCOMES: Record<string, string> = {
  Automation: "Take repetitive work off your team",
  "Data & AI": "Make your data dependable",
  "Product Development": "Launch or grow your product",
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
    question: "Do we have to change the tools we use?",
    answer:
      "Usually not. I connect what you already have, such as email, spreadsheets, your CRM or a database.",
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
