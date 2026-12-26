# Design audit

What was measured, what was wrong, what was changed, and what is still open. Every number came out of a command that was run on the branch named. Where something was not checked, it says so. The newest work comes first.

# The packing bench, in plain words, 26 December 2026

The site said true things in clever sentences, and its opening made a visitor work out what was for sale. Every customer-facing sentence was rewritten, and the home page now opens on a packing bench where one emailed order is read, checked and approved as you scroll.

- Branch: `design/one-order-film`, from `95a770f`, the version live on betterdesk.ai at the start.
- Machine: Linux container, four shared processor cores, no graphics card, Chromium with Playwright 1.65.0. Firefox, Safari, Edge, a physical phone and a screen reader were not available. Phone results come from a simulated phone.
- Reviews, screenshots, research and measurement files are private and stay outside the repository.

## Before and after

| Home page | 390 x 844, before | after | 1440 x 900, before | after |
|---|---:|---:|---:|---:|
| Page height | 8,517 px | 19,467 px | 6,374 px | 17,991 px |
| Words | 684 | 1,626 | 686 | 1,629 |
| The demo starts at | 856 px | 2,532 px | 852 px | 2,700 px |
| The price | not on the page | 16,299 px | not on the page | 14,793 px |

The page is more than twice as long, on purpose. It used to leave out how setup goes, what a normal day looks like, how mistakes get caught and what it costs. The first button goes straight to the demo and Pricing is always in the menu, so nobody has to scroll for either. Whether people read that far is not known. It is the first thing to watch once visits are counted.

| | Before | After |
|---|---|---|
| The first words | Less time retyping orders | Spend less time entering orders and checking supplier bills |
| What BetterDesk is | On another page | In the first sentence under the headline |
| The opening | Eight boxes, and two more that arrive | One email leaves its clipboard, its items are found, one is questioned, somebody approves it, and only then are the goods there |
| The demo on the home page | Changed quantity first | The same order as in the opening, with one number to check. The harder ones are one link away |
| The price | A link | On the page, with setup and what the first two clients pay |
| The estimate | The full calculator, in three places | Two sliders on the home and pricing pages. The full one is on `/savings` |

## What was wrong, and what became of it

Eight separate AI agents that had not written the pages read them, one each as: a conversion copywriter, an operations manager, an owner on a phone, a designer, somebody who only looks at movement, an accessibility reviewer, a bookkeeper and a line editor. None of them is a customer, and this is not user research. These are the faults that mattered most.

| Found | Fixed |
|---|---|
| The page never said what BetterDesk is, or that one person runs it | Both are said, on the home page and on `/about` |
| "31.5 hours" looked like a result | It starts with "If you type 15 emailed orders a day", and says nobody has measured it with a customer yet |
| A bookkeeper could read the refund three ways | One wording everywhere: if the Orders trial misses its target, you get back everything you paid for setup |
| Setup work was listed as something you get every month | Two lists: what setup covers and what $400 a month covers |
| The scene turned black on the first scroll, or left empty wall when the film was late | The still picture stays until the film's own frames are there. Lost, late, broken or unwanted film leaves the picture and all the words |
| The goods landed before anybody approved | They land after "Approved", never before. A test holds it |
| The four jobs were told three times in a row, in one layout after another | Once as four sheets, once as four papers that hand work to each other. The rest has layouts of its own |
| Waiting steps were too pale to read | Full contrast at every moment |
| The keyboard went behind the stacked sheets | Sheets stand under each other for the keyboard, on phones and without movement |
| "Ask the customer" threw the keyboard off the demo | Focus stays on the answer |

**Found by testing the new version**

| Found | Fixed |
|---|---|
| With movement off, the home page was up to 152 px too wide between 960 and 1300 px | Laid out again, with a test at every width |
| On a slow line, a job ticked before the page was ready could push out the job the link had brought | The address always counts. The test passed 80 times out of 80; before, it failed about once in 30 |
| A slider moved before the page was ready was forgotten | It is read as soon as the page wakes |
| On a wide screen the email's long line reached the edge of its paper, because the typeface changes its cut as it grows | One cut at every size, with a test up to 2560 px |
| On a phone each picture of the day stood tight under the words before it | Its space is back |
| Three points in a row and one left over, on six pages | Four stand two and two |

