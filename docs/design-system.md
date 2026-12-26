# Design system: the bench in morning light

The values, the reasons and the tests. `DESIGN.md` is the short version to read first. Movement is in `docs/motion-system.md`.

## The idea

A packing bench by a window, early in the day. Cream wall, oak, brown card and brown ink. Twelve bundles of boxes and two rolls of tape stand on it, and the email that asked for them is clipped to a board leaning on the goods. Everywhere else the page is warm paper, and goods lie or stand on it and throw long shadows across it.

There is one light at a time. On paper it comes from the right, so every shadow falls down and to the left: in the pictures, under the order sheet, and under the leaves in flight. On the bench it comes through a window, whose bars lie across the wall. Only things have shadows. Buttons do not.

## Colour

Eight pigments, in `app/globals.css`. Nothing on the site uses a colour that is not one of these or mixed from them, except the green of an approval and the red of an error.

| Name | Value | Job |
|---|---|---|
| `--paper` | `#FFF9EE` | The page |
| `--sheet` | `#FFFEFA` | The order, a form, a slip |
| `--pale-gold` | `#F1D9AB` | Words on espresso, selected text |
| `--gold` | `#FFC34D` | Light, and the button on espresso. Never a word on paper |
| `--brown` | `#603E1E` | Headlines, links, buttons, focus |
| `--espresso` | `#291A12` | Body text, the dark stage |
| `--muted` | `#704828` | Supporting text |
| `--clay` | `#8C301F` | A question, and nothing else |

A section sets the roles (`--ground --card --ink --head --soft --rule --edge --link --focus --fill --ask …`) and everything on it follows. Three grounds: `light` (paper), `sun` (`#F8E8C6`), `dark` (espresso). The home page's opening is a fourth that nothing else uses, `wall` (`#F7E9D0`): it is the plain wall in the picture, so the picture has no edge.

### Contrast, as calculated

WCAG AA asks for 4.5 for text and 3 for large text and the edges of controls.

| | on paper | on sheet | on sun | on the question wash |
|---|---|---|---|---|
| Body, espresso | 16.0 | 16.6 | 13.9 | 14.2 |
| Headline, brown | 9.1 | 9.4 | 7.9 | 8.0 |
| Headline, its lightest point | 8.0 | 8.3 | 6.9 | |
| Supporting text | 7.6 | 7.9 | 6.6 | 6.7 |
| Question, clay | 7.8 | 8.1 | 6.8 | 6.9 |
| Approved, `#1F6B3A` | 6.2 | 6.5 | 5.4 | |
| Error, `#A8201A` | 6.9 | 7.2 | 6.0 | |
| Edge of a control, `#947045` | 4.3 | 4.5 | 3.7 | |

| | on espresso | on its card |
|---|---|---|
| Body, pale gold | 12.2 | 10.4 |
| Headline | 15.3 | 13.1 |
| Supporting text | 8.7 | 7.5 |
| Link and button, gold | 10.5 | 9.0 |
| Question | 9.9 | 8.4 |

Buttons: cream on brown 9.1, espresso on gold 10.5. axe finds nothing serious or critical, at rest or after a choice is made.

Upcoming words in the pinned story are paler (`#A98A62`) for the moment before their step. They are full strength on a phone, with reduced motion, in print and without scripts.

## Type

Two families, both served from this site, both cut down to Latin.

- **Newsreader**, weight 560 at its display cut: headlines, the customer's own words, the question. It is a serif drawn for reading, with open counters, so it holds at 100 px and at 24 px.
- **Instrument Sans**: everything a person has to check. Codes, sizes, amounts, forms, legal text.

The audition set the real headline and the real amounts in Newsreader (500, 600, 700), Source Serif 4 and Instrument Serif, and real order text in seven sans faces: Inter, Instrument Sans, Geist, Inter Tight, Manrope, DM Sans and IBM Plex Sans. Newsreader had the most ink in its thin strokes and the most open letters, which a brown headline on cream needs. Instrument Sans kept codes and amounts tight and its zero cannot be mistaken for an O next to it; in DM Sans it can.

