# Design audit: golden maple

What was measured, what was wrong, what was changed, and what is still open. Every number here came out of a command that was run on this branch. Where something was not checked, it says so.

- Branch: `design/golden-maple-v6`, from `e992cd4`, the version live on betterdesk.ai on 25 December 2026. This work is a local commit. It does not change the live site.
- Machine: Linux container, four shared processor cores, no graphics card, Chromium with Playwright 1.65.0. Firefox, Safari, Edge and physical phones were not available. Nothing below says how the site behaves there.
- Screenshots, traces and Lighthouse files are private and stay outside the repository.

## Where it started

| Home page | 390 x 844 | 1440 x 900 |
|---|---:|---:|
| Page height | 14,698 px | 14,137 px |
| The demo starts at | 4,433 px | 5,217 px |
| The first choice in the demo | 5,194 px | 6,042 px |

A phone visitor scrolled more than six screens before being asked anything. The page was black, the same tree appeared four times, and the story was told twice: once as a scroll scene and once in the demo. The site worked: 33 unit tests, 75 browser tests, Lighthouse accessibility 100.

## What it is now

| Home page | 390 x 844 | 1440 x 900 |
|---|---:|---:|
| Page height | 8,598 px | 8,898 px |
| The demo starts at | 1,951 px | 2,853 px |
| The first choice in the demo | 2,437 px | 3,452 px |

"Try the demo" in the first screen lands with the question and both answers in view at both sizes.

## Round 1: structure

| Found | Fixed |
|---|---|
| Three grey steps on one tile, two of them empty while the third was read | One pinned email. The picture and the order line change; the words stay |
| The LAV-01 tag sat 3 px outside the window at 320 | Placed from the picture's own width |
| `#demo` landed 76 px too low, with the previous section showing | The section's own scroll margin |
| Price rows ran out of their column at 320 | They wrap |
| A question mark alone at the start of a line | It stays with its word |
| A hairline of paper between the dark last section and the dark footer, at 15 of 22 combinations of width and zoom | One pixel of overlap. 0 of 22 |
| The third sample name ran past the edge of its switch from 320 to 370 px. The old test compared rows only and passed | Smaller type there, two lines below 336 px. The test now checks the edge |
| "24-inch box" crossed the edge of its card at 320 px, which is also 400% zoom on a 1280 px window | Smaller type and padding there |
| Shadows in the small pictures ended in a faint box | The shade now fades to nothing by itself, and the fade follows the crop |

## Round 2: interaction

| Found | Fixed |
|---|---|
| The chosen pot vanished in mid-air when somebody changed their mind | It turns round and goes home |
| "Approve" was muddy brown for half a second | Its colours change at once |
| Leaves drawn differently on the way back, because a drawing setting leaked from one frame into the next | Set for every frame. Same picture at the same place, both ways |
| The leaf drawing kept its old size after a resize, and was missing after Back | Measured again on both |
| A size, number or name entered before the scripts arrived was shown and then ignored | The page takes it over |
| With a script file missing, the three story steps lay on top of each other | They stand under each other until the script says otherwise |
| In "Is this a duplicate?" an arrow key chose "Stop" and closed the order | Arrows only move between the two. The space bar chooses |
| A returning pot could fly across the next order | It is stopped with the rest |

Also tried, and fine: 25 random jumps, a resize at .48, zoom at .62, blocked pictures, a hidden tab, the keyboard in mid-gust, reduced motion switched on and off, Back, writing with an East Asian input method, German, Arabic and Hindi browser settings, a cancelled touch, a scroll that starts on a card, 40 changes of sample in two seconds (no long task), and ten more round trips between pages (same number of listeners and nodes before and after).

## Round 3: a critic who did not know which was which

Eight pairs of pictures, the live version against this one, in random order and without names. The critic was a separate AI agent that had seen neither the brief nor the code. It chose the new version in all eight, narrowly in two (the calculator with a negative result, and the footer on a phone). It then went through the site and listed fourteen faults.

