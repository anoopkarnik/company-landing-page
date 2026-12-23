# Landing page redesign: "Messy work in. Working software out."

**Goal:** rebuild the landing page around one scroll-driven 3D story, cut ten sections to seven, show prices and timelines openly, and fix what is silently broken (click tracking, invisible backgrounds, hidden booking link, heavy images).

**Approved by the owner:** option A, straight on `main`, in small commits that can be reverted one by one. Pricing is ours to choose. No invented client quotes.

**To undo everything**, in this order, because the restore command is part of the code being reverted:

1. If the new content was published: `pnpm --filter web refresh:landing-content --restore <file>`, with the backup file that `--apply` printed.
2. `git revert --no-edit 6f18dd4..HEAD`. Tested in a copy of the repo: no conflicts, and the result equals the old site.
3. The theme needs no change: violet is the default before and after. Only if the server sets `NEXT_PUBLIC_THEME` itself, check that it says `violet`.

To undo only the latest changes, revert newest first. The scene, page, theme and image commits have later work on top, so they conflict when reverted alone.

## Design

One idea carries the page: magenta means *unsorted*, cyan means *done* (the two ends of the logo gradient). Everything else stays quiet.

The colors below belong to the `bayesian` theme. The owner went back to `violet` on 2026-12-23, so that is the default. `bayesian` still works: set `NEXT_PUBLIC_THEME` to it.

| Token | Dark | Light | Use |
| --- | --- | --- | --- |
| ink / page | `#110E2B` | `#EEF0FB` | page behind the 3D scene |
| surface | `#1A1640` | `#FFFFFF` | sheets that slide over the scene |
| cyan | `#22BEF8` | `#0B5FA5` | primary actions, finished work |
| magenta | `#EA22E9` | `#B5129F` | unsorted work, needs attention |

- Headlines: Funnel Display. Body: Geist. Cyberdyne only for the wordmark.
- Left aligned. No eyebrow labels, no fade-up on scroll, no identical card grids, no arrows glued to buttons.
- One name per action everywhere: "Book a call" and "Send a project brief".

### Page order

1. **Hero:** headline, one sentence, two buttons, one line of credentials. The scene shows a real project's pipeline; three buttons switch project.
2. **Proof:** three numbers a stranger understands.
3. **Work:** three client projects told as "In" and "Out" beside one pinned scene that re-forms (sheet, bars, voice). Below it, other builds with real screenshots. Client quotes appear here once real ones are published in the CMS.
4. **Services:** every package with its price and timeline visible; details open in place.
5. **How I work:** four steps beside a dot plot that narrows. Each tile is one way the project could go.
6. **About:** photo, three lines, link to `/about`.
7. **Questions and booking:** answers, then the calendar, then the brief form. The anchor stays `#start-project`.

The full project list moves to `/case-studies`, and the long founder story to `/about`.

### Scene

- Raw WebGL2, no 3D library: two shaders and a few hundred instanced tiles. three.js would add roughly 150 KB compressed for features the scene does not use.
- One fixed canvas behind the page. DOM elements mark where each formation sits, so layout stays in CSS.
- `formations.ts` and `timeline.ts` are pure and tested. `engine.ts` only draws.
- Loads after first paint, pauses off screen, lowers resolution when frames are slow, and leaves an SVG still for reduced motion, data saver, or no WebGL.

## Tasks

Each task ends with passing tests, a type check and one commit.

- [x] **1. Tracking.** Read the measurement ID from either variable name, send events to `gtag`, load Vercel Analytics only on Vercel. *Tests:* events reach `gtag`; nothing throws when it is absent.
- [x] **2. Admin lists.** Deliverables split on new lines only, because commas were cutting sentences into broken bullets. *Test:* "Sheets, a database, or an inbox" stays one item.
- [x] **3. Theme.** `bayesian` theme, Funnel Display, reduced-motion defaults, deploy defaults. *Test:* text and button contrast is at least 4.5:1 in both modes.
- [x] **4. Images.** `CmsImage` uses the optimizer for known hosts and a plain `<img>` for any other. *Test:* host matching.
- [x] **5. Scene logic.** Formations and timeline. *Tests:* deterministic; finite and in bounds; one cell per resting tile; the dot plot keeps its area while narrowing; blends hold at each stage and never jump.
- [x] **6. Scene rendering.** Engine, still image, React wrapper.
- [x] **7. Page.** The seven sections above.
- [x] **8. Other pages.** `/about`, projects on `/case-studies`, navigation, footer, sitemap.
- [x] **9. Content.** `scripts/refresh-landing-content.ts`: preview by default, `--apply` with a backup, `--restore <file>`.
- [x] **10. Verify.** Tests, types, lint, production build, and browser checks: desktop, 390px, light, dark, reduced motion, no JavaScript, keyboard.

## Pricing

Rule: **$1,000 for each week at the short end of the timeline** ($200 a day). One number to change later.

| Service | Package | Shortest | Old | New |
| --- | --- | --- | --- | --- |
| Automation | Single workflow | 1 week | $500 | $1,000 |
| | Document processing | 2 weeks | $1,200 | $2,000 |
| | Platform | 6 weeks | $2,500 | $6,000 |
| Data & AI | Integration | 3 weeks | $800 | $3,000 |
| | Quality and validation | 5 weeks | $2,000 | $5,000 |
| | Unified platform | 8 weeks | $4,000 | $8,000 |
| Product | MVP | 3 weeks | $1,000 | $3,000 |
| | Production MVP | set between its neighbours | $2,500 | $6,000 |
| | Scaling | 10 weeks | $5,000 | $10,000 |
| Web | Landing page | 2 days | $100 | $400 |
| | With CMS | 5 days | $250 | $1,000 |
| | Full marketing site | 2 weeks | $499 | $2,000 |

## Honesty rules

- PayPal, Uber and Daimler were clients of LatentView Analytics, where the founder worked. Say so; no logos.
- The 80% figure comes from full-time work at Mpowered Health. Say so.
- Voice ordering is a proof of concept. Say so.
- Never set the verified or consent flags on testimonials; the ten old rows stay hidden.

## Review focus

1. A CMS with no case studies, prices or appointment link: sections drop out and nothing crashes.
2. Resize or rotate mid-scroll: tiles stay attached to their stage.
3. Switching theme while the scene runs: colors follow.
4. WebGL context lost, or no WebGL: the still image shows, never a blank hole.
5. Old links to `#start-project`, `#case-studies`, `#services`, `#process`, `#about` and `/?service=<slug>` still land in the right place.
