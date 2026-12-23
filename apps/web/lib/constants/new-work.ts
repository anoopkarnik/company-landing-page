import { buildInPublicVideosCaseStudy } from "./case-studies/build-in-public-videos";
import { ekarvoCaseStudy } from "./case-studies/ekarvo";
import { fitnessTrainingCaseStudy } from "./case-studies/fitness-training";
import { jobApplicationAssistantCaseStudy } from "./case-studies/job-application-assistant";
import { screenTimeControlCaseStudy } from "./case-studies/screen-time-control";
import type { CaseStudyContent } from "./case-studies/types";

/** The CMS only takes full addresses; `lib/project-pictures.ts` shortens it. */
const cover = (slug: string) =>
  `https://bayesian-labs.com/case-studies/covers/${slug}.jpg`;

type Entry = {
  slug: string;
  /** Name in the project list. The case study has its own, longer title. */
  name: string;
  content: CaseStudyContent;
  type: string;
  clientName: string;
  industry: string;
  timeline: string;
  serviceSlugs: string[];
  url: string;
  seoDescription: string;
  isFeatured: boolean;
  order: number;
};

function entry({ slug, name, content, type, url, ...details }: Entry) {
  const { clientName, industry, timeline, serviceSlugs, seoDescription } =
    details;
  const shared = {
    slug,
    confidentiality: "PUBLIC",
    isFeatured: details.isFeatured,
    isPublished: true,
    order: details.order,
  };
  return {
    project: {
      ...shared,
      title: name,
      category: "Products",
      type,
      description: content.summary,
      publicDescription: content.summary,
      imageUrl: cover(slug),
      websiteLink: url,
      technologies: content.technologies,
      isClientWork: false,
    },
    caseStudy: {
      ...content,
      ...shared,
      clientName,
      industry,
      timeline,
      serviceSlugs,
      gallery: [] as string[],
      coverImageUrl: cover(slug),
      projectUrl: url,
      seoTitle: `${content.title} | Bayesian Labs`,
      seoDescription,
      clientConsentGranted: true,
    },
  };
}

/**
 * SaaS Forge (saasforge.cc) is the founder's own company. The name alone reads
 * like a client, so each of these pages has to say it, on the card too.
 */
const ownCompany = {
  clientName: "SaaS Forge",
  timeline: "Built for my own company · live demo",
  url: "https://game.bayesian-labs.com/",
  isFeatured: false,
};

/**
 * Work that is written up here but may not be in the CMS yet. The preview shows
 * it, and `scripts/publish-new-work.ts` adds it. Once it is in the CMS, the CMS
 * is what counts, and this copy is no longer used.
 */
export const NEW_WORK = [
  entry({
    slug: "ekarvo",
    name: "Ekarvo",
    content: ekarvoCaseStudy,
    type: "Full-stack product, enterprise operations",
    clientName: "Ekarvo",
    industry: "Enterprise operations",
    timeline: "Enterprise product · active development",
    serviceSlugs: ["mvp-development", "data-ai-integration"],
    url: "https://ekarvo.bayesian-labs.com/",
    seoDescription:
      "How Ekarvo helps operations teams plan work before they promise a date, and check that it was really done.",
    isFeatured: true,
    order: 2,
  }),
  entry({
    ...ownCompany,
    slug: "build-in-public-videos",
    name: "Build in public videos",
    content: buildInPublicVideosCaseStudy,
    type: "Content automation, video",
    industry: "Marketing automation",
    serviceSlugs: ["ai-automation"],
    seoDescription:
      "A tool that turns the day's work into a narrated product film and a post for X, ready for a person to check and publish.",
    order: 7,
  }),
  entry({
    ...ownCompany,
    slug: "screen-time-control",
    name: "Screen-time control",
    content: screenTimeControlCaseStudy,
    type: "Browser extension, desktop and mobile app",
    industry: "Digital wellbeing",
    serviceSlugs: ["mvp-development"],
    seoDescription:
      "Screen-time tracking and blocking with one set of rules for the browser and the phone.",
    order: 8,
  }),
  entry({
    ...ownCompany,
    slug: "job-application-assistant",
    name: "Job application assistant",
    content: jobApplicationAssistantCaseStudy,
    type: "AI assistant, web and mobile",
    industry: "Careers and recruiting",
    serviceSlugs: ["ai-automation", "data-ai-integration"],
    seoDescription:
      "An assistant that writes tailored resumes and cover letters from a library of real experience, without inventing facts.",
    order: 9,
  }),
  entry({
    ...ownCompany,
    slug: "strength-flexibility-endurance-training",
    name: "Fitness training",
    content: fitnessTrainingCaseStudy,
    type: "Training app, web and mobile",
    industry: "Health and fitness",
    serviceSlugs: ["mvp-development"],
    seoDescription:
      "A training app that tests strength, flexibility and endurance, gives each a level and plans the next workout.",
    order: 10,
  }),
];
