# LicenseLogger.com: Rules for Every AI Builder

Save this file as `AGENTS.md` at the repo root. It applies to every builder working in
`fvarallo5/licenselogger-site` and always wins over a prompt. If a prompt conflicts with
existing code, take the recommended option and note it in the Review Print-Out. If it
conflicts with these rules, follow the rules and list the conflict under "Decisions for Frank".

This repo is the marketing site only: static HTML on GitHub Pages, no build step. Product:
LicenseLogger. Company: UltraForge LLC. The instructor desk is a separate app at
`https://app.licenselogger.com`.

## 1. Hard Rules (Never Break)

- **No secrets in the repo.** No API keys, service-role keys, or form secrets. The browser
  never holds a `service_role` or `sb_secret_` key and never calls Resend, QuickBooks, or any
  paid API directly.
- **Never touch the live Supabase project** (`nqfjudwncistygsmcgrq`). No `supabase link`,
  `db push`, `db pull`, `db dump`, `functions deploy`, or SQL against it. Form-backend work
  belongs in `fvarallo5/license-logger` and uses the local stack only.
- **Never push to `main`** and never force-push. Push only your own branch.
- **Commit only the files you meant to change.** Name them in `git add`. Never `git add -A`,
  `git add .`, or `commit -a`.
- **Merge only when Frank types "merge"**, and only the PR he names. Merging this repo
  publishes `licenselogger.com` (GitHub Pages). That merge is the deploy. Do not deploy any
  other way, and do not merge from a build session.
- **Never change DNS, GitHub Pages settings, or any account** (GoDaddy, Cloudflare, GitHub,
  Supabase, Resend, or anything else).
- **One prompt = one branch = one PR.** Branch name: `grok/<id>-<slug>`. Don't mix prompts
  and don't add work the prompt doesn't ask for. Put ideas under Follow-Ups.
- **`fvarallo5/mileage-tracker` (TrekTrack) is read-only.** Read it for patterns. Never edit it.
- **Stop and ask Frank only** for a product, pricing, legal, or account decision, or after 3
  failed review rounds. Decide everything else yourself, take the recommended option, and list
  it under "Decisions for Frank".

## 2. Brand

Light mode is the default. Do not import UltraForge cobalt or the old blue/amber site.

- Primary **Street-Sign Green `#006B3F`**. Secondary **Reflective White `#FFFFFF`**.
- Hover `#00552F`, soft green `#E6F2EC`, page background `#F4F7F5`, surface `#FFFFFF`,
  ink `#0F1B17`, muted `#55625C`, line `#DCE5E0`.
- Cream, chalk yellow, and lime stay inside mockup illustrations only. Stop-sign red, cone
  orange, and sign yellow never go on text or buttons.
- Do not bring back `#1156C1` or `#F9AD26`.
- Type is **Overpass** (Highway), self-hosted, for headings and body. No Google Fonts request.
  Frank locked this on Dec 25, 2026 (D8). It replaces the Poppins + Geist line in the opening
  of `docs/plans/05-SITE-PLAN.md` for this site.

Logo and icons live in `assets/brand/`.

## 3. Copy and Layout Rules for the Site

From `docs/plans/05-SITE-PLAN.md`. The approved refresh in
`docs/plans/LANDING-UPGRADE-BRIEF.md` keeps these rules.

- **Title Case** for every heading, card title, section subtitle (the short green line under
  each heading), eyebrow, nav and footer link, and FAQ question. Lowercase a, an, the, and,
  or, &, of, to, in, on, for, with, at, by, per unless first. Brand spellings stay exact:
  LicenseLogger, QuickBooks, DMV, PDF, CSV. Keep subtitles to about 12 words. No CSS
  `uppercase` on headings.
- **Sentence case** for body sentences and buttons.
- **Centered:** hero, section headings, subtitles, cards, the state picker, the green band,
  pricing, FAQ, and footer. The hero picture sits under the hero text. Card body text may be
  left-aligned inside a centered card only if it reads better.
- Never use "DMV" as a promise; say "your state's licensing agency". Never Board, Plan, Pay,
  portal, seat (say "staff"), GDL, or QBO. Never state an mph or minimum-distance rule (D7).
  Numbers only if they're true and sourced.
- Home page sells to schools first. Parents and students get `/families`.
- Pricing stays the "Pricing Coming Soon" card until Frank sets numbers (D2).
- "Try the sample school" stays hidden until the desk has a demo mode (D4).
- FAQ leaves out roster-import and QuickBooks claims until Frank says to keep them (D5).
- Footer contact is `support@licenselogger.com` once the forms land (D6). Confirm forwarding
  before the live merge.

## 4. Definition of Done

Local runs are the gate. GitHub Actions may be billing-paused; a green local run counts.

1. `npm run check` passes: `check:html`, `check:links`, `check:a11y`, and `check:seo`.
2. `npm run test:e2e` passes (390 px overflow, hero overlap, forms).
3. `npm run shots` writes 1440 px and 390 px screenshots into `shots/` (gitignored).
4. The Review Print-Out from `docs/plans/LANDING-BUILD-PROMPTS.md` is filled in and pasted
   as the PR description.
5. The diff holds only what the prompt asked for.
6. Stop and wait for Frank's "merge". Do not merge, and do not push to `main`.

`check:seo` checks what is already in the repo. It skips `llms.txt`, the AI-crawler lines in
`robots.txt`, and other files S03 has not added yet. `check:a11y` and the overflow test skip
`/families` until `families.html` exists.
