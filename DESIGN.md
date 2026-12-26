# BetterDesk design: golden maple

A visitor should leave remembering two things: a red maple in low morning sun with its leaves blowing off the page, and *the moment "Make that 10" turns out to mean ten in all, not ten more.*

This is the short version. Values, contrast and tests are in `docs/design-system.md`; every movement is in `docs/motion-system.md`; what was studied is in `docs/design-resources.md`; what was checked is in `docs/design-audit.md`.

## The idea
- **The first email of the morning.** Warm paper, brown ink, one low sun from the right. Real goods stand on the paper and throw long shadows over it.
- **Their words become your line.** "lavender 1 gal" is LAV-01 in the opening, the email becomes an order in the story, the visitor does it in the demo.
- **Clay asks, green answers.** Clay ink means a person has to decide. Green appears only after a person approves. Neither is decoration.
- **Two facts, side by side.** Yesterday's eight boxes and today's "Make that 10" are on one sheet. So are the PO and the pack size, the bill and the receiving slip, the payment and the balance.
- **It stops.** The air is still when the question appears, and the changed order gets the one dark stage on the page. That honesty is the brand.

## Grounds (`components/ui.tsx`, `app/globals.css`)
`light` is paper, `sun` a warmer paper, `dark` espresso. Each sets the roles (`--ground --card --ink --head --soft --rule --link --focus --fill --ask …`); components use only roles. Dark appears twice on the home page: the second email, and the last screen. One authored scheme: no theme switch.

Eight pigments and no others: paper, sheet, pale gold, gold, brown, espresso, muted, clay. Gold is light and a button on espresso, never a word on paper.

## Type
Newsreader 560 for headlines, the customer's words and the question. Instrument Sans for everything a person has to check. No third family, no monospace. Sentence case, no small capitals, no numbered sections. Every zero is a plain oval. Amounts use `.num`.

## Pictures (`scripts/{studio,sunlight,prints,shots}.py`)
- Our own goods, modelled and rendered from code. Pictures on paper are clear where the paper is plain, so they lie on the page without an edge and their shadows fall on the letters.
- One light, from the right. Only things have shadows; buttons do not.
- Phones get their own opening and their own last screen.
- Never a logo, a readable document, an invented face, a claimed client or a size. The one face is the founder's own portrait. The footer and `/terms` say the goods are computer-made.

## Motion
- The gust follows the scroll both ways and only the scroll. No loop anywhere, and nothing is drawn at rest.
- A result is right in the first frame; movement comes after it. A change made halfway turns round from what is on screen.
- Nothing moves for the keyboard. With reduced motion nothing travels, and the still page is a finished page.
- Everything is in the HTML and visible. Never move a form, a price, the order, a live message or a legal page into view.

## Parts
- **Order** (`OrderDemo`): one sheet with a rule where it tears. Routine matches fold into one line; a question, a duplicate, the total and the next step never do. A button never moves out from under a second tap.
- **Example** (`components/workflows`): the same sheet for quotes, bills and collections. One is shown at a time, chosen by the address (`/workflows#bills`), so Back, reload and a page without scripts all work.
- **Status**: "New service" or "Planned" in ordinary words, right beside the name and the action, everywhere a job is named. It comes from `lib/workflows/registry.ts` and nothing a visitor does can change it. Never a badge that glows, a switch, a date or a price on a planned job.
- **Calculator**: hours first, then dollars after the fee, then how both were worked out. An unfavourable answer is shown like any other. An error uses space the row already has.
- **Questions and details**: native `details`.
- Every control is at least 44 px, focus is a visible 3 px outline, text at 200% wraps, nothing scrolls sideways.

## Voice
Short, plain sentences an order desk would say. "You" is the wholesaler. Name an object or a decision, not a feature. No hype, no invented proof. Agreed prices and promises do not change without the founder. A button says what really happens: it reads "Talk to us" until there is a page to book a time on.
