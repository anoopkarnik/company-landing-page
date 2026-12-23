import { withCaseStudyVisuals } from "../../functions/case-study-visuals";
import type { CaseStudyContent } from "./types";

/** Reviewed against the health-fitness code in life-forge on 23 December 2026. */
export const fitnessTrainingCaseStudy = withCaseStudyVisuals({
  title: "Fitness training that works like a game",
  summary:
    "A training app that tests strength, flexibility and endurance, gives each a level from 1 to 10, and plans the next workout around the weakest one. Built for SaaS Forge, my own company, as part of Life OS.",
  challenge:
    "Most fitness apps count what was done: steps, sets, minutes. They rarely say whether it is working, or what to do next. Beginners stop because they see no progress. Others keep training what they are already good at. The app had to show honest progress and choose the next useful step.",
  solutionMdx: `
<CaseStudyStory visual="fitness-tests">

### Measure first

Simple tests cover 20 areas: nine for flexibility, six for strength and five for endurance. The chart shows the current level against the goal, so the weak side is easy to spot.

</CaseStudyStory>

<CaseStudyStory visual="fitness-tiers" reverse>

### Give every area a level

A plank time or a squat weight becomes a level from 1 to 10, with what is healthy for the person's age next to it.

The next level always has a number: three more reps, or two more degrees. That is what makes it feel like a game.

</CaseStudyStory>

### Plan around the weakest area

Choose strength or flexibility and a time between 5 and 90 minutes. The app builds a session that starts where the gap is largest and leaves out equipment that is not there.

The plan can come from an AI model or from a planner that needs none. A timer and a voice lead through it, and exercises can be swapped.

### Learn from each session

Afterwards the person rates each exercise from very easy to hard. The next plan uses that, and logged sets can raise a strength level.
`,
  contributionMdx: `
SaaS Forge is my own company, so I was both the client and the developer. I designed and built all of it:

- **The tests and levels** for strength, flexibility and endurance.
- **The exercise library**, with more than 700 movements, filters and picture guides.
- **The workout planner and player**, on the web and on the phone.
- **The training log**, which feeds progress back into the levels.

Some exercise videos come from free libraries. They are credited in the app.
`,
  architectureMdx: `
1. **Test:** a measurement is compared with a table of thresholds and turned into a level.
2. **Choose:** the code first removes unsuitable exercises, such as maximum lifts and fast, high-skill moves.
3. **Plan:** the AI model may only pick from what is left. Its answer is checked before anyone sees it.
4. **Train:** the session runs on the device and can be paused and continued.
5. **Adjust:** ratings and logged sets shape the next plan.

Measurements and profile details are not sent to the AI model. It sees the exercises, how large each gap is and how hard they felt last time.
`,
  outcomeMdx: `
It is live inside [Life OS](/case-studies/life-os), and the public demo shows the tests, levels and exercises with a made-up person. It is a training aid, not medical advice.

**Where this fits in a business:** gyms and trainers who want clients to see progress, physiotherapy practices that hand out home exercises, and learning products where people improve level by level.

The main lesson was to let the AI choose but not decide what is safe. The list it picks from matters more than the model.
`,
  technologies: [
    "TypeScript",
    "Next.js",
    "React Native",
    "PostgreSQL",
    "Large language models",
    "Background jobs",
  ],
  metrics: [
    {
      value: "20",
      label: "areas tested, each with a level from 1 to 10",
      verified: true,
    },
    { value: "700+", label: "exercises in the library", verified: true },
  ],
} satisfies CaseStudyContent);
