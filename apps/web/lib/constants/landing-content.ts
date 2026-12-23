/**
 * The landing page's copy, prices and proof.
 *
 * Pages read these from the CMS. `scripts/refresh-landing-content.ts` publishes
 * this file to it, and `LANDING_CONTENT_PREVIEW=true` shows this file without
 * publishing. The LifeForge sync and the service seed use the same values, so
 * running them later does not bring old copy or prices back. Day-to-day edits
 * belong in the admin panel; repeat them here if they should survive a script.
 */
import type { ServiceLevel } from "../service-packages";

/* ------------------------------------------------------------- page copy */

export const LANDING_COPY = {
  tagline: "Messy work in. Working software out.",
  valueProposition:
    "AI automations, data systems and first products for founders and operations teams. You work with the person who builds it, from the first call to the handover.",
  primaryCtaLabel: "Book a call",
  primaryCtaLink: "#start-project",
  secondaryCtaLabel: "See the work",
  secondaryCtaLink: "#case-studies",
  caseStudiesHeading: "What went in, and what came out",
  caseStudiesDescription:
    "Client projects and my own products. Clients who prefer privacy stay unnamed.",
  servicePackagesHeading: "Services and starting prices",
  servicePackagesDescription:
    "Each price covers the scope listed inside it. We confirm the final scope, timing and price after a short call.",
  portfolioHeading: "More projects",
  portfolioDescription:
    "Open-source tools and experiments, most with the source code.",
  processHeading: "Every step removes some guesswork",
  processDescription:
    "Four steps from a rough idea to a system your team can run.",
  processSteps: [
    {
      title: "Discover",
      description:
        "We pin down the problem, who it affects and how we’ll know it’s solved. Then we pick the smallest version worth building.",
    },
    {
      title: "Design",
      description:
        "I map the workflow, the data and the milestones, so you can question the plan before any code is written.",
    },
    {
      title: "Build",
      description:
        "You see working demos along the way, with automated tests and time for your feedback.",
    },
    {
      title: "Launch and hand over",
      description:
        "I deploy it, document it and train your team. We check the result and agree on any ongoing support.",
    },
  ],
  founderHeading: "Who you’ll work with",
  founderTitle: "AI automation and full-stack product builder",
  founderShortBio: [
    "I design, build and hand over every project myself. The person on your first call is the person who writes the code.",
    "Before this I built data platforms, AI assistants and backend services for healthcare products at Mpowered Health, and worked as a data scientist at LatentView. My MS in Computer Science, with a focus on AI, is from IIIT Hyderabad.",
  ].join("\n"),
  founderEducation:
    "MS in Computer Science (AI), IIIT Hyderabad. BE in Mechanical Engineering, BITS Pilani.",
  founderTimeline: [
    {
      label: "2015–2017",
      title: "Data Scientist, LatentView Analytics",
      description:
        "Worked on enterprise data and product problems for clients such as PayPal, Uber and Daimler.",
    },
    {
      label: "2018–2022",
      title: "MS in Computer Science (AI), IIIT Hyderabad",
      description:
        "Worked with Bharat Electronics Limited on an air surveillance project that the Indian Air Force approved, and published two international research papers.",
    },
    {
      label: "2021–2024",
      title: "Software Engineer, Mpowered Health",
      description:
        "Built backend services, data platforms, AI assistants and full-stack systems for healthcare products.",
    },
    {
      label: "2025–now",
      title: "Founder, Bayesian Labs",
      description:
        "AI automations, data systems and MVPs for clients, alongside my own products.",
    },
  ],
  leadHeading: "Tell me what you want to improve or launch",
  leadDescription:
    "Rather write than talk? Share the problem, the tools you use, your budget and your timing. I’ll reply with the most practical next step.",
  leadSuccessMessage:
    "Thanks, your project brief is in. I’ll reply within one business day.",
};

/* ----------------------------------------------------------------- proof */

