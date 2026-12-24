# BetterDesk: design

The reader is an owner or office manager aged roughly 40 to 65 who types orders all day. The site should feel like a clear order form from a careful local business: calm, large type, strong contrast, nothing clever.

## Tokens (defined in `app/globals.css`)
- **Paper** `#f8f7f2` page background · **white** sheets for the demo, calculator and form
- **Ink** `#19231e` text · **soft ink** for secondary text (still AA on paper)
- **Brand green** `#124d39` for the primary button, links and the approved mark
- **Check amber** (background `#fff3d1`, border `#a66300`, text `#6b3f00`) only for things a person must check
- **Bad red** only for input errors
- One accent, one warning colour. No gradients, shadows-as-decoration, pills, eyebrows above headings or dark mode.

## Type
- Schibsted Grotesk for everything; Martian Mono for item codes, quantities and money (tabular figures).
- Body 18px. Headings are sentences, not slogans.

## Layout
- `.frame` holds content to a readable width; sections are separated by a rule, not by cards.
- The demo is the one "object" on the page: email on the left, prepared order on the right, stacked on phones.
- Every control is at least 44px tall. No sideways scrolling at 360, 768, 1280 or 1600 pixels.

## Flags
A flag always has three signals: amber colour, the word "Flag" or a plain question, and position next to the line it concerns. Colour is never the only signal.

## Motion
One small moment: a line settling in when resolved and the check mark drawing on approval. Both are removed under `prefers-reduced-motion`.

## Voice
Plain words a wholesaler would use. Say what is true today. "We" for BetterDesk, "your team" for the client.