## Words

All 24 pages were marked up three times against a list of 120 signs of machine-written copy, which is private. The rules that came out of it are in `docs/design-system.md`. Prices, promises and examples kept their numbers. A few lines:

| Before | After |
|---|---|
| What would an hour back each day be worth? | How much time could it save you? |
| A new service, close to home. | BetterDesk is new, and one person runs it. |
| The bill says twelve. The receiving slip says ten. | Check supplier bills before anyone pays them. |
| They ask for boxes. You ship bundles. | Turn “300 boxes” into the right number of bundles. |
| One item, two sets of papers. | The four steps, one at a time. |
| Which paper goes missing where you work? | Walk us through one of your own orders. |

## Lighthouse, phone, three cold loads each

Lighthouse 13.9.1, its standard slow phone: 150 ms round trip, 1.6 Mbit/s, processor four times slower. Production build without the form, on the local server, nothing else running. "Before" is the build of `95a770f`, measured the same way earlier the same day.

| Page | Performance | Accessibility | Largest paint, median (range) | Before | Layout shift | Blocking time | Weight, before | Weight, after |
|---|---|---|---:|---:|---:|---|---:|---:|
| Home | 98, 99, 99 | 100 | 1,509 ms (1,505 to 1,511) | 1,056 ms | 0 | 169, 118, 120 ms | 374 KB | 772 KB |
| Workflows | 100, 100, 100 | 100 | 1,057 ms (1,056 to 1,057) | 1,131 ms | 0 | 69, 86, 75 ms | 357 KB | 376 KB |
| Demo | 100, 100, 100 | 100 | 906 ms (906 to 907) | 905 ms | 0 | 61, 60, 76 ms | 342 KB | 360 KB |
| Orders | 99, 99, 100 | 100 | 1,057 ms (1,057 to 1,058) | 1,056 ms | 0 | 92, 97, 81 ms | 369 KB | 378 KB |
| Pricing | 100, 100, 100 | 100 | 906 ms (906 to 907) | 906 ms | 0 | 68, 70, 74 ms | 345 KB | 365 KB |
| Savings | 97, 98, 98 | 100 | 909 ms (905 to 909) | 906 ms | 0 | 184, 179, 154 ms | 352 KB | 369 KB |

Home costs more than it did. Its picture fills the first screen now and paints 0.45 s later, and the film is 380 KB on a phone. The film is asked for after the page is ready. With the browser's data saver on it isn't fetched at all. Best practice is 100 on all six. The search score of a local build is 58 or 61, on purpose: every build except the live one tells search engines to stay away. These are laboratory numbers from one machine. There is no field data.

## Movement

Ten seconds of steady scrolling through the opening and back. A perfect run has 601 frames.

| Device, simulated | Frames | Longest | Tasks over 50 ms |
|---|---:|---:|---|
| 1440 x 900 | 601 | 16.8 ms | none |
| 1440 x 900, processor four times slower | 543 | 49.9 ms | none |
| 390 x 844 at 3x, four times slower | 592 | 33.4 ms | none |

On a slow computer about one frame in ten is late. Nothing is drawn while the page is at rest. With movement off, on a short window, with data saver, or when the film cannot be read, the same story stands on the page as a still.

## Commands and results

| Command | Result |
|---|---|
| `npm run typecheck`, `npm run lint` | Clean |
| `npm test` | 135 of 135 |
| `npm run build` | Passes |
| `npm run test:e2e` | 192 passed, 1 skipped, which is for a site built without the form. On such a build, which is how the live project is set: 181 passed and 12 that need the form were skipped |
| `npm run release-check` | **Not ready to launch, 13 items** on this machine, 12 on the hosting project, which has the domain. Named under "Still open" |
| Gitleaks | Version 8.30.1, on the staged change and on the whole history: no leaks found |