/** One number for each kind of work, each from a published case study. */
export const PROOF_METRICS = [
  {
    value: "80%",
    label: "fewer data-related bugs",
    context:
      "After I added a validation service for health records at Mpowered Health, my employer at the time.",
    source: "Case study: fhir-data-validation-service",
  },
  {
    value: "~750",
    label: "values in one batch of six screens",
    context:
      "My screenshot pipeline turns them into sheet rows. Before that, someone typed them in by hand.",
    source: "Case study: financial-document-ocr-pipeline",
  },
  {
    value: "13",
    label: "product modules ready to reuse",
    context:
      "Billing, teams, notifications and more, in SaaS Forge, my open-source starter for web, desktop and mobile apps.",
    source: "Case study: saas-forge",
  },
];

/* -------------------------------------------------------------- services */

export type ServiceContent = {
  slug: string;
  category: string;
  level: ServiceLevel;
  title: string;
  shortDescription: string;
  idealFor: string;
  deliverables: string[];
  technologies: string[];
  timeline: string;
  /** US dollars, from roughly $1,000 for each week of work. */
  priceFrom: number;
  ctaLabel: string;
};

/** In display order: grouped by category, smallest package first. */
export const SERVICE_PACKAGES: ServiceContent[] = [
  {
    slug: "ai-automation",
    category: "Automation",
    level: "basic",
    title: "Workflow automation with AI",
    shortDescription:
      "Hand repetitive work to a workflow that connects the tools you already use. It asks a person to approve the steps that matter and raises an alert when something fails.",
    idealFor:
      "Teams that copy information between emails, spreadsheets, CRMs and internal tools.",
    deliverables: [
      "A plan of what to automate and what to leave alone",
      "Connected workflows in n8n or custom code",
      "AI steps that extract, classify or draft information",
      "Automatic retries, alerts and approval steps",
      "Deployment, documentation and handover",
    ],
    technologies: ["n8n", "AI/LLMs", "APIs", "PostgreSQL", "Next.js"],
    timeline: "1–3 weeks",
    priceFrom: 1000,
    ctaLabel: "Discuss an automation",
  },
  {
    slug: "automation-ai-extraction",
    category: "Automation",
    level: "medium",
    title: "AI document processing",
    shortDescription:
      "Turn PDFs, screenshots and call transcripts into organized rows, with checks and a review step before anything reaches your systems.",
    idealFor:
      "Teams that retype information from documents or recordings into spreadsheets or databases.",
    deliverables: [
      "Text extraction from documents, screenshots or transcripts",
      "The same fields and formats for everything extracted",
      "Validation rules and calculated fields",
      "A review step in Google Sheets, a database or an inbox",
      "Automatic retries, alerts and error logs",
    ],
    technologies: [
      "n8n",
      "PaddleOCR",
      "AI/LLMs",
      "Google Sheets",
      "PostgreSQL",
    ],
    timeline: "2–5 weeks",
    priceFrom: 2000,
    ctaLabel: "Discuss document processing",
  },
  {
    slug: "automation-platform",
    category: "Automation",
    level: "advanced",
    title: "Connected automation platform",
    shortDescription:
      "Several workflows running as one system, with shared monitoring, approvals and reporting across your team.",
    idealFor:
      "Operations teams with so many automations that failures and ownership have become the real problem.",
    deliverables: [
      "An automation plan that covers every team involved",
      "Connected workflows built from reusable parts",
      "Approval and escalation steps",
      "Monitoring, alerts and a history of every run",
      "Scheduled reports",
      "Documentation, training and handover",
    ],
    technologies: [
      "n8n",
      "AI/LLMs",
      "APIs",
      "PostgreSQL",
      "Google Workspace",
    ],
    timeline: "6–10 weeks",
    priceFrom: 6000,
    ctaLabel: "Plan an automation platform",
  },
  {
    slug: "data-ai-integration",
    category: "Data & AI",
    level: "basic",
    title: "Data and AI integration",
    shortDescription:
      "Bring scattered data together, check it early, and add AI where it helps: document extraction, search or an assistant inside the tools you already run.",
    idealFor:
      "Product and operations teams that need connected data or one focused AI feature.",
    deliverables: [
      "A review of your data sources and their quality",
      "Pipelines that collect and validate incoming data",
      "Document extraction, search or an AI assistant",
      "Monitoring and error handling",
      "Performance tests and technical documentation",
    ],
    technologies: ["Python", "Kafka", "PostgreSQL", "OCR", "LLMs"],
    timeline: "3–8 weeks",
    priceFrom: 3000,
    ctaLabel: "Discuss your data",
  },
  {
    slug: "validated-data-pipeline",
    category: "Data & AI",
    level: "medium",
    title: "Data quality and validation",
    shortDescription:
      "Catch bad records as they arrive, send them for review, and see which source they came from.",
    idealFor:
      "Teams that only find out about bad data when something downstream breaks.",
    deliverables: [
      "Agreed formats and required fields for each source",
      "Validation as data enters your system",
      "Separate paths for valid records and records to review",
      "A dashboard for inspecting failures",
      "Reports that show each source its recurring errors",
      "Monitoring, alerts and documentation",
    ],
    technologies: ["Kafka", "FHIR", "PostgreSQL", "Next.js", "Python"],
    timeline: "5–9 weeks",
    priceFrom: 5000,
    ctaLabel: "Discuss data quality",
  },
  {
    slug: "data-platform-ai",
    category: "Data & AI",
    level: "advanced",
    title: "Unified data and AI platform",
    shortDescription:
      "One shared data layer for reporting, search and AI assistants, with access controls and monitoring built in.",
    idealFor:
      "Companies with data spread across products and vendors that want AI answers based on their own records.",
    deliverables: [
      "Pipelines from each of your sources",
      "A shared warehouse or operational data model",
      "Search that lets AI answer from your own records",
      "Assistants or reports for your team",
      "Access permissions, monitoring and cost limits",
      "Performance tests and technical documentation",
    ],
    technologies: ["Python", "PostgreSQL", "Kafka", "LLMs", "Next.js"],
    timeline: "8–14 weeks",
    priceFrom: 8000,
    ctaLabel: "Plan a data platform",
  },
  {
    slug: "mvp-development",
    category: "Product Development",
    level: "basic",
    title: "MVP launch",
    shortDescription:
      "Turn a validated idea into a working product, with sign-in, payments, analytics and email ready for your first customers.",
    idealFor:
      "Founders who want one person to handle the full build of their first product.",
    deliverables: [
      "A focused scope and technical plan",
      "An interface that works on phones and desktops",
      "Backend APIs and a PostgreSQL database",
      "Sign-in, billing, analytics and email",
      "Automated deployment, documentation and handover",
    ],
    technologies: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "AI"],
    timeline: "About 3 weeks",
    priceFrom: 3000,
    ctaLabel: "Plan your MVP",
  },
  {
    slug: "production-mvp",
    category: "Product Development",
    level: "medium",
    title: "Production-ready product",
    shortDescription:
      "The parts a product needs once people rely on it: user roles, subscriptions, automated tests, error tracking and alerts.",
    idealFor:
      "Founders with early users, where downtime or billing mistakes now cost real money.",
    deliverables: [
      "Scope, architecture and database design",
      "Sign-in, user roles and permissions",
      "Payments, subscriptions and billing",
      "Automated tests and deployment",
      "Error tracking, analytics and alerts",
      "Documentation and handover",
    ],
    technologies: [
      "Next.js",
      "TypeScript",
      "PostgreSQL",
      "Prisma",
      "Stripe",
      "Vercel",
    ],
    timeline: "3–12 weeks",
    priceFrom: 6000,
    ctaLabel: "Plan a production release",
  },
  {
    slug: "scaling-mvp",
    category: "Product Development",
    level: "advanced",
    title: "Product scaling and integrations",
    shortDescription:
      "Prepare a working product for more customers, with separate workspaces, deeper integrations and performance work where it counts.",
    idealFor:
      "Teams whose product works but is straining under more customers, integrations or developers.",
    deliverables: [
      "Separate customer workspaces with secure boundaries",
      "Integrations with other tools, including webhooks",
      "Background jobs, queues and schedules",
      "Performance analysis and faster database queries",
      "Monitoring and operating guides",
      "Handover to your own team",
    ],
    technologies: [
      "Next.js",
      "TypeScript",
      "PostgreSQL",
      "Prisma",
      "Redis",
      "Vercel",
    ],
    timeline: "10–16 weeks",
    priceFrom: 10000,
    ctaLabel: "Plan the next stage",
  },
  {
    slug: "landing-page-starter",
    category: "Web Presence",
    level: "basic",
    title: "Landing page",
    shortDescription:
      "One page that loads fast, reads well on a phone and turns visitors into enquiries. There is no CMS, so content changes go through me.",
    idealFor:
      "Founders who need a credible page this week and don’t need to edit it themselves.",
    deliverables: [
      "A single-page site that works on every screen size",
      "Sections for your offer, services, proof and contact",
      "An enquiry form that emails you",
      "Search engine basics and analytics",
      "Deployment, your own domain and handover",
    ],
    technologies: ["Next.js", "TypeScript", "Tailwind CSS", "Vercel"],
    timeline: "About 2 days",
    priceFrom: 400,
    ctaLabel: "Start a landing page",
  },
  {
    slug: "landing-page-cms",
    category: "Web Presence",
    level: "medium",
    title: "Landing page with CMS",
    shortDescription:
      "Everything in the landing page, plus an admin panel where your team edits content, services and testimonials without a developer.",
    idealFor: "Teams whose copy, prices or offers change often.",
    deliverables: [
      "A marketing site with several sections",
      "An admin panel for content, services, testimonials and team",
      "Image uploads",
      "Enquiries by email and in an inbox you can manage",
      "Search engine basics, structured data and analytics",
      "Deployment, your own domain, documentation and handover",
    ],
    technologies: [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "PostgreSQL",
      "tRPC",
      "Vercel",
    ],
    timeline: "About 5 days",
    priceFrom: 1000,
    ctaLabel: "Discuss a CMS site",
  },
  {
    slug: "marketing-site-cms",
    category: "Web Presence",
    level: "advanced",
    title: "Marketing site with CMS and blog",
    shortDescription:
      "A site for more than one audience, with case studies, a blog and enquiries routed to the right place. This site runs on the same setup.",
    idealFor:
      "Companies that sell to several audiences. The HRS Hikers site, for example, speaks to individuals, parents and schools.",
    deliverables: [
      "A multi-page site with a path for each audience",
      "Case studies and a portfolio with cover images",
      "A blog and documentation that search engines can read",
      "Enquiries sorted by audience, with email notifications",
      "Structured data, sitemap and analytics",
      "Deployment behind Cloudflare, documentation and handover",
    ],
    technologies: [
      "Next.js",
      "TypeScript",
      "PostgreSQL",
      "tRPC",
      "MDX",
      "Vercel",
      "Cloudflare",
    ],
    timeline: "About 2 weeks",
    priceFrom: 2000,
    ctaLabel: "Plan a marketing site",
  },
];

