# BetterDesk design: the product is the picture

A visitor should leave remembering two things: seven ordinary goods on a black floor, each standing over the item code it belongs to, and *the one where I had to pick which maple they meant.*

The manner is Apple's product pages: one idea per screen, very large plain words, real objects lit like products, one blue, lots of room, movement that explains. Nothing of Apple's is copied: no logo, icon, text, picture or font file.

## The idea
- **Their words on one side, your code on the other.** The opening shows it with goods, the story shows it line by line, the demo lets you do it.
- **Amber asks, green answers.** Amber means a person has to decide. Green ink appears only after a person approves. Neither is decoration.
- **It stops.** Two of the seven goods in the opening have a question instead of a code. "The purple stuff" gets a whole tile. That honesty is the brand.

## Tiles (`components/ui.tsx`, `app/globals.css`)
Every page is a stack of full-width tiles: `light` #ffffff, `grey` #f5f5f7, `dark` #000000. The change of ground is the divider, so tiles have no borders and never share a ground with a neighbour of the same kind unless they are one thought. A tile says one thing: heading, one or two sentences, then the thing itself. Goods on black, work and reading on white and grey. One authored scheme: no theme switch.

Each tone sets the roles (`--ground --card --ink --soft --rule --link --focus --check …`); components use only roles. `data-tone` on a tile lets the bar above take the same tone. Its words and its glass change together, at once.

| Role | Light, grey | Black |
| --- | --- | --- |
| ink | `#1d1d1f` | `#f5f5f7` |
| soft text | `#6e6e73` or darker, to pass AA | `#a1a1a6` |
| button | `#0071e3`, white words | same |
| links | `#0066cc` | `#2997ff` |
| question | amber words on `#fff5e5` | `#ffb340` words |

One blue, for things you can press. No gradient, no glow behind text, no second accent.

## Type
- Apple devices show their own system face (`-apple-system`). Everyone else gets **Inter**, self-hosted, with its display cut at large sizes. No other family, no monospace.
- Weight 600 for headings, 400 for text, nothing heavier. Tracking tightens as size grows. Sizes are the classes `.display .h1 .h2 .h3 .lead .soft .small .big-num`.
- A heading may have a second half in soft grey (`.quiet`), on its own line: the claim, then the consequence.
- Every zero is a plain oval. Amounts use `.num` (lining, tabular). Sentence case. No small uppercase labels.

## Pictures (`scripts/studio.py`, `scripts/shots.py`)
- The goods are our own, modelled and lit in Blender from code: 12x12x12 carton, lavender, blue fescue, Japanese maple in a 24-inch box and a 15 gallon pot, boxwood, a jug, a spray bottle, gloves. The footer and /terms say they are computer-made.
- On black they stand on a dark floor and fade out, so a picture has no edge. On white and grey they keep a soft shadow and a clear ground.
- `studio.py <shot> <file.png> [width] [samples]` makes a picture; `shots.py <folder>` writes AVIF and WebP with a content hash into `public/photos` and the list in `lib/photos.ts`. `MARKS` printed by the studio are the places of the labels in `components/Codes.tsx`.
- Phones get their own opening picture and never download the wide one. Other wide pictures come closer on a phone (`WideShot` zoom).
- Never a picture that shows a logo, a readable document or a face, could be taken for a client, or claims a size. The one face is the founder's own portrait.

## Motion (`lib/moves.ts`, `components/{Story,Codes,Reveals}.tsx`)
Rules from Emil Kowalski's `apple-design` and `emil-design-eng` skills:
- Leaving and arriving use `cubic-bezier(.23,1,.32,1)`. Things that travel use a spring written as `linear()`, without a bounce. Press is .97 in 100 ms, controls 200 ms, the sliding choice 400 ms.
- Only transform, opacity, clip-path and colour move. Transitions, so a change made halfway turns round from what is on screen. Never `transition: all`, never from `scale(0)`. Hover effects only where there is a real pointer.
- **Nothing moves for the keyboard.** When the last thing used was a key, every change is made at once.
- Where movement is allowed on the way down: the codes arriving once under the opening; the story, which follows the scroll position in both directions; headings and card groups rising 24 to 28 px once; the lights coming up on the two closing pictures.
- Everything is in the HTML and visible. Without JavaScript, with reduced motion, in print (no bar, no pinning, dark tiles turned to black on white), after a jump, on Back or by keyboard it is simply there. A block takes its starting frame only while it is still below the window and waits no longer than 400 ms once on screen. Never on a form, a price, the order, a live region or a legal page.
- Reduced motion: no pinning, no travel. Reduced transparency: a solid bar. More contrast: stronger rules and text.

## Parts
- **Bar**: 48 px, frosted, tone from the tile beneath. Under 52rem the menu fills the screen; the page behind it is `inert`.
- **Story**: four steps in 400vh on a pinned screen. On a phone the picture is above and the email below. On a window under 34rem high it is a plain list.
- **Order**: one white sheet. The email on the left, matched lines on the right, the question across both in amber, the total last. A button never moves out from under a second tap; Approve keeps its place after an approval. On phones the question comes straight after the email.
- **Calculator**: the answer first and large. `$` and `%` sit in the box with their number. An error waits for a pause in typing and uses space the row already has; retyping never moves a row.
- **Compare**: three ordinary ways of handling orders, no competitor named, only lines that are true of any client.
- **Questions**: native `details`, so they open without scripts and the browser's own search finds them.
- Every control is at least 44 px, focus is a visible 3 px outline, text at 200% wraps, nothing scrolls sideways.

## Voice
Short, plain sentences a busy order desk would say. "You" is the wholesaler. No hype, no invented proof, no "revolutionary". Agreed prices and promises do not change without the founder. A button says what really happens: it reads "Talk to us" until there is a page to book a time on.
