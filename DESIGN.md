# BetterDesk design: "Which maple?"

A visitor should leave remembering one thing: *that is the one where I had to pick which maple they meant.* Everything on the site serves that moment. Real plants, plain paper, one question a person has to answer.

## The idea
- **One plane.** On the first screen the words sit on paper, the photograph has a clean edge, one real leaf from the photograph crosses that edge, and the working order sheet overlaps the bottom of the picture. No app window floating on a gradient.
- **Amber asks, green answers.** Amber means a person has to decide. Green ink appears only after a person approves. Neither colour is used as decoration.
- **The email leads.** The customer's words are shown unchanged. Matched words carry a thin grey rule. A question carries an amber rule and is a real link to its check.

## Colour (`app/globals.css`, `@theme`)
paper `#f8f7f2`, paper-2 `#efeee6`, sheet `#ffffff`, ink `#19231e`, ink-2 `#3a4740`, soft `#56625b`, rule `#dcdad0`, edge `#75807a`, brand `#124d39`, check `#fdf0cf` with line `#c4830a` and text `#6a4000`, bad `#a22d1f`.

## Type
- **Hanken Grotesk** for text. **Archivo** for headings and every code, amount and quantity.
- **Every zero is a plain oval.** No slashed or dotted zero, including fallbacks, inputs and the share image. No monospace face anywhere: Archivo's tabular figures line up the columns. Fallbacks are Arial and Helvetica only.
- Amounts use `.num` (lining, tabular). Sentence case. No small uppercase labels, no kicker lines above headings.

## Photographs
- Real, licensed photographs. The list is `lib/credits.ts`; the credits are on `/terms#photos`. Files live in `public/photos` with a content hash in the name, listed in `lib/photos.ts`.
- Three pictures follow the three sample orders and change only when a visitor picks an order. A new picture replaces the old one only after it has decoded; the last choice wins; a failure keeps the current one. The nursery picture is in the server HTML and is the only one loaded early.
- Phones get their own crops and never download the desktop ones.
- A photograph sets the scene. It never stands for a specific size or item. Containers are compared with labelled outlines that say they do not show tree height.
- Never use a picture that hints at what "the purple stuff" is, shows a logo, a readable document or a face, or could be taken for a client.

## Motion
One curve, `cubic-bezier(.22,1,.36,1)`. Press 90 ms, controls 180 ms, a changed row 260 ms, the amber rule travelling from the words to the check 420 ms, photographs 560 ms, the ink check 340 ms. Motion answers something the visitor did. Nothing plays by itself, nothing reveals on scroll, final numbers show at once, and reduced motion removes all of it without removing any information.

## Layout
- 75rem frame, gutters 20 to 40 px, masthead 60 px on phones and 72 px on desktop. Sections alternate which side the picture is on.
- Phones: the check comes straight after the email, then the matched lines, then the total.
- Every control is at least 44 px. Focus is a 3 px green outline. The page works with pictures blocked, and everything except the interactive parts works without JavaScript.

## Pages
How it works follows Dana's one order from email to approval. The nursery page opens on containers. The demo page is mostly controls. Security, privacy and terms are plain reading pages. Pricing reads like a quote. Only the pages that need a picture have one.

## Voice
Short, plain sentences a busy order desk would say. No hype, no invented proof. Agreed copy and prices do not change without the founder.
