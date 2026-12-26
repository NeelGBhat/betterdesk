# BetterDesk — agent instructions

@AGENTS.md

- **Design source of truth:** `DESIGN.md`, with the values and reasons in `docs/design-system.md` and `docs/motion-system.md`. Read them before any UI change and follow them; don't introduce uppercase micro-labels, colours outside the palette, a third font family, monospace faces, a slashed zero, a theme switch, looping movement or movement beyond what they list. The headline's printed ink is the only gradient on text and always has a solid colour under it.
- **Product truth:** `PRODUCT.md`. No invented customers, metrics, rankings or results; sample data stays fictional and labelled.
- **Offer:** all four jobs can be asked about, alone or in any mix. Only Orders on its own has a published price. Never write a price, a status or a job's name by hand: they come from `lib/pricing.ts` and `lib/services.ts`, and pages from `lib/routes.ts`.
- **Scope:** Phase 1 is a marketing site only. No login, real orders, uploads, AI calls or payments. In `docs/`, the four files `design-resources.md`, `design-system.md`, `motion-system.md` and `design-audit.md` are current. Everything in its subfolders describes retired earlier versions and is history only.