| Class | Size | Line | Tracking |
|---|---|---|---|
| `.bench-title` (home) | 40 to 96 px, by the width and the height of the window; the lines wrap by themselves | .99 | −.034em |
| `.poster-head` (nursery) | 5.2% of the picture's width; on a phone the line fills the column | .95 | −.038em |
| `.h1` | 42 to 84 px | 1.0 | −.028em |
| `.h2` | 34 to 60 px | 1.03 | −.022em |
| `.h3` | 24 to 30 px | 1.14 | −.012em |
| `.lead` | 18 to 22 px | 1.45 | −.006em |
| Body | 17 px | 1.5 | 0 |
| `.small` | 14 px, only for a note | 1.45 | 0 |

Tracking tightens as size grows, and never applies to codes. Running text is about 60 to 75 characters wide. Headings balance their lines; the last line of a paragraph is never one short word.

The headline is printed, not lit from behind: a plain brown first, then a slight warm-to-dark change from left to right where the browser supports it. With more contrast, forced colours, print or no support, it is solid brown.

### The zero test

Every zero is a plain, empty oval. Both fonts have one by default, the slashed form is switched off on every element, and there is no monospace face on the site. `tests/e2e/site.spec.ts` opens every page and fails if any element asks for a slashed zero or a monospace family. LAV-01, BX-0912 and $541.00 were also compared by eye at 3 times size.

Amounts use figures of equal width, so columns line up and a total does not shift when it changes. Codes and phone numbers use ordinary figures, because equal-width ones push hyphens apart.

## Space and shape

- The text column starts where the opening's words start, at every width (`--side`).
- Side gutters 20 to 64 px. Sections are 72 to 136 px apart, less where one thought continues.
- Corners: 12 px for a sheet, 10 px for a control inside it, 3 px for a paper slip. No pills.
- One shadow, `--lift`: a 1 px contact edge and one soft fall, down and left.
- Full width up to 1600 px, then the opening stops growing and the ground runs on.
- Short facts stand in rows: three side by side, four as two and two. Nothing is left over on a line of its own (`.cards`).

## Parts

