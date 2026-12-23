import { withCaseStudyVisuals } from "../../functions/case-study-visuals";
import type { CaseStudyContent } from "./types";

/**
 * Reviewed against the build-in-public and linkedin-films tools in life-forge
 * on 23 December 2026. They save drafts and never publish: do not write here
 * that posts go out by themselves.
 */
export const buildInPublicVideosCaseStudy = withCaseStudyVisuals({
  title: "Build in public: the day's work becomes a finished video",
  summary:
    "A tool that reads what was built, writes the story, records the product, adds a voice and renders a short film with a post for X. A person checks it and presses publish. Built for SaaS Forge, my own company, on self-hosted open-source tools.",
  challenge:
    "Showing the work brings in customers, but making the video takes longer than many of the features it shows. So the posts stop after a week. Ready-made AI video had its own problem: it invents screens and numbers. The videos had to come out of the real work, look good without an editor, and never claim something that is not true.",
  solutionMdx: `
<CaseStudyStory visual="build-in-public-story">

### Start with a question, not a screen recording

The tool reads the changes made that day or week and picks what a user would notice. Then it writes a short story: a question, the problem, the answer.

The question is readable on the first frame, and something new appears at least every two and a half seconds.

</CaseStudyStory>

<CaseStudyStory visual="build-in-public-proof" reverse>

### Show the real product

Cards and screens are captured from the running app, signed in as a demo user, so no private data is shown.

Every number in the film comes from the app. The voice sets the pace: each card moves on the word that names it.

</CaseStudyStory>

### One story, five places

The same material becomes a post with a film for X and LinkedIn, a YouTube Short, a newsletter and a blog article. Each has its own length and format.

They are saved as drafts. The owner reads the post, watches the film and presses publish. The tool has no way to do that on its own.

### A second job for daily posts

A scheduled job looks for new LinkedIn drafts and makes a 45-second film for each. If the script contains a figure that is not in the post, it is rejected and rewritten.
`,
  contributionMdx: `
SaaS Forge is my own company, so I was both the client and the developer. I built:

- **The steps** from the change history to a finished draft, with two points where a person approves.
- **The recorder**, which only signs in as the demo user and refuses pages with private settings.
- **The film style and the checks** on length, sound, layout and made-up figures.
- **The connection to X, LinkedIn and YouTube**, including the video upload.

The voice, speech recognition and video rendering run on my own machine, in a collection of open-source tools I put together and extended. It started from the n8n self-hosted AI starter kit. The films are rendered with HyperFrames.
`,
  architectureMdx: `
1. **Read:** the change history shows what is new. Refactoring, tests and small fixes are skipped.
2. **Write:** an AI model drafts the story and the posts. The owner approves them before anything is recorded.
3. **Record:** a script opens the app as the demo user and captures whole cards and screens.
4. **Speak:** a self-hosted voice reads the lines, and speech recognition checks the words and their timing.
5. **Render:** the film is built from web pages, so the design stays the same every time.
6. **Save:** the draft lands in [Life OS](/case-studies/life-os) with its film, ready to check.
`,
  outcomeMdx: `
More than 60 films have been rendered with it so far, in wide and phone formats. They cover SaaS Forge, Life OS and questions founders ask.

**Where this fits in a business:** software companies that ship often and rarely show it, agencies that report progress to clients, and any team that turns the same kind of source into the same kind of video every week.

The main lesson was to check facts by machine and taste by hand. A script can spot an invented number every time. Whether the opening is worth watching is still a person's call.
`,
  technologies: [
    "TypeScript",
    "Python",
    "Playwright",
    "HyperFrames",
    "Self-hosted voice AI",
    "Claude",
    "X API",
    "Docker",
  ],
  metrics: [
    { value: "60+", label: "films rendered so far", verified: true },
    { value: "5", label: "channels from one story", verified: true },
  ],
} satisfies CaseStudyContent);
