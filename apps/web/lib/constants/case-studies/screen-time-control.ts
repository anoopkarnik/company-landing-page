import { withCaseStudyVisuals } from "../../functions/case-study-visuals";
import type { CaseStudyContent } from "./types";

/** Reviewed against the digital-control code in life-forge on 23 December 2026. */
export const screenTimeControlCaseStudy = withCaseStudyVisuals({
  title: "Screen-time control: one set of rules on browser and phone",
  summary:
    "A tool that shows where the hours go and steps in when a limit is reached. It collects time from the browser, the desktop and Android, and applies the same rules in the browser and on the phone. Built for SaaS Forge, my own company, as part of Life OS.",
  challenge:
    "Most screen-time tools watch one device. Block a site on the laptop and the phone is right there. Reports have the opposite problem: they show yesterday's lost hours and change nothing about today. The product had to see all the time in one place, and act on it wherever the person is.",
  solutionMdx: `
<CaseStudyStory visual="screen-time-usage">

### See where the week went

A browser extension counts time per site. A desktop app counts time per program. An Android app adds the phone and the tablet. It all lands on one page, sorted by category and by device.

Time only counts while someone is really there. A locked screen or a sleeping laptop adds nothing.

</CaseStudyStory>

<CaseStudyStory visual="screen-time-break" reverse>

### Step in at the right moment

When a limit is reached, the page is replaced by a short message that says why, and when it opens again.

Entertainment can be stopped for a break after 30 minutes, while a work site stays open.

</CaseStudyStory>

<CaseStudyStory visual="screen-time-rules">

### Set a rule once

There are three kinds of rules: a daily limit, a break after a long session, and a fixed schedule such as working hours. Each can cover one site, one app or a whole category.

Pausing a rule pauses it everywhere. A break from a schedule can also be earned: take a short written test on something you saved to learn, and each mark buys a minute.

</CaseStudyStory>
`,
  contributionMdx: `
SaaS Forge is my own company, so I was both the client and the developer. I designed and built all of it:

- **Three collectors:** the browser extension for Chrome and Firefox, the desktop app and the Android app.
- **The blocking** in the browser and on Android. The phone keeps the last rules when the connection drops.
- **The server and the pages** where time is grouped and rules are set.

It runs inside [Life OS](/case-studies/life-os) and uses the sign-in, database and app base from [SaaS Forge](/case-studies/saas-forge).
`,
  architectureMdx: `
1. **Collect:** each device adds up time locally and sends it every few minutes, so a lost connection loses nothing.
2. **Combine:** the server sorts sites and apps into categories and works out what is left of each limit.
3. **Enforce:** the browser and the phone fetch the rules and apply them on the device itself.
4. **Share:** phone and tablet use one allowance. Each knows the other's minutes after the next sync.

Two limits are stated openly in the product. The desktop app measures but does not block. On some newer Linux systems the active window cannot be read, and then the app says so instead of showing zero.
`,
  outcomeMdx: `
It is live inside Life OS, and the public demo lets anyone look through it with made-up data.

**Where this fits in a business:** any product that has to work in the browser, on the desktop and on the phone with one set of rules. Time tracking for agencies, focus tools, parental controls and device rules for field teams all share this shape.

The main lesson was about trust. A tracker that guesses is worse than one that admits it does not know, so every unclear case is left out or shown as unknown.
`,
  technologies: [
    "TypeScript",
    "Next.js",
    "Browser extension",
    "Electron",
    "React Native",
    "Kotlin",
    "PostgreSQL",
  ],
  metrics: [
    {
      value: "3",
      label: "places time is collected: browser, desktop, Android",
      verified: true,
    },
    {
      value: "3",
      label: "kinds of rules: limits, breaks and schedules",
      verified: true,
    },
  ],
} satisfies CaseStudyContent);