axe runs on every page, on every open menu and on each example in its first and last state: no violations. That is not a claim of conformance. All 24 pages were also looked at from top to bottom at 320, 768, 1024 and 1920 px, and the opening at 19 window sizes.

The database test was not run again. No database file changed.

## Still open

- **Legal.** `/privacy` and `/terms` are drafts and say so. They need a qualified reader, a registered business name and a mailing address.
- **How the reading is done.** The site still does not say in plain words that software with AI reads the paperwork, or which companies would see it. It tells people to ask for that in writing. The founder has to decide what to say.
- **Terms the reviewers asked about and nobody but the founder can settle:** who marks the trial and what counts as a mistake, whether the second half of setup is owed after a missed trial, when the first month is charged, how the emails reach BetterDesk, how fast a problem is answered, and who covers when the founder is away.
- **The launch check is not met.** It asks for `NEXT_PUBLIC_LEGAL_NAME`, `NEXT_PUBLIC_BOOKING_URL`, `NEXT_PUBLIC_MAILING_ADDRESS`, `NEXT_PUBLIC_LEGAL_REVIEWED`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `INQUIRY_NOTIFY_TO`, `INQUIRY_NOTIFY_FROM` and `INQUIRY_HASH_SECRET`, and for the draft labels to come off both legal pages. The check was not changed.
- **The form is off on the live project** until a database, a sending address and the legal review are in place.
- On an iPhone the address bar folds away while the scene is held. The scene allows for it, but no iPhone was here to prove it.
- Nobody outside has seen this version.

# Four jobs, one desk, 26 December 2026

The site was about order entry, with three other jobs marked "Planned", and its face was a red maple. It is now for any wholesale distributor. All four jobs can be asked about, alone or in any mix, on 24 pages. The home page opens on eight boxes and an email that says "Make that 10". The maple moved to the nursery page.

- Branch: `design/wholesale-desk-v8`, from `337ff2b`, the version live on betterdesk.ai on 26 December 2026.
- Machine: Linux container, four shared processor cores, no graphics card, Chromium with Playwright 1.65.0. Firefox, Safari, Edge, a physical phone and a screen reader were not available. Phone results come from a simulated phone.
- Screenshots, recordings, research and measurement files are private and stay outside the repository.

## Before and after

| Home page | 390 x 844, before | after | 1440 x 900, before | after |
|---|---:|---:|---:|---:|
| The first choice in the demo | 2,251 px | 1,605 px | 3,199 px | 1,599 px |
| Page height | 8,775 px | 8,517 px | 8,665 px | 6,374 px |
| The demo starts at | 1,773 px | 856 px | 2,628 px | 852 px |
| Words | 651 | 684 | 651 | 686 |

| Whole site | Before | After |
|---|---|---|
| Pages | 11 | 24, listed once in `lib/routes.ts` |
| Jobs a visitor can ask about | Orders | Quotes, Orders, Bills, Collections, in any of 15 combinations |
| Prices | One, for Orders | The same one, only when Orders is picked alone. Every other choice says it is quoted after we check volume and system |
| Working examples | Three orders, a quote, a bill, a payment | The same, plus 310 boxes that don't fill whole bundles and 500 ft of cable that may have to be one piece |
| Estimates | Orders | Any of the four, on the visitor's own numbers, with a printed copy |

## What was wrong, and what became of it

**In the old version**

| Found | Fixed |
|---|---|
| A packaging or cleaning distributor saw a nursery first | The opening shows cartons, gloves and a changed order. Each trade has its own page, goods and question |
| Three of the four jobs could only be read about | Each has a page, a working example, and a way to ask. The page says what we would set up. It never says a job is running |
| Asking about supplier bills meant saying how many orders a day come in | The volume question appears only when Orders is picked |
| Every page ended on the same question | Each page ends on its own, and the button knows what the page was about |
| The menus, the footer, `sitemap.xml` and the tests each kept their own list of pages | One list feeds the menus, the footer, `/sitemap`, `sitemap.xml` and the tests |

**In the first builds of this one.** Separate AI agents that had not written the code went through it: a visual reviewer, a copy desk on two occasions, an engineer, and a last reader who was asked for the five worst faults. None of them is a customer, and this is not user research.