| Found | What happened |
|---|---|
| "And the purple stuff again" ran over the bottles between 1024 and 1300 px | The text column ends before the first bottle. A test measures it at six widths |
| Hard side edges on the purple picture above 1600 px | Its light fades to nothing at both sides |
| Packaging offered only "yes" | The note under the box says what to do if 12 is not right, and until someone confirms the sum reads "Total with 12 bundles". A second answer with an ending of its own would be a new feature, so it is a proposal under "Still open" |
| The glove looked like clay | Modelled twice more. The first try was still lumpy; the second is a thin film with even fingers and a few long folds |
| The road in the last picture had a torn edge and streaks | Modelled again. It fades into the soil |
| $750 was larger than the usual $1,500 | $1,500 is the large price, $750 the line under it |
| The page asks for the messiest order and the form asked for it last | It is the first field |
| A phone on its side showed no button on the first screen | Its own layout: words left, tree right. Tested at 568, 667, 844 and 932 px |
| Nothing said which words of the email the picture was about | They are underlined |
| The story and the demo asked the same question twice | The story now ends "BetterDesk stops and asks." The demo asks |
| Bright pictures smeared behind the menu bar | The bar is 95% solid |
| A leaf close to the reader was one flat colour | Side veins, and paler toward its tips |
| Text and card touched on "How it works" at 390 px | A rule meant for another pair of cards. Now 28 px |
| A Gmail address, and one phrase about who can see data | For the founder to decide |

Seen while looking again: the question stayed red after it was answered; "fee" stood alone on a line; the email address broke in two in the footer; Dana's email broke badly between 1024 and 1366 px; the plants stood at three different distances above their lines. All fixed.

**Second look.** The same critic came back after the repairs, with its list in hand. Its verdict: five fixed, seven partly, one not fixed, and the Gmail address still a decision for the founder. Its marks out of 10, before and after:

| | First | Second |
|---|---|---|
| Visual originality | 8 | 8 |
| Typography | 8 | 8 |
| Composition | 6.5 | 7.5 |
| Motion | 6.5 | 6.5 |
| Graphics | 6 | 7 |
| Writing | 8 | 8 |
| Brand consistency | 8.5 | 8.5 |
| Mobile | 7.5 | 8 |
| Attention to detail | 5.5 | 7 |
| Product clarity | 8 | 8 |
| Trust | 7 | 7.5 |

What it still saw, and what was done after it left. It has not marked these last repairs:

| Found | What happened |
|---|---|
| A large leaf crossed the lavender, the one plant with a name | No close leaf may cover it now. The air slows it in front of the plant. A test holds this |
| "Total" stood there before anyone had confirmed the 12 bundles | "Total with 12 bundles" until the box is ticked |
| The floor light stopped short beside the glove box | It closes in a curve. The top of the light, which ended in a straight line on phones, fades too |
| The glove was still knobbly | See above |
| A pale line, one pixel high, over the purple panel at 1920 px | The picture is trimmed by a pixel |
| The privacy note on the form sat above the wrong thing | It is part of the hint for the messiest order |
| On a phone on its side "it is." stood alone and the plant's name touched the edge | Both have room |
| The pictures in the story sat lower than the letter | Their box is as tall as the picture and no taller |
| "Start again" jumps to the nursery order | Kept. It is what the brief asks for. Listed under "Still open" |
| Leaves stop in the air when the scroll stops | Kept. The gust belongs to the scroll, both ways. This is why motion stayed at 6.5 for this critic |

## Round 4: last polish

