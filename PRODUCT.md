# BetterDesk: product truth

BetterDesk is a **new, one-person service** for wholesale distributors. It has no clients, no finished product and no proven integration. Nothing on the site may say or imply otherwise.

## The offer
Four jobs a distributor can ask BetterDesk to set up: one, any mix, or all of them. In each, BetterDesk prepares the work and a person on the distributor's team decides.

| Job | What arrives | What a person decides | Price on the site |
|---|---|---|---|
| Quotes | An email asking for a price | Who answers, at what price, and what can be promised | Quoted after we check volume and system |
| Orders | An order in an email, PDF or spreadsheet | Every order and every change, before it is entered | $400 a month after a $1,500 setup |
| Bills | A supplier's bill, the purchase order and the receiving slips | Whether the bill is right | Quoted after we check volume and system |
| Collections | An open invoice and what the customer last said | Whether to send a reminder | Quoted after we check volume and system |

- **Who it is for:** wholesale distributors with 5 to 50 employees, in any trade. First area: Fremont, Newark, Union City and Hayward, then the wider Bay Area.
- **The one published price is for Orders on its own:** $1,500 setup ($750 for the first two clients), half upfront and half at go-live, then $400 a month starting the month after go-live. Month to month with 30 days' notice. Up to 1,000 orders a month included. The setup fee is refunded in full if the trial misses the accuracy target agreed in writing. Custom reports and extra systems are quoted separately.
- **Everything else is quoted**, including Orders together with another job. `priceFor()` in `lib/pricing.ts` decides, and it returns a price for one case only. No sum, no "from", no bundle saving, and an unknown price is never zero.
- **Below about 10 orders a day** order entry probably isn't worth it, and the site says so.

A job can be asked about before any part of it is built. So the site says what we would set up, shows made-up examples, and never says that a job is running, connected or proven. It doesn't say "planned", "coming soon", "beta" or "live" either.

## What this website is (Phase 1)
24 pages, listed once in `lib/routes.ts`. A demo and four examples that run entirely in the browser on made-up data, a savings estimate, and an inquiry form. It has no login, takes no real orders, accepts no uploads, makes no AI calls and takes no payment.

## Rules that never bend
- No invented customers, testimonials, logos, results, certifications, team members or history.
- Never promise perfect accuracy, fixed savings or a fixed launch time.
- Sample data is fictional and labelled where it stands: "Demo with made-up orders." or "Example with made-up data."
- The demo never preselects a risky choice and never approves anything by itself. Two emails about one PO are one order: no state of the demo may show 18 boxes as something that will ship.
- Money held on a bill, or still open on an invoice, is never called a saving. No example sends, posts or pays anything, and each one says so.
- Never say the service connects to a named accounting system, and never say such a system can't do something. No competitor names and no industry statistics.
- Somebody who asks about Bills is never asked how many orders they get.
- The numbers on `/savings` belong to the visitor. No fee is filled in for the three quoted jobs, and a job without all four numbers is left out of the total and named.
- Prices and agreed copy live in `lib/pricing.ts`, `lib/services.ts`, `lib/products.ts`, `lib/demo/`, `lib/workflows/fixtures.ts` and the page files; change them only on the founder's instruction.
- Founder inputs (domain, name, bio, email, phone, legal name, booking link, mailing address) come only from environment values. Missing ones show as `[FILL IN]` in private drafts and block launch (`npm run release-check`).
- Privacy and terms pages keep their "needs legal review" label until a qualified review is confirmed.

The earlier version of this site described a different product for commercial cleaning contractors. It has been retired and remains only in git history.
