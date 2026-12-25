# BetterDesk design: "Which maple?"

A visitor should leave remembering one thing: *that is the one where I had to pick which maple they meant.* Everything on the site serves that moment. Real plants, plain paper, one question a person has to answer.

## The idea
- **One plane.** On the first screen the words sit on midnight, the photograph has a clean edge, one real leaf from the photograph crosses that edge, and the working order sheet overlaps the bottom of the picture. No app window floating on a gradient.
- **Amber asks, green answers.** Amber means a person has to decide. Green ink appears only after a person approves. Neither colour is used as decoration.
- **The email leads.** The customer's words are shown unchanged. Matched words carry a thin grey rule. A question carries an amber rule and is a real link to its check.

## The last order of the day
The site opens and closes at dusk, with daylight between. The first screen and the last sit on midnight; the work, the order sheet and the reading pages stay on paper and ice. The red maple from the opening photograph is the tree at the end of the lane in the drawing under every page. One authored scheme: no theme switch, no dark mode.

## Colour (`app/globals.css`)
Swatches are written once, in hex with an exact OKLCH twin. Components use only the role names (`--ground`, `--ink`, `--action`, `--focus` and so on). `.night` sets the roles for midnight, `.paper` for a working sheet.

| Swatch | Hex | Use |
| --- | --- | --- |
| midnight | `#16112B` | dark ground, and all text on light |
| violet | `#703DC6` | drawing and large marks only. **Never** text, focus or a needed edge on midnight |
| action | `#512895` | links, buttons and focus on light surfaces |
| ice | `#CBEAFB` | buttons, links and focus on midnight, with midnight text on them. Its wash `#E6F5FD` is a quiet section ground |
| paper | `#F9F8F5` | the page |
| muted | `#514D63` | secondary text on light |

Amber (`#FDF0CF`, line `#B57606`) marks an open question and nothing else. Green (`#1F6B47`) is one small ink check after an approval. Errors are `#A22D1F`. Red belongs to maple leaves. Leaves and fields in photographs keep their real green.

## Type
- **Hanken Grotesk** for text. **Archivo** for headings and every code, amount and quantity.
- **Every zero is a plain oval.** No slashed or dotted zero, including fallbacks, inputs and the share image. No monospace face anywhere: Archivo's tabular figures line up the columns. Fallbacks are Arial and Helvetica only.
- Amounts use `.num` (lining, tabular). Sentence case. No small uppercase labels, no kicker lines above headings.

## Photographs
- Real, licensed photographs. The list is `lib/credits.ts`; the credits are on `/terms#photos`. Files live in `public/photos` with a content hash in the name, listed in `lib/photos.ts`.
- Three pictures follow the three sample orders and change only when a visitor picks an order. A new picture replaces the old one only after it has decoded; the last choice wins; a failure keeps the current one. The nursery picture is in the server HTML and is the only one loaded early.
- Phones get their own crops and never download the desktop ones.
- A photograph sets the scene. It never stands for a specific size or item. Containers are compared with labelled outlines that say they do not show tree height.
- Never use a picture that hints at what "the purple stuff" is, shows a logo, a readable document or a face, or could be taken for a client. The one exception is the founder's own portrait, on `/about` and small beside the closing question.

## Motion
One curve, `cubic-bezier(.22,1,.36,1)`. Press 90 ms, controls 180 ms, a changed row 260 ms, the amber rule travelling from the words to the check 420 ms, photographs 560 ms, the ink check 340 ms. Motion answers something the visitor did. Final numbers show at once. A change made halfway through another turns round from what is on screen; it never jumps to an end first.

When the last thing used was the keyboard (`data-input="keys"` on the root, `lib/moves.ts`), every change is made at once: no travelling rule, no slide, no smooth scroll, no menu fade. The focus ring already shows where you are.

**Text that arrives on scroll** (`components/Reveals.tsx`) is allowed in four places on the home page and nowhere else on the way down: "Sound familiar?" with its three lines, "How it works" with its steps, the introduction to "What could it save?", and the closing question. The footer drawing settles once, by 4 and 8 px. The contract:
- Everything is visible in the HTML. Without JavaScript, with reduced motion, in print, after a jump, on Back or when reached by keyboard, it is simply there.
- A block takes its starting frame while it is still below the window, so nobody sees text go away and come back. It plays once, only during a scroll by hand, takes 320 to 460 ms (560 for the drawing), and waits no longer than 400 ms once it is on screen. Each line or step is its own block.
- Only opacity, transform, clip and the amber underline move. Layout never shifts.
- Never on a form, a price, the order, a live region or a legal page.

## The drawing (`scripts/nursery-art.py`)
A nursery at last light: Dana's lavender, boxwood and fescue in rows, a lane that bends to one Japanese maple, a branch in the near corner. The maple is the brightest thing in it; the lane is packed gravel in low light. It is original, drawn in code, and written to `public/art` with a hash in each name (`lib/art.ts`). Phones get their own composition; on a tablet the wide one loses only the near branch. It is decoration: hidden from screen readers and never in the way of a tap. It must not turn into a chart, waves, mountains or a Christmas tree.

## Layout
- 75rem frame, gutters 20 to 40 px, masthead 60 px on phones and 72 px on desktop. Sections alternate which side the picture is on.
- The leaf that crosses the photograph's edge rides on the same plane as the photograph, so it stays on its branch when a maple is chosen and leaves only when another picture is really up.
- A button never moves out from under a second tap. Approve keeps its place after an approval.
- Footer: BetterDesk and how to reach it on the left, then Explore, BetterDesk and Details. Text sits on solid midnight above the drawing.
- Every line of the email is listed, in its order, so the list always adds up to the total. A line without an answer keeps its place and says what it needs.
- Phones: the check comes straight after the email, with the running total under the choices and a way to Approve once everything is answered. Then the matched lines, then the total.
- The question, its answers and the total share the column edges of the matched lines above them.
- Calculator: `$` and `%` sit in the box with their number. An error goes under the name of its number, in space the row already has, and waits for a pause in typing. Retyping never moves a row. With a number missing there is a dash, not an old result.
- Text at 200% on a phone wraps; rows of two become stacks (`max-width: 19rem`). Nothing scrolls sideways.
- Every control is at least 44 px. Focus is a 3 px outline, action violet on light and ice on midnight. The page works with pictures blocked, and everything except the interactive parts works without JavaScript.

## Pages
How it works follows Dana's one order from email to approval: the words stay on the left and the order moves along on the right. The nursery page opens on containers. The demo page is mostly controls. Security, privacy and terms are plain reading pages. Pricing reads like a quote. Only the pages that need a picture have one.

## Voice
Short, plain sentences a busy order desk would say. No hype, no invented proof. Agreed copy and prices do not change without the founder.
