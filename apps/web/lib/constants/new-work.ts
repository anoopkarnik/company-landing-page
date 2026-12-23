import { ekarvoCaseStudy } from "./case-studies/ekarvo";

const EKARVO_URL = "https://ekarvo.bayesian-labs.com/";
/** The CMS only takes full addresses; `lib/project-pictures.ts` shortens it. */
const EKARVO_COVER = "https://bayesian-labs.com/case-studies/covers/ekarvo.jpg";

/**
 * Work that is written up here but may not be in the CMS yet. The preview shows
 * it, and `scripts/publish-new-work.ts` adds it. Once it is in the CMS, the CMS
 * is what counts, and this copy is no longer used.
 */
export const NEW_WORK = [
  {
    project: {
      slug: "ekarvo",
      title: "Ekarvo",
      category: "Products",
      type: "Full-stack product, enterprise operations",
      description: ekarvoCaseStudy.summary,
      publicDescription: ekarvoCaseStudy.summary,
      imageUrl: EKARVO_COVER,
      websiteLink: EKARVO_URL,
      technologies: ekarvoCaseStudy.technologies,
      confidentiality: "PUBLIC",
      isClientWork: false,
      isFeatured: true,
      isPublished: true,
      order: 2,
    },
    caseStudy: {
      ...ekarvoCaseStudy,
      slug: "ekarvo",
      clientName: "Ekarvo",
      industry: "Enterprise operations",
      timeline: "Enterprise product · active development",
      serviceSlugs: ["mvp-development", "data-ai-integration"],
      gallery: [] as string[],
      coverImageUrl: EKARVO_COVER,
      projectUrl: EKARVO_URL,
      seoTitle: `${ekarvoCaseStudy.title} | Bayesian Labs`,
      seoDescription:
        "How Ekarvo helps operations teams plan work before they promise a date, and check that it was really done.",
      confidentiality: "PUBLIC",
      clientConsentGranted: true,
      isFeatured: true,
      isPublished: true,
      order: 2,
    },
  },
];