- **Bar.** 60 px, takes the tone of the section under it, words and ground together and at once. The ground is 95% solid: with more glass, bright pictures left smears behind the menu. Products and Industries open as short lists under their names. Below 960 px the menu grows out of its own button, with the four products already showing.
- **Buttons.** One filled and one text link in any place, never two of the same weight. A button that can't be used yet is a faint patch with faint words, never an outline, and the line beside it says what is missing. "Start again" is a text link, so it never looks like the next step. 46 px, 54 px in the opening. Focus is a 3 px outline. Every target on the site is at least 44 by 44.
- **Text link with an arrow.** Underlined at rest, so it is a link without hovering.
- **Order.** All three samples have a decision in the same place: which maple, how many bundles, what "Make that 10" means. One sheet with a rule where it tears: the email and the question on the left, the prepared order on the right. On a phone the question, both sizes, the total and Approve fit in one screen's height. Nothing risky is chosen for you, and nothing approves itself.
- **A changed order.** The first email and its slip stay on the sheet beside the second. The new total is typed, not picked, because picking would give the answer away. 2 is refused with "That's how many they added", 18 with the reason that both orders would count. "Stop as a duplicate" ends the order; "Ask the customer" holds it and can be left again.
- **Example sheets** (`/workflows`). The message and the evidence are on the left, the decision and its result on the right. The status is the first line of the sheet. Every end state says what did not happen: nothing sent, posted or paid. "Start again" sits at the foot, away from the decision. Every line of an order stands above the total it is part of. A new count is typed on the order, right above what it does to the price.
- **Trade sheets** (`components/trades`). 310 boxes that don't fill whole bundles, and 500 ft that may not be two reels. The sheet says what it is waiting for until the customer's answer is picked, and never rounds.
- **Choosing jobs.** Four checkboxes and a sheet beside them that keeps its height, so nothing under it moves. Orders alone shows its price. Any other choice shows the sentence we quote by, in the place where a price would be.
- **The bench** (home). On the left the headline, what BetterDesk is, and two ways on; on the right the goods. Scrolling plays the order in four sentences, with the email beside them and a label on each of the two goods. One label says Matched. The other says Needs your OK until the last step, and Approved after it. Small windows, less movement and no scripts get the same picture, email, order and sentences under each other.
- **One order, alone** (home). The demo right under the opening is the same PO 1042, with no other samples to choose from. One thing to check, one button that answers it, one that asks the customer. Then the way to a harder one.
- **Four sheets** (home). One job each: its name, what somebody writes, what BetterDesk does with it, and the figure it ends in. In a wide window they lie on each other as the page scrolls.
- **The papers of one order** (home). Quote, order and reminder on one line; the supplier's bill apart, because it belongs to a purchase and not to the sale.
- **A day** (home). Four hours, each with what happens today and what would happen with BetterDesk. The picture beside them is the same bench, with the light of that hour and the paper of that job.
- **Two sliders** (home, pricing). Orders a day and minutes for each. Hours are the large figure, dollars one sentence that adds up as it stands, and the assumptions are under it. The price is always taken off.
- **Steps** (`Walk`). A line over each step is drawn as it comes up the page. The words are there from the start.
- **Routine matches** are folded into one line with their count and sum. A question, a duplicate, the total and the next step are never folded. A question is red while it is open and brown once the order is approved.
- **Folds and questions** are native `details`. They open without scripts and the browser's own search finds text inside.
- **Approve** keeps its place and width when it becomes Approved. Its colours change at once, because halfway through a fade the words could not be read.
- **Calculator.** Two answers that are not the same thing, hours and dollars, each with its own label. Below them, how they were worked out. Above 1,000 orders a month the dollars go and an invitation to talk comes. The answer changes with every key, and nothing under it moves, whichever answer it is. Figures stand on the right edge in even digits. `$` and `%` sit in the box with their number. An error waits for a pause and uses space the row already has.
- **Prices.** The usual price is the large one. The lower price for the first two clients is the line under it.
- **Form.** It starts with the question in the page's headline. Labels stay visible. An error sits under its field and is also listed at the top with a link. A failed send keeps every answer.

## Pictures

All goods are our own models, built and lit from code in Blender (`scripts/studio.py`, `scripts/sunlight.py`, `scripts/bench.py`) and rendered with Cycles, a path tracer. The footer and `/terms` say they are computer-made.

- **On paper.** Each picture is rendered twice, once on a paper sweep and once with the goods alone. `scripts/prints.py` compares the two, so plain paper becomes fully clear and a shadow becomes clear brown ink. The picture then lies on the page with no edge, and a shadow that reaches a letter falls on the letter.
- **The dark stage.** One lamp in a dark room, on eight boxes, with two more set beside them. It is two pictures of one scene: the eight, and only the two with their shade, which completes it to the dot. The words end before the first box. Whatever the lamp does not reach is exactly the page's espresso, and its light is gone before any edge of the picture, so the picture can end anywhere.
- **The bench** (home). Three openings were rendered and compared before this one was chosen: a sheet of paper as a landscape, a stage in the dark, and the bench. Its wall ends in one flat colour that is also the page's, so the picture runs out without an edge, and its left half is empty on purpose, for the words. The email on the clipboard is a real sheet with real type (`scripts/email.cjs`), and the page puts its own copy exactly on top of it before lifting it off (`lib/film/camera.ts`).
- **The day** (home). The same bench four times: at eight, half past ten, half past one and four. The sun is where that hour has it, and the paper on the board is the one the hour is about (`scripts/sheets.cjs`). `tests/unit/sheets.test.ts` holds the printed numbers to the examples.
- **Each job has its own.** A clock at ten past ten for a price nobody has answered, boxes for a change, a short stack for a bill, a clip with papers for a payment. Industries have theirs: bundles, gloves, cable reels, pots.
- **The last screen** is espresso. On the home page, under the footer's question, the same email lies on the desk under a lamp at the end of the day. Everywhere else the closing question is short and the footer is only its links.
- **The top of a plain page** has its question on the left and the short answer beside it, so the page itself begins on the first screen. Pricing puts the one published price there.
- **The four products** share their parts and differ in how they show the work: Quotes as three pieces of paper, Bills as three papers that don't agree, Orders and Collections as plain lines.
- **Phones** have their own opening, framed for a narrow window. On its side, a phone shows the words and the picture beside each other on the nursery page. A phone never downloads the wide ones.
- Never a logo, an invented face, a claimed client or a stated size. A document that can be read says what the example beside it says. The one face is the founder's own portrait.

