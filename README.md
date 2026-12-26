# BetterDesk website (Phase 1)

Marketing site for BetterDesk, a new service for wholesale distributors: quotes, order entry, supplier bill checks and payment follow-up, one at a time or together. See `PRODUCT.md` for what may and may not be claimed, and `DESIGN.md` for the look.

## Run it
```
npm ci
npm run dev            # http://localhost:3000
```

## Check it
```
npm run typecheck
npm run lint
npm test               # logic: routes, offers, selection, demo, examples, estimates, leaves, inquiry handling
npm run build
npm run test:e2e       # browser tests against the built site (needs Chromium)
npm run test:db        # applies the migrations to a throwaway local Postgres and checks permissions
npm run release-check  # fails until every founder input, legal review and backend value is in place
```

## How it is put together
- `app/` pages. `lib/routes.ts` is the one list of them: the menus, the footer, `/sitemap`, `sitemap.xml` and the tests all read it.
- `lib/services.ts` the four jobs and what is said about each. `lib/selection.ts` which ones a visitor has picked, kept in the address as `?services=quotes,bills`. `lib/pricing.ts` prices, and which choice has one.
- `components/OrderDemo.tsx`, `ScopeBuilder.tsx`, `Savings.tsx`, `Calculator.tsx`, `trades/` and `InquiryForm.tsx` are the interactive parts.
- `components/LeafScene.tsx` with `lib/leaves/` (the gust on the nursery page) and `Story.tsx` (one email becoming one order) are the two pieces that follow the scroll by script, through the one listener in `lib/scroll.ts`. The two boxes in the opening of the home page follow it in the style sheet alone. `Reveals.tsx` lets headings arrive. All of them leave finished content in the HTML.
- `components/workflows/` the four examples on `/workflows`: quotes, orders, bills and collections. Their rules and made-up data are in `lib/workflows/`.
- `lib/demo/` made-up orders, the shared packaging catalog and the demo's rules. `lib/calculator.ts` the order-entry estimate, `lib/estimate.ts` the one for any of the four jobs.
- `lib/inquiry/` validation shared by browser and server, the request handler, and the storage and email adapters.
- `supabase/migrations/` the inquiry tables. **Not applied anywhere yet.** Row security is on with no policies; only the server's service role can call the three functions.

## Before any launch
1. Fill the values named in `.env.example` in the hosting provider's settings (never in a file).
2. Apply the migrations, in order, to a non-production database first and run the checks there.
3. Verify the sending domain with the email provider.
4. Have `/privacy` and `/terms` reviewed, then set `NEXT_PUBLIC_LEGAL_REVIEWED=yes`.
5. `npm run build && npm run release-check` must pass.
6. Previews stay protected and are never indexed; only a production deployment with an approved domain is indexable.

Analytics: the site names five events (`lib/analytics.ts`) but no provider is attached, so nothing is collected until one is chosen and connected.

The folders inside `docs/`, `scripts/*.mjs` except `release-check.mjs`, `BETTERDESK_*` and `run_betterdesk_overnight.py` belong to the earlier cleaning-contractor version and are kept only as history. `docs/design-resources.md`, `design-system.md`, `motion-system.md` and `design-audit.md` are current.

## Pictures
The product pictures are our own. `scripts/studio.py` models the goods, `scripts/sunlight.py` and `scripts/bench.py` light and render them in Blender (`pip install bpy numpy pillow`, no graphics card needed), `scripts/shots.py` turns the results into the files in `public/photos`, the list in `lib/photos.ts` and the leaf positions in `lib/leaves/`, and `scripts/reel.py` packs the film of the opening into `public/film`. The commands are in `docs/motion-system.md`. The only photograph is the founder's portrait.

## Coding skills in this repository
`.claude/skills/` and `.claude/agents/` hold small skill folders and briefs at fixed commits. See `.claude/skills/README.md`. They are not part of the site and never deploy.
