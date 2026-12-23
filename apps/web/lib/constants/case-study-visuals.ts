import { publishedCaseStudyAssets } from "./case-study-assets";

export type CaseStudyVisualSpec = {
  src: string;
  title: string;
  alt: string;
  caption: string;
  kind: "diagram" | "screenshot";
};

const diagram = (
  id: string,
  title: string,
  alt: string,
  caption: string,
): CaseStudyVisualSpec => ({
  src: `/case-studies/diagrams/${id}.svg`,
  title,
  alt,
  caption,
  kind: "diagram",
});

const EXAMPLE = "Public example with made-up data.";
const DEMO = "Screens from the public demo, with made-up data.";
const FILM = "Frames from a finished film. The app data in it is made up.";

const visuals: Record<string, CaseStudyVisualSpec> = {
  "screen-time-usage": {
    src: "/case-studies/screen-time-control/usage.jpg",
    kind: "screenshot",
    title: "One week, by category and by device",
    alt: "Two charts of the same 24 hours: one split into categories such as development and entertainment, one split into browser, desktop and mobile.",
    caption: DEMO,
  },
  "screen-time-break": {
    src: "/case-studies/screen-time-control/session-break.jpg",
    kind: "screenshot",
    title: "A break after 30 minutes",
    alt: "The page that replaces a blocked site: a session break with a countdown of 14 minutes, next to a phone that lists the daily limits.",
    caption:
      "The real browser page with example values, and the demo on a phone.",
  },
  "screen-time-rules": {
    src: "/case-studies/screen-time-control/rules.jpg",
    kind: "screenshot",
    title: "Usage, schedules and limits on a phone",
    alt: "Three phone screens: time per app, blocks scheduled for working hours, and daily limits per app and category.",
    caption: DEMO,
  },
  "build-in-public-story": {
    src: "/case-studies/build-in-public-videos/story.jpg",
    kind: "screenshot",
    title: "The question, the problem, the answer",
    alt: "Three frames of a phone video: the question how much of your week did you actually finish, a drawing of habits and tasks kept in the head, and a grade.",
    caption: FILM,
  },
  "build-in-public-proof": {
    src: "/case-studies/build-in-public-videos/proof.jpg",
    kind: "screenshot",
    title: "Real cards, moving with the voice",
    alt: "Three frames of a phone video: the app's daily overview, a habit that earns 36 points, and ten steps climbing towards a flag.",
    caption: FILM,
  },
  "job-assistant-library": {
    src: "/case-studies/job-application-assistant/library.jpg",
    kind: "screenshot",
    title: "The library of real experience",
    alt: "A resume library with sections for work, projects and skills, and two saved jobs with their results.",
    caption: "The public demo. The person and the companies are made up.",
  },
  "job-assistant-board": {
    src: "/case-studies/job-application-assistant/applications.jpg",
    kind: "screenshot",
    title: "Every application, with its next date",
    alt: "A board of job and freelance applications with their status and due date, and one opened below.",
    caption: "The public demo. The person and the companies are made up.",
  },
  "fitness-tests": {
    src: "/case-studies/strength-flexibility-endurance-training/tests.jpg",
    kind: "screenshot",
    title: "Strength, flexibility and endurance",
    alt: "Three radar charts, one each for strength, flexibility and endurance, with the current level drawn inside the goal.",
    caption: DEMO,
  },
  "fitness-tiers": {
    src: "/case-studies/strength-flexibility-endurance-training/tiers.jpg",
    kind: "screenshot",
    title: "The next level is always in sight",
    alt: "Three cards with levels: aerobic capacity at tier 5, resting heart rate at tier 6 and upper body endurance at tier 5, three reps short of the next.",
    caption: DEMO,
  },
  "ekarvo-pulse": {
    src: "/case-studies/ekarvo/pulse-forecast.jpg",
    kind: "screenshot",
    title: "Next week in Pulse",
    alt: "The Pulse page with a forecast of 1,200 requests, 200 above what the team can handle, and a chart that rises past the capacity line.",
    caption: EXAMPLE,
  },
  "ekarvo-decision": {
    src: "/case-studies/ekarvo/decision-lab.jpg",
    kind: "screenshot",
    title: "Three ways to take on 200 more items",
    alt: "A choice of three plans. The selected plan combines people and rules, covers all 1,200 items and shows its added cost.",
    caption: EXAMPLE,
  },
  "ekarvo-drive": {
    src: "/case-studies/ekarvo/drive-approval.jpg",
    kind: "screenshot",
    title: "Approved, but not done yet",
    alt: "A schedule change in Drive. The requested hours and the owner's approval are checked off, and the published hours are still pending.",
    caption: EXAMPLE,
  },
  "ekarvo-trust": {
    src: "/case-studies/ekarvo/trust-limits.jpg",
    kind: "screenshot",
    title: "How far the software may go",
    alt: "Five control modes from Understand to Optimize, above three gates for authority, submission and evidence.",
    caption: EXAMPLE,
  },
  "life-product": {
    src: "/case-studies/life-os/dashboard.png",
    kind: "screenshot",
    title: "The working product",
    alt: "Life OS dashboard showing a weekly plan alongside productivity, product-building, and skill-tree task summaries.",
    caption:
      "Earlier product view: weekly planning brings several kinds of work into one workspace. Some navigation has since evolved.",
  },
  "life-overview": diagram(
    "life-overview",
    "One workspace, different parts of life",
    "Six groups of workflows share one Life OS account: do, learn, focus, build, care, and manage.",
    "A simplified map of the product. Each area keeps its own useful structure.",
  ),
  "life-progress": diagram(
    "life-progress",
    "Make returning part of the loop",
    "Choose a commitment, show up, reflect, then adjust and return to the next action.",
    "The design goal is a useful next action, even after a difficult week.",
  ),
  "life-learning": diagram(
    "life-learning",
    "From saved to understood",
    "Capture material, understand its ideas, practice, assess, and revisit gaps.",
    "Saving a link begins the learning journey; it does not complete it.",
  ),
  "life-attention": diagram(
    "life-attention",
    "See attention across devices",
    "Browser, desktop, and Android collectors feed an attention dashboard; the user sets limits, schedules, and breaks.",
    "Usage stays distinguishable by source while the user manages boundaries together.",
  ),
  "life-architecture": diagram(
    "life-architecture",
    "Where the work happens",
    "Clients call the web application, which uses PostgreSQL for records and results and durable Inngest jobs to invoke private FastAPI agents.",
    "The web layer owns access and job state. The private Python service executes agents.",
  ),
  "saas-product": {
    src: "/case-studies/saas-forge/setup.png",
    kind: "screenshot",
    title: "The starter configuration experience",
    alt: "SaaS Forge setup interface with a guided sequence, configuration choices, and a project summary.",
    caption:
      "Earlier product view: a guided setup with a visible configuration summary. Presets and module choices have since evolved.",
  },
  "saas-lifecycle": diagram(
    "saas-lifecycle",
    "Beyond the first download",
    "Select modules, set up services, customize the product, and review upgrades as the foundation evolves.",
    "A starter has to remain useful after it becomes someone's custom product.",
  ),
  "saas-modules": diagram(
    "saas-modules",
    "Compose a smaller starting point",
    "A shared identity, API, and data foundation combines with selected billing, team, AI, and operational capabilities.",
    "Capability groups summarize the 13-module catalog; each download follows its actual selection.",
  ),
  "saas-delivery": diagram(
    "saas-delivery",
    "From choices to application code",
    "Root source and starter overrides produce a clean template; the compiler applies selected modules and providers to create an application.",
    "The download is a compiled source variant, with unselected implementations removed.",
  ),
  "saas-upgrade": diagram(
    "saas-upgrade",
    "Keep the product you built",
    "Compare old and new upstream versions, review their changes, merge into custom code, and validate the upgraded app.",
    "Upgrade kits provide the change context. Overlapping custom edits still need judgment.",
  ),
  "saas-architecture": diagram(
    "saas-architecture",
    "One foundation across clients",
    "Web, desktop, and mobile use shared authentication and typed APIs with PostgreSQL data and optional queued Python AI work.",
    "Client experiences differ while identity, product data, and contracts stay shared.",
  ),
};

export const caseStudyVisuals = Object.fromEntries(
  Object.entries(visuals).map(([id, visual]) => [
    id,
    {
      ...visual,
      localSrc: visual.src,
      src: publishedCaseStudyAssets[id] ?? visual.src,
    },
  ]),
);