AVIF first, WebP second, three or four widths each, with a hash of the contents in the file name.

## When something is missing

| If | Then |
|---|---|
| No JavaScript | Every word, price, picture and question is there. The opening is the picture, the email, the order and the four steps under each other, folds and menus open, and the job choice on `/pricing` is a plain form that leads to the contact page. Nothing claims that an approval works |
| A picture does not come | Its space is kept and its description shows. The order works by name, code and price |
| The canvas fails, or a file for it does not come | Home: the same scene plays over the still picture, with the same words, email and labels. Nursery: the resting picture stays. It is the same tree |
| A font does not come, or comes late | Times and Arial, each set to the width of our own face on the site's sentences. On three pages at three widths, 9 of 513 blocks of text get a line more or less when the real fonts arrive |
| Less movement asked for | No travel, no pinning, no canvas. All results the same |
| Text at 200%, or a 160 px wide window | Rows stack, nothing runs off the side |
| More contrast, less transparency, forced colours | Darker rules and text, a solid bar, system colours |
| Printed | No bar, no pinning, folds open, dark sections turned to black on white |

## The twenty design principles, and how each was tested

| # | Principle | Test and result |
|---|---|---|
| 1 | Kerning | Headline and "BetterDesk" enlarged at 390 and 1440 px. The fonts' own pairs are used |
| 2 | Optical centre | Tick, chevron and menu lines enlarged. The menu's two lines cross at the centre of the button |
| 3 | Even figures | Totals before and after a choice: the decimal point does not move |
| 4 | Layout shift | Lighthouse reports 0. Pictures reserve their size, and the first button does not move when fonts arrive |
| 5 | Tracking | Set per size, never on codes |
| 6 | Optimistic update | Only the demo and the calculator, which run on the page, answer at once. Sending a form shows that it is sending |
| 7 | X-height | Fallback fonts tried at the same size, and at 200% |
| 8 | Touch target | Every control on every page measured at 320, 390 and 1440 px. None under 44 by 44 |
| 9 | Leading | Two-line headings enlarged. The reveal mask lets go below the baseline, so no descender is cut |
| 10 | Origin | The menu grows from its button, the container leaves from the option that was pressed |
| 11 | Colour | Contrast calculated above, and measured by axe on the rendered page |
| 12 | Widows | Last lines measured on every page at 320, 390 and 1440 px |
| 13 | Safe area | Gutters, menu and last line include the device's insets. No iPhone was available |
| 14 | Stagger | 35 ms, never more than 250 ms in all, and skipped after a jump |
| 15 | Line length | Counted in the rendered text |
| 16 | Affordance | Links underlined, folds with a chevron, captions with neither |
| 17 | Combobox | None. Two or three choices are shown as they are |
| 18 | Interruption | Scroll reversed in the gust, choice changed twice, menu opened and closed at once. The last action wins |
| 19 | Showing more | Routine lines folded. The duplicate warning is always open |
| 20 | Shared element | The chosen container travels to its row. It is a picture only, hidden from screen readers |
