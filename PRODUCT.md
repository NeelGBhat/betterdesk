# BetterDesk: product truth

BetterDesk is a **new, idea-stage service** for small wholesalers. It has no clients, no finished product and no proven integration. Nothing on the site may say or imply otherwise.

## The offer
BetterDesk turns emailed orders (emails, PDFs, spreadsheets) into prepared entries matched to the wholesaler's own item codes. A person on the wholesaler's team checks and approves every order before it is entered into their system.

- **Who it is for:** wholesalers with 5 to 50 employees that receive 15 or more emailed orders a day. First area: Fremont, Newark, Union City and Hayward, then the wider Bay Area.
- **Price:** $1,500 setup ($750 for the first two clients), then $400 a month. Half of setup upfront, half at go-live. Month to month with 30 days' notice. Up to 1,000 orders a month included. Setup fee refunded in full if the trial misses the accuracy target agreed in writing.
- **Below about 10 orders a day** it probably isn't worth it, and the site says so.

## What this website is (Phase 1)
Marketing pages, a demo that runs entirely in the browser on made-up orders, a savings calculator, and an inquiry form. It has no login, takes no real orders, accepts no uploads, makes no AI calls and takes no payment.

## Rules that never bend
- No invented customers, testimonials, logos, results, certifications, team members or history.
- Never promise perfect accuracy, fixed savings or a fixed launch time.
- Sample data is fictional and always labelled "Demo with made-up orders."
- The demo never preselects a risky choice and never approves anything by itself.
- Prices and agreed copy live in `lib/pricing.ts`, `lib/demo/fixtures.ts` and the page files; change them only on the founder's instruction.
- Founder inputs (domain, name, bio, email, phone, legal name, booking link, mailing address) come only from environment values. Missing ones show as `[FILL IN]` in private drafts and block launch (`npm run release-check`).
- Privacy and terms pages keep their "needs legal review" label until a qualified review is confirmed.

The earlier version of this site described a different product for commercial cleaning contractors. It was retired on the `phase1-wholesale-site` branch and remains in git history.
