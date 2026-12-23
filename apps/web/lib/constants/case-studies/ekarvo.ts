import { withCaseStudyVisuals } from "../../functions/case-study-visuals";
import type { CaseStudyContent } from "./types";

/**
 * Reviewed against the Ekarvo source, its commit history and its public pages
 * on 23 December 2026. Ekarvo keeps a list of what may be said in public
 * (`lib/ekarvo/capabilities.ts` in its repository). Stay within it: no
 * formulas, no internal screens, and Drive is a controlled preview.
 */
export const ekarvoCaseStudy = withCaseStudyVisuals({
  title: "Ekarvo: planning the work, then proving it got done",
  summary:
    "An enterprise product in two parts, built with one other developer. Pulse helps operations teams plan demand, staffing and quality before they promise a date. Drive, now a controlled preview, carries approved work through and asks for evidence before it is called done.",
  challenge:
    "Teams that deliver work for other companies promise dates every week. Demand, shifts, skills and cost often sit in different places, so a shortfall can show up only after the promise is made. Automation adds a second problem: a tool can report a task as finished while nothing changed in the system that matters. Ekarvo is built around two questions. Can we take this work on? And did it really happen?",
  solutionMdx: `
<CaseStudyStory visual="ekarvo-pulse">

### See the shortfall before the promise

Pulse puts expected demand next to the hours a team really has. Overlapping shifts and leave are counted once, so the plan does not promise time that is not there.

In the public example, 1,200 requests are due and the team has room for 1,000. The gap of 200 is visible while there is still time to act.

</CaseStudyStory>

<CaseStudyStory visual="ekarvo-decision" reverse>

### Compare the plans, and what each one costs

Keep the current plan, move qualified people, or combine people with approved rules. Each choice shows how much work it covers, what it adds in cost, and what it leaves for the team that lends its people.

The person deciding sees the trade-off, not just a recommendation.

</CaseStudyStory>

<CaseStudyStory visual="ekarvo-drive">

### An approval is not proof

Drive is the part that acts. In this example the owner has approved longer opening hours, but the request stays open: the scheduling system has not confirmed the change yet.

If the confirmation never arrives, the work is not marked as done.

</CaseStudyStory>

<CaseStudyStory visual="ekarvo-trust" reverse>

### The business sets the limits

A company chooses how far the software may go, from only explaining a situation to carrying out approved steps. For each level it is clear who may act, where the permission ends and what evidence closes the request.

Pulse follows the same idea: whoever approves a decision cannot also be the one who confirms its result.

</CaseStudyStory>
`,
  contributionMdx: `
Ekarvo is the work of two developers. I built the foundation and most of the first version of Pulse:

- **The base:** sign-in, separate company workspaces, roles and the data model, on top of my own starter, [SaaS Forge](/case-studies/saas-forge).
- **The first working version of Pulse:** data imports that are checked before use, the operational calculations, and the path of a decision from proposal to result.
- **Screens for each role:** from leadership to the person doing the work, with planning for demand, staffing, leave and new launches.
- **The decision lab in the workspace**, where a team compares plans before choosing one.
- **The demo workspace and hosting:** made-up company data, demo sign-ins and the Docker setup.

The other developer led the current public website with its 3D scenes, the Drive examples shown here, and the later work on recovery planning and result reviews. I merged our work into the main version.
`,
  architectureMdx: `
1. **Workspaces:** every company has its own workspace. What someone sees depends on the workspace, the customer account and their role.
2. **Imports:** new records are checked first, and only a complete, valid file becomes part of the data.
3. **Calculations:** forecasts and comparisons run on the server, with tests, so the same data gives everyone the same answer.
4. **Decisions:** a decision is approved, carried out and then confirmed. Approving it never changes the recorded facts.
5. **Public site:** the website and its interactive examples are separate from customer workspaces and connect to no live systems.

The product is one TypeScript codebase: Next.js and tRPC for the application, PostgreSQL with Prisma for the data, and Three.js for the moving scenes on the website.
`,
  outcomeMdx: `
Ekarvo is online with a public website, interactive examples and a working Pulse workspace that can be tried with demo accounts. It is still in active development.

- **Pulse** plans demand and capacity, follows live queues, supports coaching and keeps approval separate from confirmation.
- **Drive** is a controlled preview. Its public examples show how approval and evidence work, without touching real systems.

The names and numbers in the pictures are made up. There are no customer results to report yet, so none are claimed here.

The main lesson was about the word "done". Showing a plan is the easy part. Deciding who may approve it, and what counts as proof afterwards, shaped the product far more.
`,
  technologies: [
    "Next.js",
    "TypeScript",
    "tRPC",
    "PostgreSQL",
    "Prisma",
    "Three.js",
    "Docker",
  ],
  metrics: [
    {
      value: "2",
      label: "connected products: Pulse and Drive",
      verified: true,
    },
    {
      value: "5",
      label: "roles to try in the demo workspace",
      verified: true,
    },
  ],
} satisfies CaseStudyContent);