| Found | Fixed |
|---|---|
| The two added boxes carried a strip of the carton behind them as they moved | Cut out again with their own edges. Their shade is a second picture that lies still |
| White boxes could have been anything | A nitrile glove hangs out of an open one |
| The Quotes and Bills pages were one page with the words changed | Different openings, different middle parts |
| Matched lines came after their total | Every line stands above the sum it belongs to |
| $400 was a screen down on the pricing page | On the first screen |
| "Talk to us" in the bar forgot the jobs somebody had just picked | Every way to a person now carries them. A test opens each one |
| "More than 1,000 orders a month" was lost on Back, on reload and in the email | It is part of the address, the message and the email. It goes away when Orders does |
| Typing in the message box and then changing the jobs erased what was typed | Only our own sentence is swapped |
| "Select all four" lost the keyboard focus when it switched itself off | It keeps it |
| The quote example offered to skip two days before anybody had read the quote | First somebody reads it, then a rep sends it, then two days pass |
| The visitor types the 10 that BetterDesk would have filled in, which looks like the retyping the page promises to end | The example says so: on a real order it would be filled in and you would check it. Here you type it, to be able to try a wrong number |
| The database change was only tested on an empty table | The test now puts in an older inquiry first and checks that it survives |
| On a phone, three totals stood on the left while their lines stood on the right | All on the right |
| Links to a workflow, and to the phone number, left half a line of words showing under the bar | Clear of it at seven widths. A test opens both |
| On a phone, a link to the Orders example stopped with "The supplier's bill" right above the order | Both rows of links stay in view and the open one is marked. Going from one example to another moves nothing |

**Copy.** Every line on the 24 pages was read twice, by different editors. Agreed prices and promises were not touched. Three changes that show what the passes were for:

| Before | After | Why |
|---|---|---|
| Two short reels can't replace a long one. | Two short reels can't always replace a long one. | Sometimes they can, and an electrician knows it |
| Each client's records are kept apart from every other client's. | Your records will be kept apart from every other client's. | There are no clients yet. It is a promise, so it is said as one |
| Tell us where the trail usually breaks: a reply, a receiving slip or a payment. | It's usually a reply, a receiving slip or a payment. That tells us which job to start with. | It said "tell us" and never said why |

## Lighthouse, phone, three cold loads each

Lighthouse 13.9.1, its standard slow phone: 150 ms round trip, 1.6 Mbit/s, processor four times slower. Production build on the local server. Both versions were measured on the same day, one after the other, with nothing else running.

| Page | Performance | Accessibility | Largest paint, median (range) | Old version | Layout shift | Blocking time | Weight, old | Weight, new |
|---|---|---|---:|---:|---:|---|---:|---:|
| Home | 100, 100, 99 | 100 | 1,056 ms (1,055 to 1,056) | 2,258 ms | 0 | 62, 69, 123 ms | 521 KB | 374 KB |
| Workflows | 99, 100, 100 | 100 | 1,131 ms (1,130 to 1,132) | 1,057 ms | 0 | 120, 60, 67 ms | 395 KB | 357 KB |
| Demo | 100, 100, 99 | 100 | 905 ms (905 to 908) | 906 ms | 0 | 64, 56, 131 ms | 391 KB | 342 KB |
| Orders | 100, 100, 100 | 100 | 1,056 ms (1,055 to 1,057) | new | 0 | 64, 61, 64 ms | | 369 KB |
| Pricing | 100, 100, 100 | 100 | 906 ms (905 to 907) | 906 ms | 0 | 60, 58, 70 ms | 343 KB | 345 KB |
| Savings | 100, 100, 100 | 100 | 906 ms (904 to 906) | new | 0 | 60, 64, 63 ms | | 352 KB |

Home paints in less than half the time, because the maple and its leaves are gone from it. Workflows paints 75 ms later than before: its first screen now has a picture.

Best practice is 100 on all six. The search score of a local build is 58 or 61, on purpose: every build except the live one tells search engines to stay away and has no full address of its own. These are laboratory numbers from one machine. There is no field data.

## Movement