| Found | Fixed |
|---|---|
| On a slow line the stand-in font set the first paragraph in four lines, then three when the real one arrived | Own stand-ins, sized on the site's sentences. Of 513 pieces of text checked, 9 still change their line count, down from 18 |
| With forced colours, buttons and choices had no edge | They get one |
| On paper: "Try the demo" was almost invisible, headings were left alone at the foot of a page, one line of footer took a sheet of its own, the lavender tag lay on the pot | All four |
| The browser log had one complaint, about a retired privacy header | Header removed. The log is empty on every page |
| Leaves on a slow computer | See below |
| The phone picture had grown to 93 KB and the home page's largest paint to 2.7 s, past the 2.5 s goal | Small sizes are saved a little harder, and the headline font lost letters no headline uses (41 to 26 KB). 2.2 s, and the page weighs less than the old one |
| "Talk to us" in the menu bar broke in two at 320 px | One line from 304 px up. Tested at 64 widths |
| The contact page broke one of the site's own security rules: the form library tries to build code from text | Its switch for that is set. A test watches five pages |
| Unused styles, one unused reveal, and Blender scenes of the version before | Removed |

An independent code review found no critical or high problems, two medium and five low. All are fixed. Seven browser tests were added for them. The last repairs (close leaves, picture weight, menu bar, form library) came after that review and have only the tests behind them.

Writing was read once more on every page against the list of tells in the Humanizer skill. Nothing needed rewriting. One thing is left on purpose: the refund promise stands three times on the pricing page (headline, terms, questions). Those are agreed terms.

## The leaves

Ten seconds of steady scrolling, down and back up over the opening and the story. A perfect run has 600 frames.

| Device, simulated | Frames | 95 of 100 frames within | Longest | Tasks over 50 ms |
|---|---:|---:|---:|---|
| 1440 x 900 | 600 | 16.7 ms | 16.8 ms | none |
| 1440 x 900, processor four times slower | 546 | 33.3 ms | 83 ms | 9, from 51 to 89 ms |
| 390 x 844 at 3x, four times slower | 589 | 16.8 ms | 33.5 ms | none |
| 390 x 844, two cores, six times slower | 549 | 33.3 ms | 67 ms | 2, 50 and 72 ms |

These change from run to run, by up to 26 frames and by a handful of long tasks. A profile of the slow wide run shows most of the time in the browser's own painting, which this machine does without a graphics chip. The leaf script and its two lists of positions are 7 KB compressed, fetched after the pictures.

The resting picture against the first drawn frame, at 200%, around the crown: 0.5% of dots differ clearly (by more than 40 of 255) on the wide picture and 0.1% on the phone's; 1.7% and 0.4% differ by more than 12. All of it is inside single leaves.

Forward and back at p = 0, .12, .28, .48, .65, .84 and 1: the same drawing at every point, on both compositions.

## Lighthouse, phone, three cold loads each

| Page | Performance | Accessibility | Largest paint, median | Layout shift | Blocking time, three runs | Weight |
|---|---|---|---:|---:|---|---:|
| Home, before | 96, 99, 99 | 100 | 1,958 ms | 0 | 195, 87, 59 ms | 550 KB |
| Home, now | 99, 98, 98 | 100 | 2,184 ms | 0 | 58, 97, 65 ms | 541 KB |
| Demo, before | 100, 100, 100 | 100 | 759 ms | 0 | 57, 61, 86 ms | 390 KB |
| Demo, now | 100, 100, 100 | 100 | 757 ms | 0 | 76, 65, 68 ms | 372 KB |
| Pricing, before | 99, 100, 100 | 100 | 761 ms | 0 | 138, 56, 68 ms | 338 KB |
| Pricing, now | 100, 99, 99 | 100 | 756 ms | 0 | 82, 129, 125 ms | 323 KB |
| How it works, before | 100, 100, 100 | 100 | 758 ms | 0 | 69, 54, 60 ms | 366 KB |
| How it works, now | 100, 99, 100 | 100 | 757 ms | 0 | 55, 104, 81 ms | 363 KB |
| Nurseries, before | 98, 99, 99 | 100 | 2,107 ms | 0 | 69, 74, 68 ms | 432 KB |
| Nurseries, now | 98, 98, 98 | 100 | 2,335 ms | 0 | 67, 89, 77 ms | 462 KB |

