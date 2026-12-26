# BetterDesk design: the bench in morning light

A visitor should leave remembering one thing: a packing bench in the sun, an email clipped to the goods it asks for, and *the label on the boxes that waits until somebody says yes.* Somebody who sells plants also remembers a red maple with its leaves blowing off the page.

This is the short version. Values, contrast and tests are in `docs/design-system.md`; every movement is in `docs/motion-system.md`; what was studied is in `docs/design-resources.md`; what was checked is in `docs/design-audit.md`.

## The idea
- **The page is the office.** Warm paper, brown ink, one low sun through a window. The home page opens on the bench where orders are packed: 300 boxes in twelve bundles, two cases of tape, and the email that asked for them. The goods on other pages lie on the paper and throw long shadows over it.
- **One order runs through the site.** PO 1042 is the email in the opening, the order in the demo under it, the four jobs, the papers in the day and the last picture. The numbers come from one place (`lib/demo/fixtures.ts`, `lib/workflows/fixtures.ts`) and a test holds the printed ones to them.
- **Each trade brings its own things.** The goods, the units and the question change with the page: bundles, boxes and cases, reels, pots. The desk stays the same. No page is a colour swap of another.
- **Their words become your line.** "300 of the 12x12x12 boxes" becomes 12 bundles of BX-121212, and the visitor is the one who says yes.
- **Clay asks, green answers.** Clay ink means a person has to decide. Green appears only after a person approves. Neither is decoration.
- **Two facts, side by side.** Yesterday's eight boxes and today's "Make that 10" are on one sheet. So are the PO and the pack size, the bill and the receiving slip, the payment and the balance.
- **It waits.** Nothing is approved until a person does it, not in the demo and not in the opening: the last bundles land only after the label says Approved. Nothing moves while a question is open. A held bill, an unread payment and an order nobody has confirmed stay where they are and say why. That honesty is the brand.

## Grounds (`components/ui.tsx`, `app/globals.css`)
`light` is paper, `sun` a warmer paper, `dark` espresso. Each sets the roles (`--ground --card --ink --head --soft --rule --link --focus --fill --ask …`); components use only roles. Dark appears once or twice on a page: for one thing worth stopping at, and for the last screen. The home page's opening stands on the wall of its own picture (`wall`). One authored scheme: no theme switch.

Eight pigments and no others: paper, sheet, pale gold, gold, brown, espresso, muted, clay. Gold is light and a button on espresso, never a word on paper.

## Type
Newsreader 560 for headlines, the customer's words and the question. Instrument Sans for everything a person has to check. No third family, no monospace. Sentence case, no small capitals, no numbered sections. Every zero is a plain oval. Amounts use `.num`.

## Pictures (`scripts/{studio,sunlight,bench,prints,shots,reel}.py`)
- Our own goods, modelled and rendered from code. Pictures on paper are clear where the paper is plain, so they lie on the page without an edge and their shadows fall on the letters.
- One light at a time. On paper it comes from the right; on the bench it comes through a window, and goes round with the hours of the day. Only things have shadows; buttons do not.
- Phones get their own opening picture and film, framed for a narrow window.
- One picture for one idea on each page. The maple and the gust are on the nursery page only.
- The papers in the pictures are readable, and say what the examples say. Never a logo, an invented face, a claimed client or a stated size. The one face is the founder's own portrait. The footer and `/terms` say the goods are computer-made.

## Motion
- The opening of the home page is a scene that the reader's own scroll plays, forward and back: the email comes off its clipboard, its words are matched to the goods, one of them waits for a person, somebody approves. It never takes the scroll away: the page moves at the reader's speed. On the nursery page the gust does the same with leaves. No loop anywhere, and nothing is drawn at rest.
- Further down, scrolling lays the four jobs over each other like sheets, brings the ink into one sentence, draws the line between the papers of one order and moves the light through a day. Each of these is finished and readable without it.
- A result is right in the first frame; movement comes after it. A change made halfway turns round from what is on screen.
- Nothing moves for the keyboard. With reduced motion nothing travels, and the still page is a finished page.
- Everything is in the HTML and visible. Never move a form, a price, the order, a live message or a legal page into view.

## Parts
- **Order** (`OrderDemo`): one sheet with a rule where it tears. The line at the top says what just happened and what needs checking; under it stand the email and the prepared order, side by side. Routine matches fold into one line; a question, a duplicate, the total and the next step never do. A button never moves out from under a second tap.
- **Example** (`components/workflows`, `components/trades`): the same sheet for quotes, bills, collections, 310 boxes and 500 ft of cable. On `/workflows` and `/demo` one is shown at a time, chosen by the address (`/workflows#bills`), so Back, reload and a page without scripts all work.
- **Jobs** (`JobPicker`, `Chooser`, `ScopeBuilder`): four checkboxes with the same names everywhere. What is picked lives in the address, and the sheet beside them says what it costs or that we quote it.
- **Menus**: Products and Industries are native `details`. They open on a press, never on a passing pointer, and work without scripts.
- **Last screen**: each page ends on its own question, the person who answers it, and one button that already knows what the page was about.
- **Two sliders** (`HoursBack`, home and pricing): orders a day and minutes for each, one answer in hours, one sentence in dollars. It says no when the numbers say no. The full calculator is on `/savings`.
- **Calculator**: hours first, then dollars after the fee, then how both were worked out. An unfavourable answer is shown like any other. An error uses space the row already has.
- **Questions and details**: native `details`.
- Every control is at least 44 px, focus is a visible 3 px outline, text at 200% wraps, nothing scrolls sideways.

## Voice
Plain sentences of different lengths, the way somebody at an order desk would say them. "You" is the wholesaler. Name an object or a decision, not a feature. No slogans, no staged contrasts, no rows of three, no dashes, no question asked only to be answered. No hype, no invented proof. Agreed prices and promises do not change without the founder. A button says what really happens: it reads "Talk to us" until there is a page to book a time on.