Ten seconds of steady scrolling, two screens down and back up on the home page. A perfect run has 601 frames.

| Device, simulated | Old: frames | Longest | Tasks over 50 ms | New: frames | Longest | Tasks over 50 ms |
|---|---:|---:|---|---:|---:|---|
| 1440 x 900 | 601 | 16.8 ms | none | 601 | 16.8 ms | none |
| 1440 x 900, processor four times slower | 530 | 83.4 ms | 2, 69 and 72 ms | 601 | 16.8 ms | none |
| 390 x 844 at 3x, four times slower | 580 | 33.4 ms | none | 601 | 16.8 ms | none |

The two boxes in the opening follow the style sheet's own scroll timeline, so no script runs while the page scrolls. Eight actions were also recorded frame by frame on a phone and a wide window: the opening down and up, 2 and then 10 typed into the changed order, the bundle count, the second slip, the payment, two jobs picked, a menu opened and closed, and the estimate switched. Every figure was right in the first frame that changed. In the 1.2 seconds after each one settled nothing was drawn, except the blinking text cursor.

## Commands and results

| Command | Result |
|---|---|
| `npm run typecheck`, `npm run lint` | Clean |
| `npm test` | 126 of 126 |
| `npm run build` | Passes |
| `npm run test:e2e` | 181 passed, 1 skipped, which is for a site built without the form. On such a build, which is how the live project is set: 170 passed and 12 that need the form were skipped |
| `npm run test:db` | Passes on a throwaway local Postgres 16. Neither migration is applied anywhere else |
| `npm run release-check` | **Not ready to launch, 13 items** on this machine, 12 on the hosting project, which has the domain. Named under "Still open" |
| Gitleaks | Version 8.30.1, on the staged change and on the whole history: no leaks found |

axe runs on every page, on every open menu and on each example in its first and last state: no violations. That is not a claim of conformance. Also run: 28 page states at 12 widths from 320 to 1920 px (no sideways scroll, no broken picture), 200% text, 400% enlargement, print, forced colours, no scripts, keyboard only, and every page for breaches of the site's own security rules.

Eight made-up visitors were walked through at 390 and 1440 px: an owner, a salesperson, a bookkeeper, somebody who chases payments, a team that wants all four, a nursery, an electrical supplier and somebody with few orders. Each could finish. No example sent anything anywhere. That shows the paths work. It does not show that people find them.

## Still open

- **Legal.** `/privacy` and `/terms` are drafts and say so. They need a qualified reader, a registered business name and a mailing address.
- **How the reading is done.** The site does not say which software reads a client's papers, or which other companies would see them. It tells people to ask for that in writing. The founder has to decide what to say.
- **The launch check is not met.** It asks for `NEXT_PUBLIC_LEGAL_NAME`, `NEXT_PUBLIC_BOOKING_URL`, `NEXT_PUBLIC_MAILING_ADDRESS`, `NEXT_PUBLIC_LEGAL_REVIEWED`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `INQUIRY_NOTIFY_TO`, `INQUIRY_NOTIFY_FROM` and `INQUIRY_HASH_SECRET`, and for the draft labels to come off both legal pages. Nobody but the founder can supply these. The check was not changed.
- **The form is off on the live project** until a database, a sending address and the legal review are in place. The contact page offers an email with the picked jobs already in it.
- Nobody outside has seen this version. The first question to ask a new viewer, after five seconds: who is it for, what arrives, who approves?
- The four jobs are offers to set something up. None has been delivered to a client yet.
- In a browser without scroll timelines the home page shows ten boxes from the start. That is a finished picture, only a still one.
- A repository's product websites could not be opened from this machine. The notes say which sources were read and which were not.

# The second email, 26 December 2026

This part describes the version before, as it was written then. Its "Planned" labels no longer exist.

The site showed one order arriving. It now also shows the email that comes the next morning: "Make that 10 boxes for Friday", on a purchase order that already has eight. A new page, `/workflows`, shows a quote, the same order, a supplier's bill and a payment. Only order entry is a service people can ask for. The other three say "Planned" wherever they are named.

