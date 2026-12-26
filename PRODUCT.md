# BetterDesk: product truth

BetterDesk is a **new, idea-stage service** for small wholesalers. It has no clients, no finished product and no proven integration. Nothing on the site may say or imply otherwise.

## The offer
BetterDesk turns emailed orders (emails, PDFs, spreadsheets) into prepared entries matched to the wholesaler's own item codes. A person on the wholesaler's team checks and approves every order before it is entered into their system.

- **Who it is for:** wholesalers with 5 to 50 employees that receive 15 or more emailed orders a day. First area: Fremont, Newark, Union City and Hayward, then the wider Bay Area.
- **Price:** $1,500 setup ($750 for the first two clients), then $400 a month. Half of setup upfront, half at go-live. Month to month with 30 days' notice. Up to 1,000 orders a month included. Setup fee refunded in full if the trial misses the accuracy target agreed in writing.
- **Below about 10 orders a day** it probably isn't worth it, and the site says so.

## What can be sold, and what can't yet
| Job | Public status | What the site may show |
|---|---|---|
| Orders | New service, ask about a trial | The price, the demo, the calculator |
| Quotes, with a missed request and a follow-up | Planned | A made-up example on `/workflows` |
| Bills from suppliers | Planned | A made-up example |
| Collections, with a payment check first | Planned | A made-up example |

The $400 covers order entry only. A planned job never gets a price, a date, a waitlist, a switch that looks live or a buy button, and its status stands next to its name and its action everywhere. The statuses live in `lib/workflows/registry.ts`.

## What this website is (Phase 1)
Marketing pages, a demo that runs entirely in the browser on made-up orders, four examples of other office work, a savings calculator, and an inquiry form. It has no login, takes no real orders, accepts no uploads, makes no AI calls and takes no payment.

## Rules that never bend
- No invented customers, testimonials, logos, results, certifications, team members or history.
- Never promise perfect accuracy, fixed savings or a fixed launch time.
- Sample data is fictional and always labelled "Demo with made-up orders."
- The demo never preselects a risky choice and never approves anything by itself. Two emails about one PO are one order: no state of the demo may show 18 boxes as something that will ship.
- Money held on a bill, or still open on an invoice, is never called a saving. No example sends, posts or pays anything, and each one says so.
- Never say the service connects to a named accounting system, and never say such a system can't do something.
- Prices and agreed copy live in `lib/pricing.ts`, `lib/demo/`, `lib/workflows/fixtures.ts` and the page files; change them only on the founder's instruction.
- Founder inputs (domain, name, bio, email, phone, legal name, booking link, mailing address) come only from environment values. Missing ones show as `[FILL IN]` in private drafts and block launch (`npm run release-check`).
- Privacy and terms pages keep their "needs legal review" label until a qualified review is confirmed.

The earlier version of this site described a different product for commercial cleaning contractors. It has been retired and remains only in git history.
