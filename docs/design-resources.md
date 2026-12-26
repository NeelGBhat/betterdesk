# Design resources

What was studied for the site, what was used, and what was turned down. First checked on 25 December 2026, last looked at on 26 December 2026. The newest decisions are in the third table.

**How it was checked.** "Source" means the repository or npm package was opened and the named file read. "Search" means only a search engine's summary was read. None of the product websites themselves could be opened: the network this work ran in blocks them. So nothing here is a claim about how those sites look or move today.

**Result.** The site gained no runtime dependency. Every idea below that says "used" was rewritten as our own CSS or a few lines of our own script.

Sizes are minified, gzip, without React.

## The twenty resources

| # | Resource | Version read | License | Browser cost | Decision and evidence |
|---|---|---|---|---|---|
| 01 | [affectUI](https://www.affectui.com/) ([source](https://github.com/flohoeller/affectui)) | `d694347c069e` | MIT for the free items, paid Pro not opened | not measured | **Idea used.** `components/email-draft.tsx` keeps the email and its record on one tray. Ours: Dana's words and the order row stay on one sheet. No chatbot. Source |
| 02 | [HorizonX](https://horizonx.so/) ([source](https://github.com/Mdx2025/horizonx-ui)) | `5cce4d30514c` | MIT repository, paid terms not seen | none | **Turned down.** The public code has buttons and cards, no light or texture. Source |
| 03 | [Libraries.dev](https://libraries.dev/) ([source](https://github.com/jakubantalik/libraries.dev)) | `3ea7a872c6d1` | MIT, models separate | 130.3 kB with `three` | **Idea used:** an eased edge instead of a straight fade, baked into our pictures. Shader loader turned down. Source |
| 04 | [Bencho](https://bencho.dev/) ([source](https://github.com/cabralorenzo/bencho)) | `53e336cf1923` | MIT repository, Pro not opened | needs Motion | **Idea used:** one state drives box, tick and line, and a second press turns it round. Source |
| 05 | [BoardUI](https://www.boardui.com/) ([source](https://github.com/BoardUI/boardui)) | `8190cb431830` | MIT | not measured | **Idea used:** 44 px rows, amounts right-aligned in even figures, hairlines only between rows. Source |
| 06 | [beUI](https://beui.dev/) ([source](https://github.com/starc007/ui-components)) | `11c8d54be59d` | MIT, separate paid Pro | needs Motion | **Idea used:** undoing is faster than doing. Ripple and bounce turned down. Source |
| 07 | [Transitions.dev](https://transitions.dev/) ([source](https://github.com/jakubantalik/transitions.dev)) | `fbd2aee22cc5` | Custom: free to use and ship, not to resell as a library | 0 | **Values used** from the free recipes 05, 18, 21, 25 and 48; our own CSS. Pro not opened. Source |
| 08 | [Arc UI](https://uiarc.dev/) ([source](https://github.com/kuratlielia/uiarc)) | `834b35bc9480` | MIT, paid Pro not opened | Radix and Motion | **Idea used:** close faster than open; the trigger does not scale, so the menu's anchor stays put. Source |
| 09 | [Kobra](https://kobra.systems/) | none found | unknown | unknown | **Turned down.** No public source, author or license found. Search |
| 10 | [Evil Charts](https://evilcharts.com/) ([source](https://github.com/legions-developer/evilcharts)) | `4c2dd7c9bae7` | MIT | not measured | **Idea used:** label left, value right, period in the label. No chart. Source |
| 11 | [Impeccable](https://impeccable.style/) ([source](https://github.com/pbakaus/impeccable)) | `baf94cc174f0`, 4.13.21 | Apache-2.0 | 0, review text | **Used** for critique, audit, type, colour and polish. Its detector downloads a program, so it was **not** run; the same checks were done in Playwright. Source |
| 12 | [Emil Kowalski's skills](https://github.com/emilkowalski/skills) | `82d613b20ae1` | MIT | 0, review text | **Used** for every timing and interruption rule: `emil-design-eng`, `apple-design`, `review-animations`. Source |
| 13 | [Humanizer](https://github.com/blader/humanizer) | `772ddef05eac`, 5.0.2 | MIT | 0, review text | **Used** on every line of the site. Source |
| 14 | [Motion](https://motion.dev/) | npm 15.0.3 | MIT | +44.9 kB in our own build | **Turned down after a test.** See "Native or Motion" |
| 15 | [GSAP](https://gsap.com/) and ScrollTrigger | 3.15.1 | "Standard no charge", not open source | 44.1 kB | **Turned down.** The page needs one number from the scroll position; `position: sticky` does the pinning. Source |
| 16 | [React Bits](https://reactbits.dev/) ([source](https://github.com/DavidHDev/react-bits)) | `b63089a93961` | MIT with Commons Clause | 47.7 kB for SplitText | **Turned down.** Splits by letter and starts invisible. Source |
| 17 | [Paper Shaders](https://shaders.paper.design/) ([source](https://github.com/paper-design/shaders)) | 0.0.84 | Apache-2.0 | 8.2 to 31.7 kB | **Turned down at runtime.** Light and grain are baked into still pictures. Source |
| 18 | [Base UI](https://base-ui.com/) | 1.10.0 | MIT | Menu 56.3 kB, Collapsible 6.7 kB | **Idea used:** transitions, not keyframes, so an open menu can turn round. Native `details` and buttons already cover the site. Source |
| 19 | [NumberFlow](https://number-flow.barvian.me/) ([source](https://github.com/barvian/number-flow)) | 0.6.2 | MIT | 5.7 kB | **Turned down.** Each digit rolls through the ones between, so a wrong price shows for a moment. Amounts change at once. Source |
| 20 | [Sonner](https://sonner.emilkowal.ski/) ([source](https://github.com/emilkowalski/sonner)) | 2.0.8 | MIT | 9.3 kB | **Turned down.** An order question must not vanish after four seconds. Messages stay beside their cause. Source |

## The same twenty, for the second email

Looked at again on 26 December 2026, when the changed order and the four examples were built. Each repository's newest commit, its license file and the npm versions were read directly. Nothing had moved except beUI (`0820a358bf81`) and Impeccable (`db524262c0fb`); those two were not read again, so the versions in the table above are the ones that were used. The product websites were still blocked.

**Result.** Still no new runtime dependency. The examples needed native radio buttons, one form field, `details` and the address of the page.

| # | Resource | Now | Why |
|---|---|---|---|
| 01 | affectUI | Reused | The email and its record on one sheet, now with two emails |
| 02 | HorizonX | Rejected | Nothing in it for a paper sheet |
| 03 | Libraries.dev | Reused | The eased edge, for the pool of light around the ten boxes |
| 04 | Bencho | Reused | One state drives the choice, the counts and the total |
| 05 | BoardUI | Reused | Right-aligned amounts and hairlines, in all four examples |
| 06 | beUI | Consulted | Tabs were considered for the examples. Plain links won, because Back and a page without scripts then work by themselves |
| 07 | Transitions.dev | Reused | The timings already on the site. No new recipe |
| 08 | Arc UI | Consulted | No new menu was needed |
| 09 | Kobra | Inaccessible | No public source or license found |
| 10 | Evil Charts | Rejected | Two figures do not need a chart |
| 11 | Impeccable | Reused | Critique by hand, with the text read before. Its program was not run |
| 12 | Emil Kowalski's skills | Reused | Decided what should *not* move: nothing on `/workflows` travels |
| 13 | Humanizer | Reused | Every new line |
| 14 | Motion | Rejected | No shared movement between the examples |
| 15 | GSAP | Rejected | The two boxes are one short native animation |
| 16 | React Bits | Rejected | License adds a no-resale condition, and it hides text first |
| 17 | Paper Shaders | Rejected | The light is in the picture |
| 18 | Base UI | Consulted | Native radios and `details` cover it |
| 19 | NumberFlow | Rejected | $74.00 must not roll through wrong totals on its way to $92.50 |
| 20 | Sonner | Rejected | A held bill needs a reason that stays on the page |

## The same twenty, for four jobs and 24 pages

Looked at a third time on 26 December 2026. The newest commit of each repository and the newest npm version were read again. Nothing had moved since the second look. The product websites were blocked again. "Used" means an idea or a rule, written as our own code. **The site still has no library for movement, menus, charts or numbers.**

| # | Resource | Now | Where, or why not |
|---|---|---|---|
| 01 | affectUI | Used | An email and what it turned into share one sheet, now also for 310 boxes and 500 ft of cable |
| 02 | HorizonX | Declined | Nothing in the public code for a desk or a sheet |
| 03 | Libraries.dev | Used | The eased edge, in the light on the last screen. Its shader loader is not |
| 04 | Bencho | Used | One state drives the four checkboxes, the address and the sheet beside them |
| 05 | BoardUI | Used | Amounts on the right edge, hairlines only between rows, in the estimate and the price sheet |
| 06 | beUI | Reference only | Its tabs. The inbox is a list of buttons, and all four papers show without scripts |
| 07 | Transitions.dev | Used | The menu's timing, already on the site |
| 08 | Arc UI | Used | Close faster than open, and the name does not scale. The menus themselves are native `details` |
| 09 | Kobra | Inaccessible | No public source or license found |
| 10 | Evil Charts | Declined | The estimate is four rows and a total. A chart would make a guess look like a measurement |
| 11 | Impeccable | Used | Critique, copy and polish by hand. Its program downloads a binary and was not run |
| 12 | Emil Kowalski's skills | Used | Nothing moves in a sheet, a price or a form. The two boxes in the opening follow the scroll and can be turned round at any point |
| 13 | Humanizer | Used | Every line on every page, twice |
| 14 | Motion | Declined | No movement shared between pages or lists |
| 15 | GSAP | Declined | The one scroll movement in the opening is a line of CSS |
| 16 | React Bits | Declined | License with a no-resale condition, and it hides text first |
| 17 | Paper Shaders | Declined | The light is in the pictures |
| 18 | Base UI | Reference only | Its menu was compared with native `details`, which open without scripts and are found by the browser's own search |
| 19 | NumberFlow | Declined | An estimate must not roll through wrong totals |
| 20 | Sonner | Declined | An answer stays beside its question |

### REA

[morluto/rea](https://github.com/morluto/rea) 7.1.0, MIT, was used for one thing: pictures of the old and the new version of our own site, taken in an empty browser profile and compared. It was installed outside this repository without install scripts, and its decompiling, native and network features were not touched. It is not a dependency.

## Native or Motion

Three moves were built twice in a separate test project, outside this repository: the container travelling into its row, the matched lines unfolding, and the approval check. React 19.3.1, Vite 8.4.6, Motion 15.0.3 in its smallest form that supports shared elements, Chromium 159, medians of seven runs with the processor slowed four times.

| | Native | Motion |
|---|---|---|
| Script sent, gzip | 68.6 kB | 113.5 kB |
| Script time: container, unfold, check | 45, 10, 16 ms | 135, 78, 59 ms |
| Frames missed | 2, 0, 0 | 4, 3, 2 |
| Second choice while the first container is in the air | it vanished | it turned round |
| Unfolding without JavaScript | works | stays shut |
| Keyboard and reduced motion | both off at once, one shared rule | needs a setting, and the check still draws |

Native stays. The test did find one real fault in our version, the container that vanished in mid-air. It now turns round and goes home, for about 130 bytes. The numbers compare the two; they are not what a phone will measure, because the machine was busy at the time.

## Review skills and agents

These guide the work on the code. They are not part of the website and do not deploy.

| Source | Commit | License | Where | Used for |
|---|---|---|---|---|
| [affaan-m/ECC](https://github.com/affaan-m/ECC) | `88e768f5966094ce7ee163d205ce61c0a566ae31` | MIT | `.claude/agents` (planner, architect, code-reviewer, e2e-runner), `.claude/skills` (frontend-patterns, tdd-workflow, e2e-testing, verification-loop) | Plan, architecture review, test order, final code review. No hooks, installers, rules or MCP settings were copied |
| [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | `baf94cc174f06237455ae511b7c0fff5ee38390f` | Apache-2.0 | read from a clone, not committed | Critique and polish |
| [emilkowalski/skills](https://github.com/emilkowalski/skills) | `82d613b20ae1ef6e8c1951232d8f8edabf784f95` | MIT | `.claude/skills` | Motion and controls |
| [blader/humanizer](https://github.com/blader/humanizer) | `772ddef05eaca885ea74a24eb3ff56c96a200a3b` | MIT | read from a clone, not committed | Wording |
| [LemonFace0309/charles-skills](https://github.com/LemonFace0309/charles-skills) | `ce3216da0df4700347f4a3541e8bde27ad2c4e5b` | MIT | kept locally, not committed | Colour, art and finish |
| [morluto/rea](https://github.com/morluto/rea) | npm 7.1.0 | MIT | kept outside this repository | Pictures of our own site, before and after |
| [addyosmani/web-quality-skills](https://github.com/addyosmani/web-quality-skills) | `afa8da942115f2961fdbfa80807ea0b232ff6c00` | MIT | kept locally, not committed | Loading speed |

All six commits were fetched by their full hash and were still the newest on that day. The ECC agents were run as written briefs given to separate reviewers, because agent files added during a session are only found after a restart.

## Fonts

| Family | Version | License | Use |
|---|---|---|---|
| Newsreader | cut to weight 560 at display size, Latin | SIL Open Font License 1.1, in `app/fonts` | Headlines and the customer's own words |
| Instrument Sans | variable 400 to 700, Latin | SIL Open Font License 1.1, in `app/fonts` | Everything a person has to read closely or check |

## Other companies' pages

27 pages were compared from published breakdowns and search summaries. None could be opened here, so this is a list of ideas, not of observations. Nothing was copied: no picture, text, logo or layout.

| Page | Idea reported | What we did | What we left |
|---|---|---|---|
| [Basecamp](https://basecamp.com/) | The loudest mark goes on the customer's sentence | The one drawn stroke is under Dana's words | The dense wall of links |
| [Resend](https://resend.com/) | One serif headline, plain type for the rest | Newsreader for headlines, Instrument Sans for work | The black canvas |
| [Stripe](https://stripe.com/) | Art stays clear of the text | Leaves have zones they may not enter | The moving ribbon |
| [Vercel](https://vercel.com/) | One silhouette carries the page | The maple still reads at thumbnail size | Mesh gradients |
| [Apple](https://www.apple.com/) | One shadow, only under real objects | Shadows belong to goods and paper; buttons are flat | Full-screen tiles for everything |
| [Raycast](https://www.raycast.com/) | The opening's motif returns once, quieter | The same tree ends the page in two inks | Keyboard decoration |
| [Linear](https://linear.app/), [Attio](https://attio.com/) | The product is on screen before any scrolling | "lavender 1 gal" is LAV-01, in the first screen | Dense dark interface |
| [DOSS](https://www.doss.com/) | Real goods tell the buyer it is for them | Seven goods a wholesaler sells | Software category words |
| [Salesorder](https://salesorder.com/) | The trade is named in the headline area | "A new service for small wholesalers." | A named AI worker |
| [Cin7](https://www.cin7.com/), [Fishbowl](https://www.fishbowlinventory.com/) | The interactive demo is easy to find | Demo is in the bar and is the first button | "Demo" meaning a sales call |
| [Ramp](https://ramp.com/) | Time is tied to money | The calculator sits beside the fee | Invented savings |
| [Tally](https://tally.so/) | Art runs off the edge | The tree is bigger than its frame | Small buttons |
| [Airbnb](https://www.airbnb.com/) | Choice, total and action stay together | On a phone the question, both sizes, total and Approve share one screen | Rounded everything |
| [Things](https://culturedcode.com/things/) | The tick is the reward | The last movement is the approval check | Conclusions about its layout: the evidence was weak |

Also compared: Framer, Mercury, Superhuman, Arc, PostHog, Sentry, Notion, Family, Ordoro and Katana. Nothing useful was found about the home page of Xero. Reports say Arc's page is now a farewell letter and that Family has closed, so neither was used as a model.

## For the plain-language rewrite and the packing bench

Looked at on 26 December 2026. The question was how good companies explain what they do, and how a sentence gives itself away as written by a machine.

| Source | How it was read | What came of it |
|---|---|---|
| [Humanizer](https://github.com/blader/humanizer), version 5, and [Impeccable](https://github.com/pbakaus/impeccable)'s notes on clear copy | In full | The start of a list of 120 signs of machine-written copy. Every page was marked up against it, three times |
| Wikipedia's "Signs of AI writing", Google's technical writing course, Nielsen Norman Group, GOV.UK's content guide | Search extracts only | The rest of that list |
| Proton, Dynition, Conexiom, BILL, Ramp, Mercury, Chaser, Cin7, Katana, QuickBooks, Shopify, Front, Linear, Intercom, Brex | Search extracts of their own pages only. No page could be opened here, so nothing is said about their layout | Explain the job in the order it happens. Show units with one line of arithmetic. Name the papers that come in and the person who approves. Say what it won't do |
| Orderlion, Stripe, Gusto, Rippling, Attio | Nothing useful came back | Nothing |

No wording or asset was copied. None of these companies is named on the site.

## References behind particular decisions

- [Scrolljacking](https://www.nngroup.com/articles/scrolljacking-101/) and [progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/), Nielsen Norman Group: scrolling keeps its own speed, and details unfold only when asked for.
- [Disclosure pattern](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/), [contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and [reduced motion](https://www.w3.org/WAI/WCAG22/Techniques/css/C39), W3C.
- [Animations guide](https://web.dev/articles/animations-guide) and [largest contentful paint](https://web.dev/articles/optimize-lcp), web.dev: the opening picture is in the HTML; the canvas comes after it.
- Falling leaves: one full turn for every 6.5 to 10.5 leaf widths travelled, worked out from published [tumbling plate](https://dragonfly.tam.cornell.edu/publications/S002211200500594Xa.pdf) measurements. No measured fall speed for a Japanese maple leaf was found.

## Not verified

Firefox, Safari, Edge, a real phone and a screen reader were not available. Any sentence here about another product's look or price rests on someone else's report.