/* -------------------------------------------------------------- projects */

/** By project slug. Replaces notes that were written for private use. */
export const PROJECT_DESCRIPTIONS: Record<string, string> = {
  "hrs-hikers-website":
    "A website for a hiking and camping company, with separate paths for individuals, parents and schools.",
  "financial-documents-ocr":
    "An upload tool and n8n workflow that turn six kinds of financial terminal screenshots into rows in Google Sheets, ready to review.",
  "google-analytics-and-search-report-generation":
    "An n8n system that collects Google Analytics data, draws the charts and drafts the report in Google Docs for an editor to finish.",
  "restaurant-order-vapi-call":
    "A proof of concept for taking pizza orders by phone. The voice agent can only offer items and prices that exist on the menu.",
  "fhir-data-validation-service":
    "A service that checks health records against configurable rules as they arrive, so problems are found at the source.",
  "portfolio-boilerplate":
    "An open-source developer portfolio built with Next.js, with Notion as its CMS and an AI assistant.",
  "git-grasp":
    "A web app that turns a GitHub repository into a learning path with quizzes and levels, so engineers understand new code faster.",
};

/** Projects that predate slugs in the CMS, by title. */
export const PROJECT_DESCRIPTIONS_BY_TITLE: Record<string, string> = {
  "Company Landing Page":
    "The open-source template behind this site: a landing page with an admin panel, a blog and documentation. One npx command sets it up.",
};

/* ---------------------------------------------------------------- footer */

/** Old label in the CMS, and how it should read. */
export const FOOTER_LABELS: Record<string, string> = {
  Github: "GitHub",
  Youtube: "YouTube",
  Linkedin: "LinkedIn",
  "Terms & Conditions": "Terms",
  "Cancellation/Refund Policies": "Cancellations and refunds",
  "Privacy Policy": "Privacy",
  "Contact Us": "Contact",
};
