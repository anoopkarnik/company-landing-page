import { withCaseStudyVisuals } from "../../functions/case-study-visuals";
import type { CaseStudyContent } from "./types";

/** Reviewed against the career code in life-forge on 23 December 2026. */
export const jobApplicationAssistantCaseStudy = withCaseStudyVisuals({
  title: "Job application assistant: tailored documents, no invented facts",
  summary:
    "An assistant that finds openings, checks how well they fit, and writes the resume and cover letter from a library of real experience. The person sends everything themselves. Built for SaaS Forge, my own company, as part of Life OS.",
  challenge:
    "A good application is slow: read the posting, decide if it is worth it, then rewrite the same resume again. AI makes the writing fast and adds a new risk. It fills gaps with skills and results the person never had. The assistant had to save the time without ever making something up.",
  solutionMdx: `
<CaseStudyStory visual="job-assistant-library">

### Keep the facts in one place

Every job, project, skill and result is saved once, with tags. This library is the only source the assistant may use for facts.

It can improve the wording and choose what fits. It may not add an employer, a date or a certificate.

</CaseStudyStory>

<CaseStudyStory visual="job-assistant-board" reverse>

### Follow each application to the end

Each application keeps its posting, documents, status and next date together. Resumes, cover letters, proposals and follow-up notes are drafted from there.

</CaseStudyStory>

### Decide before writing

The assistant can check public job boards and read job alerts, so there is a list to choose from. For each opening it compares the requirements with the library.

A requirement only counts as met if there is an entry that proves it. Otherwise it is marked as unverified, however good the match sounds.

### Practise the conversation

For interviews it prepares a plan, asks one question at a time and gives feedback on the answer. Good answers can be saved for the next round.
`,
  contributionMdx: `
SaaS Forge is my own company, so I was both the client and the developer. I designed and built all of it:

- **The library and the resume editor**, with export to PDF.
- **The job search**, which reads public boards without scraping behind a login.
- **The fit check and the document writer**, including the rules that stop invented facts.
- **Interview practice and follow-ups**, on the web and on the phone.

Several ideas, including the fit score, came from the open-source project career-ops. I adapted them to work with the library.
`,
  architectureMdx: `
1. **Find:** openings come from three public job-board systems, from job alerts, or from a pasted link.
2. **Check:** an AI model compares the posting with the library. The code then removes every claim without a matching entry.
3. **Write:** documents are generated in a fixed structure, so the layout stays intact and each part can be edited.
4. **Review:** everything is saved as a draft. The assistant never sends an application or a message.

Long AI tasks run in the background, so the page stays usable.
`,
  outcomeMdx: `
It is live inside [Life OS](/case-studies/life-os). The public demo shows the library and the application board with a made-up person.

**Where this fits in a business:** recruiters who prepare candidate profiles, agencies that write proposals, and sales teams that answer the same tender questions. The pattern is the same: one library of approved facts, and documents written only from it.

The main lesson was that asking an AI to be honest is not enough. The check has to sit in the code, after the model has answered.
`,
  technologies: [
    "TypeScript",
    "Next.js",
    "React Native",
    "Python",
    "PostgreSQL",
    "Large language models",
    "Background jobs",
  ],
  metrics: [
    {
      value: "3",
      label: "public job-board systems it can read",
      verified: true,
    },
    {
      value: "1",
      label: "library of facts behind every document",
      verified: true,
    },
  ],
} satisfies CaseStudyContent);
