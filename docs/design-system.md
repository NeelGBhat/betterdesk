# Design system: golden maple

The values, the reasons and the tests. `DESIGN.md` is the short version to read first. Movement is in `docs/motion-system.md`.

## The idea

The first email of the morning. Warm paper on a desk, low sun from the right, brown ink. Goods a wholesaler sells stand on the paper and throw long shadows across it. One tree has to be asked about, and one order changes overnight.

There is one light. It comes from the right, so every shadow falls down and to the left: in the pictures, under the order sheet, and under the leaves in flight. Only things have shadows. Buttons do not.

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

A section sets the roles (`--ground --card --ink --head --soft --rule --edge --link --focus --fill --ask …`) and everything on it follows. Three grounds: `light` (paper), `sun` (`#F8E8C6`), `dark` (espresso).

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
| `.poster-head` | 8.35% of the picture's width, up to 134 px; on a phone the line fills the column | .93 to .95 | −.038em |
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

## Parts

- **Bar.** 60 px, takes the tone of the section under it, words and ground together and at once. The ground is 95% solid: with more glass, bright pictures left smears behind the menu. Below 896 px the menu grows out of its own button.
- **Buttons.** One filled and one text link in any place, never two of the same weight. A button that can't be used yet is an outline with no fill, and the line beside it says what is missing. 46 px, 54 px in the opening. Focus is a 3 px outline. Every target on the site is at least 44 by 44.
- **Text link with an arrow.** Underlined at rest, so it is a link without hovering.
- **Order.** All three samples have a decision in the same place: which maple, how many bundles, what "Make that 10" means. One sheet with a rule where it tears: the email and the question on the left, the prepared order on the right. On a phone the question, both sizes, the total and Approve fit in one screen's height. Nothing risky is chosen for you, and nothing approves itself.
- **A changed order.** The first email and its slip stay on the sheet beside the second. The new total is typed, not picked, because picking would give the answer away. 2 is refused with "That's how many they added", 18 with the reason that both orders would count. "Stop as a duplicate" ends the order; "Ask the customer" holds it and can be left again.
- **Example sheets** (`/workflows`). The message and the evidence are on the left, the decision and its result on the right. The status is the first line of the sheet. Every end state says what did not happen: nothing sent, posted or paid. "Start again" sits at the foot, away from the decision.
- **Status words.** "Planned" and "New service" in the text's own size and colour. The words do the work, so they read the same in print, in forced colours and out loud.
- **Routine matches** are folded into one line with their count and sum. A question, a duplicate, the total and the next step are never folded. A question is red while it is open and brown once the order is approved.
- **Folds and questions** are native `details`. They open without scripts and the browser's own search finds text inside.
- **Approve** keeps its place and width when it becomes Approved. Its colours change at once, because halfway through a fade the words could not be read.
- **Calculator.** Two answers that are not the same thing, hours and dollars, each with its own label. Below them, how they were worked out. Above 1,000 orders a month the dollars go and an invitation to talk comes. The answer changes with every key, and nothing under it moves, whichever answer it is. Figures stand on the right edge in even digits. `$` and `%` sit in the box with their number. An error waits for a pause and uses space the row already has.
- **Prices.** The usual price is the large one. The lower price for the first two clients is the line under it.
- **Form.** It starts with the question in the page's headline. Labels stay visible. An error sits under its field and is also listed at the top with a link. A failed send keeps every answer.

## Pictures

All goods are our own models, built and lit from code in Blender (`scripts/studio.py`, `scripts/sunlight.py`) and rendered with Cycles, a path tracer. The footer and `/terms` say they are computer-made.

- **On paper.** Each picture is rendered twice, once on a paper sweep and once with the goods alone. `scripts/prints.py` compares the two, so plain paper becomes fully clear and a shadow becomes clear brown ink. The picture then lies on the page with no edge, and a shadow that reaches a letter falls on the letter.
- **The dark stage.** One lamp in a dark room, on eight boxes, with two more set beside them. It is two pictures of one scene: the eight, and only the two with their shade, which completes it to the dot. The words end before the first box. Whatever the lamp does not reach is exactly the page's espresso, and its light is gone before any edge of the picture, so the picture can end anywhere.
- **The last screen.** A nursery road between saplings, printed in two inks: brown on espresso, then pale gold for what the evening sun touches. Distance thins the ink. The road is the same ground, worn pale, with no edge of its own. The tree at the end of it is the one from the opening. A very large wordmark was tried in its place; it was generic, and it was cut off on phones.
- **The desk.** For the other emails: a folded packing list, a box of gloves and tape. The printing on the list is grey lines, so there is nothing on it to read.
- **Phones** have their own opening and their own last screen, framed for a narrow window. On its side, a phone shows the words on the left and the tree beside them. A phone never downloads the wide ones.
- Never a logo, a readable document, an invented face, a claimed client or a stated size. The one face is the founder's own portrait.

AVIF first, WebP second, three or four widths each, with a hash of the contents in the file name.

## When something is missing

| If | Then |
|---|---|
| No JavaScript | Every word, price, picture and question is there. The story is a plain list, folds open, the menu is shown openly |
| A picture does not come | Its space is kept and its description shows. The order works by name, code and price |
| The canvas fails, or a file for it does not come | The resting picture stays. It is the same tree |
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