- Branch: `design/second-email-v7`, from `f82849d`. A local commit. It does not change the live site.
- Machine: Linux container, four shared processor cores, no graphics card, Chromium with Playwright 1.65.0. Firefox, Safari, Edge, a physical phone and a screen reader were not available. Phone results come from a simulated phone.
- Screenshots, recordings and measurement files are private and stay outside the repository.

## Before and after

| Home page | 390 x 844, before | after | 1440 x 900, before | after |
|---|---:|---:|---:|---:|
| The demo starts at | 1,951 px | 1,773 px | 2,853 px | 2,628 px |
| The first choice in the demo | 2,437 px | 2,239 px | 3,452 px | 3,183 px |
| Page height | 8,598 px | 8,775 px | 8,898 px | 8,665 px |

On a phone the page is 177 px longer, which is a fifth of a screen. The dark scene and the list of other emails took the place of three scenes, and the footer has four more links.

## What was wrong, and what became of it

**In the old version**

| Found | Fixed |
|---|---|
| "Is this a duplicate?" offered "New order", which is how an order gets shipped twice | The question is now what the second email means: change the order, stop it, or ask. A change needs the new total typed in. 2 and 18 are refused, each with its reason |
| A purple bottle and "the purple stuff again", which had nothing to do with an order desk | Gone from the text, the pictures, the item list and the share picture. Eight glove boxes and two more tell the same story as the words |
| "Start again" went back to the nursery order | It stays on the order you are on |
| The calculator's big figure was called time and was dollars | Hours first, then dollars after the fee, each with its own label. Under ten orders a day it says the service probably isn't worth it yet |

**In the first build of this one.** Three separate AI agents went through it: a code reviewer, a first-time buyer and copy critic, and a tester told to break it. They had not written the code. None of them is a customer, and this is not user research.

| Found | Fixed |
|---|---|
| A quick second tap landed on the button that had just appeared under the finger | A tap on the same spot within 450 ms is not an answer |
| After Back, or a tap before the scripts arrived, the marked choice and the sheet disagreed | The page reads what is marked and follows it |
| "Skip to content" or "Back to top" changed the open example | An address that names no example leaves the open one alone |
| A subject picked on one page stuck to the contact form later | It is read from the address each time |
| With text at 150% or 200% on a phone, labels ran one letter to a line | Rows stack. A test holds this |
| The keyboard focus went off the screen after "Start again" and "Check the payment" | The page scrolls just far enough. A test holds this |
| Approve and the calculator's lines moved while somebody typed | Their place is kept for them. Measured at nine widths, 0 or 1 px |
| Links into the demo landed with the heading cut by the bar | Clear of it at 390 and 1440 |
| The two added boxes stayed hidden for somebody who stopped scrolling early | They come after 700 ms |
| Two story lines lay on top of each other for a moment | The old one goes first |
| A leaf crossed Dana's email on a phone | The last one is gone before the email starts |
| The first Tab in the phone menu went past the menu | It goes into it |
| Savings were off by a cent for some hourly costs | Rounded to the cent before anything is added |

**Found by the last measurements**

| Found | Fixed |
|---|---|
| The home page's own file had grown to 15.1 KB. A server sends about 14.6 KB before it waits for an answer, so a slow phone waited one more round trip | Picture file names were written into the page twice. They are now written once: 13.5 KB. A test holds every page under 13.8 KB |
| Class names were being made from words in tests and scripts | Only `app`, `components` and `lib` are read |

A stylesheet for each page was tried and taken out again. It saved 0.15 s on the local test server, which opens a new connection for each file. Over HTTP/2, which is how a real host serves the site, it saved nothing, and the browser logged a warning on every page.

## Lighthouse, phone, three cold loads each

Lighthouse 13.9.1, its standard slow phone: 150 ms round trip, 1.6 Mbit/s, processor four times slower. Production build on the local server.