Two pages paint their largest picture about 0.2 s later than before. That is the price of the larger pictures, and it stays under the goal of 2.5 s.

Best practice is 100 on all five. The search score of a local build is 61, on purpose: every build except the live one tells search engines to stay away. Built once with the live settings and never published, eight pages scored 100 for search.

Laboratory numbers from one machine. There is no field data, so no claim about real visitors' response times.

## Commands and results

| Command | Result |
|---|---|
| `npm run typecheck`, `npm run lint` | Clean |
| `npm test` | 49 of 49 |
| `npm run build` | Passes |
| `npm run test:e2e` | 96 of 96, run in two halves, one browser at a time |
| `npm run test:db` | Passes, against a throwaway local database |
| `npm run release-check` | **Not ready to launch, 17 items.** None comes from the design. They are founder details and service keys that live in the hosting settings and not in this repository, the booking link, and the legal review of the privacy page and terms |

The browser tests run axe on every page and on the demo before, during and after an answer: no violations. Also run by hand: 264 combinations of page and window from 320 to 1920 px, 200% text, print, forced colours, no scripts, one script file missing, blocked pictures.

## Grades

Out of 10, by the person who built it, which is a poor judge. Where the critic gave a mark, the mark here is never more than half a point above it, and only where something was repaired after it looked. File names are from the private evidence folder.

| | Mark | Critic | What holds it back | Evidence |
|---|---:|---:|---|---|
| Visual originality | 8 | 8 | A serif on cream paper is a look other sites share. The tree and the email are what is ours | `after/first-1440`, blind pairs |
| Typography | 8 | 8 | Ragged line ends in narrow columns; some lines on the legal pages run to 80 characters | `after/first-390` |
| Composition | 8 | 7.5 | The right half of the demo is half empty until something is chosen | `after/demo-open-1440` |
| Motion | 7 | 6.5 | Leaves stop in mid-air when the scroll stops | `hand/gust-wide`, `gust-phone` |
| Interaction responsiveness | 9 | – | 54 of 600 frames missed on a slow computer. Never tried on a real phone | scroll trace |
| Small interactions | 8.5 | – | Touch was only simulated | state captures, 96 tests |
| Graphics | 7.5 | 7 | Seen close, boxwood and lavender still look computer-made, and a near leaf is made of flat pieces | `final/hero`, `hand/gust-wide` |
| Writing | 8 | 8 | Several agreed sentences are stiffer than the rest | page texts |
| Brand consistency | 8.5 | 8.5 | The goods are computer-made and the founder's portrait is a photograph, and the two look it | full-page captures |
| Mobile | 8 | 8 | The order and its total do not fit one screen at 320 px | `after/*-390` |
| Accessibility | 9 | – | No screen reader and no person who uses one has tried it | axe, keyboard, 200% text |
| Performance | 9 | – | Largest paint on two pages is 0.2 s slower than before | Lighthouse files |
| Attention to detail | 7.5 | 7 | The critic still found faults on its second look, and three more turned up after that. There will be others | second look |
| Product clarity | 8 | 8 | It does not say who enters the approved order into the customer's system | page texts |
| Trust | 7.5 | 7.5 | Gmail address, legal pages still drafts, no customer to name yet | contact and legal pages |

None reaches 9.5.

## Still open

Changes that would be a new feature or go against the brief, so they were not made:

- Demo: "Start again" always returns to the nursery order. It could stay on the current one.
- Demo: packaging could offer "No, ask the customer" with an ending of its own.
- The leaves stop with the scroll. A visitor who stops halfway sees them hang in the air.

Before any launch:

- Privacy and Terms are drafts and say so. A qualified person has to review them.
- The items `npm run release-check` lists.
- Wording that is a promise or an agreed term was left as it is. Suggestions for it went to the founder.

Not checked: Firefox, Safari, Edge, a physical phone, a screen reader, a visitor who has never seen the site.