| Page | Performance | Accessibility | Largest paint, median (range) | Before | Layout shift | Blocking time | Weight |
|---|---|---|---:|---:|---:|---|---:|
| Home | 99, 99, 98 | 100 | 2,258 ms (2,257 to 2,260) | 2,184 ms | 0 | 61, 60, 88 ms | 521 KB |
| Demo | 100, 100, 100 | 100 | 907 ms (906 to 909) | 757 ms | 0 | 52, 61, 72 ms | 391 KB |
| Workflows | 100, 100, 100 | 100 | 1,059 ms (1,058 to 1,060) | new | 0 | 44, 60, 55 ms | 395 KB |
| Pricing | 99, 99, 99 | 100 | 908 ms (908 to 909) | 756 ms | 0 | 110, 108, 108 ms | 343 KB |

Demo and Pricing paint 0.15 s later here because the shared stylesheet grew from 13.6 to 15.2 KB, past the same limit. Behind a local HTTP/2 front, old and new were level in three runs each: home 1,355 and 1,353 ms, demo 903 and 902 ms.

Best practice is 100 on all four. The search score of a local build is 61, on purpose: every build except the live one tells search engines to stay away. These are laboratory numbers from one machine. There is no field data.

## Scrolling

Ten seconds of steady scrolling, down and back up over the opening and the story. A perfect run has 600 frames.

| Device, simulated | Frames | 95 of 100 frames within | Longest | Tasks over 50 ms |
|---|---:|---:|---:|---|
| 1440 x 900 | 600 | 16.7 ms | 16.8 ms | none |
| 1440 x 900, processor four times slower | 541 | 33.3 ms | 100 ms | 9, from 50 to 111 ms |
| 390 x 844 at 3x, four times slower | 573 | 16.8 ms | 66.6 ms | 1, 68 ms |
| 390 x 844, two cores, six times slower | 537 | 33.3 ms | 83 ms | 1, 87 ms |

About the same as before on the wide window, and 12 to 16 frames worse on the simulated phones, where runs differ by up to 26. The gust drawn on the way down and on the way back up was the same picture, dot for dot, at both places compared.

## Commands and results

| Command | Result |
|---|---|
| `npm run typecheck`, `npm run lint` | Clean |
| `npm test` | 89 of 89 |
| `npm run build` | Passes |
| `npm run test:e2e` | 125 of 125 |
| `npm run test:db` | Not run. Nothing in the database code changed |
| `npm run release-check` | **Not ready to launch, 17 items**, the same as before. See "Before any launch" below |

axe runs on every page, and on each example in its first and last state: no violations. That is not a claim of conformance. Also run: 216 combinations of address and window from 320 to 1920 px (no sideways scroll, no broken picture, no target under 44 px, no console message), 200% text, print, forced colours, no scripts, keyboard only, and nine pages for breaches of the site's own security rules.

Five made-up visitors were walked through on a simulated phone: an owner, a packaging operator, a bookkeeper, somebody with few orders, and somebody in a hurry. Each could finish. That shows the paths work. It does not show that people find them.

## Still open

- Nobody outside has seen this version. The first question to ask a new viewer, after five seconds: who is it for, what arrives, who approves?
- The site does not say how much of the work is software and how much is a person at BetterDesk. That is for the founder to decide and say.
- The calculator accepts plain numbers only. "1,000" and "$27" are marked as errors, on purpose.
- The leaves stop with the scroll. A visitor who stops halfway sees them hang in the air.
- At 320 px with text at 200%, one or two long words still break in the middle.

# Golden maple, 25 December 2026

This part describes the version before, as it was written then. Its purple scene and its duplicate question no longer exist.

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

## Still open then

Changes that would be a new feature or go against the brief, so they were not made:

- Demo: "Start again" always returns to the nursery order. *Done since.*
- Demo: packaging could offer "No, ask the customer" with an ending of its own. *A line under the box now says to leave it unchecked and ask.*
- The leaves stop with the scroll. A visitor who stops halfway sees them hang in the air.

Before any launch:

- Privacy and Terms are drafts and say so. A qualified person has to review them.
- The items `npm run release-check` lists.
- Wording that is a promise or an agreed term was left as it is. Suggestions for it went to the founder.

Not checked: Firefox, Safari, Edge, a physical phone, a screen reader, a visitor who has never seen the site.
