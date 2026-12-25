# LicenseLogger Landing Page Refresh: Build Prompts (Street-Sign Green, Option A)

Dec 25, 2026 · written for Frank's review · nothing built, merged, deployed or sent to @LicenseLogger yet.
Source: `/workspace/licenselogger-landing-upgrade-brief.md` (Option A brief + Frank's locked decisions), `05-SITE-PLAN.md` (original S00–S05), and the repo rules in `AGENTS.md`.
Checked against GitHub on Dec 25, 2026: `fvarallo5/license-logger` `main` is `e8338c6` (PR #50); no open PRs; backend numbering ends at B15, so **B16 is free**. `fvarallo5/licenselogger-site` `main` is `48749ab` (Oct 18, 2026); no branches or PRs, so S00–S05 have not started.

This file upgrades the original S00–S05. It keeps every decision in `05-SITE-PLAN.md` and adds Frank's locked choices: self-hosted Supabase + Resend form backend (D3), Overpass (D8), `support@licenselogger.com` (D6), plus the SEO and AI-search pass.

## Summary

| Order | ID | Repo | Title | Risk | Waits for | Branch |
|---|---|---|---|---|---|---|
| 1 | B16 | `fvarallo5/license-logger` | Marketing Lead Intake: `marketing_leads` Table and `marketing-leads` Edge Function | High | — (local stack only) | `grok/b16-marketing-leads` |
| 2 | S00 | `fvarallo5/licenselogger-site` | Rules, Plan, Brief and Brand Files in the Site Repo | Low | — | `grok/s00-site-rules` |
| 3 | S01 | `fvarallo5/licenselogger-site` | Street-Sign Green Brand: Tokens, Overpass, Logo, Icons, OG Image, Motion Rules | Low | S00 | `grok/s01-site-brand` |
| 4 | S02 | `fvarallo5/licenselogger-site` | New Schools-First Home Page with Hero Product Showcase | Low | S01 | `grok/s02-home` |
| 5 | S03 | `fvarallo5/licenselogger-site` | Families Page, Pricing Coming Soon, and SEO / AI-Search Pass | Low | S02 | `grok/s03-families-pricing` |
| 6 | S04 | `fvarallo5/licenselogger-site` | Working Demo and Waitlist Forms on the B16 Backend | Medium | S03 | `grok/s04-forms` |
| 7 | S05 | `fvarallo5/licenselogger-site` | Real Seed-Data Screenshots, Proof Slot and Final QA | Low | S04 (F05–F09 already merged) | `grok/s05-proof` |

The two tracks are independent until go-live. B16 can run in parallel with S00–S03. S04 builds and tests against a mocked endpoint that follows the B16 contract written in this file, so S04 does not have to wait for the B16 PR to merge. Only the live wiring needs B16 deployed, and that waits for Frank.

**Gates (both tracks):**
- B16: local Supabase stack only. Never link, push, dump or run SQL against live `nqfjudwncistygsmcgrq`, and never deploy `marketing-leads`. Applying the migration and deploying the function live happen later, only after Frank's OK.
- S00–S05: PRs only. Merging to `main` in `licenselogger-site` publishes `licenselogger.com`, so never merge, never push to `main`, and never change DNS or Pages settings. Frank reviews the PR screenshots and types "merge".
- Before the final site merge, confirm `support@licenselogger.com` forwarding is live (D6). Analytics stays off (Frank has not asked for it).
- Until GitHub Actions billing resets on Dec 27, 2026, passing local checks count as green.

## How to Run with fresh-session-queue.sh

The queue script takes **one kickoff per run**: it uses the first code fence after the first heading that mentions "Kickoff". This file has two kickoffs, so **always pass `--kickoff-file`** and run each repo as its own queue. The site PRs cannot merge before Frank's OK, so the site queue needs `--stack` to start each brief from the previous brief's branch.

```bash
# one-time: save each session-start text below to its own file (copy the text inside the fence)
#   /workspace/ll-landing-prompts/backend-session.txt
#   /workspace/ll-landing-prompts/site-session.txt

Q=/workspace/licenselogger-plan/fresh-session-queue.sh
P=/workspace/licenselogger-landing-build-prompts.md

# Track 1 (backend), dry run first
$Q --plan $P --repo <license-logger checkout> --kickoff-file /workspace/ll-landing-prompts/backend-session.txt --builder claude --dry-run B16
$Q --plan $P --repo <license-logger checkout> --kickoff-file /workspace/ll-landing-prompts/backend-session.txt --builder claude B16

# Track 2 (site), dry run first; --stack because merges wait for Frank
$Q --plan $P --repo <licenselogger-site checkout> --kickoff-file /workspace/ll-landing-prompts/site-session.txt --builder claude --stack --dry-run S00 S01 S02 S03 S04 S05
$Q --plan $P --repo <licenselogger-site checkout> --kickoff-file /workspace/ll-landing-prompts/site-session.txt --builder claude --stack S00 S01 S02 S03 S04 S05
```

Never add `--auto-merge` to the site queue. Without `--kickoff-file`, a run of this file would pick up the site kickoff (it comes first) for B16 as well.

### Kickoff text: site repo (`fvarallo5/licenselogger-site`)

```text
You are rebuilding the LicenseLogger marketing website. Repo: fvarallo5/licenselogger-site
(static HTML on GitHub Pages, no build step). Read AGENTS.md at the repo root first; it wins
over this prompt (S00 adds it if it is missing). Read docs/plans/05-SITE-PLAN.md for the target
page and copy rules, and docs/plans/LANDING-UPGRADE-BRIEF.md for the approved Option A refresh
and Frank's locked decisions. Work only on the prompt below, on its own branch. Never push to
main, never merge, never change DNS, GitHub Pages settings or any account: merging this repo
publishes licenselogger.com live, and only Frank's "merge" allows it. Brand: Street-Sign Green
#006B3F and Reflective White #FFFFFF, light mode, self-hosted Overpass. When done, run the checks
in AGENTS.md (npm run check plus the Playwright checks the prompt lists), push your branch, open
a PR with 1440 px and 390 px screenshots, and print the Review Print-Out, filled in, as your
final message and as the PR description.
```

### Session start text: backend repo (`fvarallo5/license-logger`)

Save this as the backend `--kickoff-file`. Its heading avoids the word the queue searches for, so the site kickoff stays the file default.

```text
You are building the LicenseLogger backend. Repo: fvarallo5/license-logger.
Read AGENTS.md at the repo root first; it wins over this prompt. Work only on the prompt below,
on its own branch from an up-to-date main. Use only the local Supabase stack (supabase start,
supabase db reset, supabase test db, supabase functions serve). Never link, push, dump or run SQL
against the live project nqfjudwncistygsmcgrq, never deploy any Edge Function, never set live
secrets, never merge. Every migration gets a plans/<name>-dryrun.sql and pgTAP tests. When done,
run every check in AGENTS.md §6, push your branch, open a PR, and print the Review Print-Out from
docs/plans/03-FRONTEND-PLAN.md, filled in, as your final message and as the PR description.
```

## Locked Decisions These Prompts Apply

- **D1** Home page sells to schools first; parents and students get `/families`.
- **D2** Pricing is one "Pricing Coming Soon" card until Frank sets numbers.
- **D3** Form backend is our own Supabase Edge Function `marketing-leads` + `public.marketing_leads` + Resend (B16). No Formspree, no Tally.
- **D4** "Try the sample school" stays hidden.
- **D5** FAQ leaves out roster-import and QuickBooks claims.
- **D6** Footer contact is `support@licenselogger.com`; confirm forwarding before the live merge.
- **D7** Every minute counts; never state an mph or minimum-distance rule.
- **D8** Overpass (Highway), self-hosted.

### Shared Endpoint Contract for B16 and S04

Endpoint: `POST <SUPABASE_URL>/functions/v1/marketing-leads` with `Content-Type: application/json`. `verify_jwt = false` (public form). No secret and no service key in the browser.

Request JSON (generic so other UltraForge sites can reuse it):

```json
{
  "site": "licenselogger",
  "kind": "school_demo",
  "email": "owner@example.com",
  "name": "Jordan Lee",
  "organization": "Lee Driving School",
  "region": "TX",
  "phone": "555-0100",
  "details": { "instructor_count": 4 },
  "notes": "",
  "source_url": "https://licenselogger.com/",
  "company_website": ""
}
```

- `kind`: `school_demo` or `student_waitlist` for LicenseLogger. Other sites may add kinds later through the allowlist.
- `school_demo` requires `name`, `organization` (school name), `region` (state code from `states.json`) and `email`; `phone` and `details.instructor_count` are optional.
- `student_waitlist` requires only `email`.
- `company_website` is the honeypot. People never see it; if it is filled, the function returns the normal success response and saves nothing.
- `site` selects the allowed origins and the notification recipient.

Responses (JSON):
- `200 {"ok": true}` saved (or honeypot quietly dropped).
- `400 {"ok": false, "error": "invalid", "fields": ["email"]}` validation failed.
- `403 {"ok": false, "error": "forbidden_origin"}` origin not allowed.
- `413 {"ok": false, "error": "too_large"}`.
- `429 {"ok": false, "error": "rate_limited"}`.
- `500 {"ok": false, "error": "server_error"}` unexpected failure. A saved lead whose email alert fails still returns `200`.

CORS: reflect the request origin only when it is on that site's allowlist; never `*`. Answer `OPTIONS` preflight.

---

## B16 Marketing Lead Intake: marketing_leads Table and marketing-leads Edge Function · branch `grok/b16-marketing-leads`

Risk: High (public unauthenticated endpoint that stores names and emails)
Waits for: nothing
Goal: licenselogger.com can collect school demo requests and student waitlist sign-ups through our own $0 endpoint, store them safely, and email Frank, with a clean contract other UltraForge sites can reuse.
Context: Frank locked D3 on Dec 25, 2026: build our own form backend on LicenseLogger's existing Supabase project instead of Formspree or Tally. Reuse the existing shared helpers in `supabase/functions/_shared/`: `http.ts` (CORS helpers), `validate.ts` (`readJsonLimited`, `asEmail`, `requireMethod`), `email.ts` (`sendEmail`, `escapeHtml`), `env.ts`, `rate_limit.ts`. `private.too_many_attempts` is keyed on `auth.uid()`, so it does not fit anonymous visitors.
Contract (the endpoint both B16 and S04 follow):

Endpoint: `POST <SUPABASE_URL>/functions/v1/marketing-leads` with `Content-Type: application/json`. `verify_jwt = false` (public form). No secret and no service key in the browser.

Request JSON (generic so other UltraForge sites can reuse it):

```json
{
  "site": "licenselogger",
  "kind": "school_demo",
  "email": "owner@example.com",
  "name": "Jordan Lee",
  "organization": "Lee Driving School",
  "region": "TX",
  "phone": "555-0100",
  "details": { "instructor_count": 4 },
  "notes": "",
  "source_url": "https://licenselogger.com/",
  "company_website": ""
}
```

- `kind`: `school_demo` or `student_waitlist` for LicenseLogger. Other sites may add kinds later through the allowlist.
- `school_demo` requires `name`, `organization` (school name), `region` (state code from `states.json`) and `email`; `phone` and `details.instructor_count` are optional.
- `student_waitlist` requires only `email`.
- `company_website` is the honeypot. People never see it; if it is filled, the function returns the normal success response and saves nothing.
- `site` selects the allowed origins and the notification recipient.

Responses (JSON):
- `200 {"ok": true}` saved (or honeypot quietly dropped).
- `400 {"ok": false, "error": "invalid", "fields": ["email"]}` validation failed.
- `403 {"ok": false, "error": "forbidden_origin"}` origin not allowed.
- `413 {"ok": false, "error": "too_large"}`.
- `429 {"ok": false, "error": "rate_limited"}`.
- `500 {"ok": false, "error": "server_error"}` unexpected failure. A saved lead whose email alert fails still returns `200`.

CORS: reflect the request origin only when it is on that site's allowlist; never `*`. Answer `OPTIONS` preflight.
Build:
1. Migration `supabase/migrations/<timestamp>_marketing_leads.sql`, additive only:
   - `public.marketing_leads`: `id uuid primary key default gen_random_uuid()`, `site text not null` (check: lowercase slug, 1–40 chars), `kind text not null` (check: lowercase slug, 1–40 chars), `email text not null` (check: length 3–254 and contains `@`), `name text`, `organization text`, `region text`, `phone text`, `notes text`, `details jsonb not null default '{}'::jsonb`, `source_url text`, `notified_at timestamptz`, `created_at` and `updated_at` with the shared `private.touch_updated_at()` trigger. Length checks on every text column (for example name/organization/region/phone ≤ 200, notes ≤ 2000, source_url ≤ 500).
   - RLS enabled **and forced**. No policies for `anon` or `authenticated`. `revoke all on public.marketing_leads from public, anon, authenticated;`. Only `service_role` reads or writes it (it bypasses RLS). No public RPC reads it.
   - Rate limiting: `private.marketing_lead_attempts` (`ip_hash text`, `site text`, `at timestamptz default now()`), in `private`, RLS forced, no grants to `anon`/`authenticated`. Store a SHA-256 hash of the client IP with a server-side salt, never the raw IP. Add `public.marketing_lead_rate_check(p_ip_hash text, p_site text, p_limit int, p_window interval)` (security definer, `search_path = ''`) that records the attempt, deletes that key's rows older than the window, and returns whether the limit is exceeded. `revoke all` from `public, anon, authenticated`; `grant execute` to `service_role` only. Default limit: 5 per IP hash per site per 10 minutes.
   - Index on `(site, created_at desc)` and on `(ip_hash, at)`.
2. `plans/marketing-leads-dryrun.sql`: header listing what it creates and drops, `begin;`, the migration exactly, catalog queries showing the table, RLS flags, grants and function privileges, then `rollback;`.
3. pgTAP `supabase/tests/database/23_marketing_leads.test.sql`:
   - `anon` cannot select, insert, update or delete `marketing_leads`.
   - `authenticated` (a school owner and a family user) cannot select, insert, update or delete it.
   - `service_role` can insert and select.
   - RLS is enabled and forced on both new tables.
   - `anon` and `authenticated` cannot execute `public.marketing_lead_rate_check`; `service_role` can; the limit trips after the configured count and resets after the window.
   - Check constraints reject a bad email, an over-long name and a bad `kind` slug.
4. Edge Function `supabase/functions/marketing-leads/index.ts`, implementing the contract above exactly:
   - `supabase/config.toml`: `[functions.marketing-leads]` with `verify_jwt = false`.
   - Allow only `POST` and `OPTIONS`. Limit the body (about 8 KB) with `readJsonLimited`.
   - Site config in one place (for example `sites.ts`): `licenselogger` → kinds `school_demo`, `student_waitlist`; allowed origins `https://licenselogger.com`, `https://www.licenselogger.com`, `http://localhost:3000`, `http://localhost:4173`, `http://localhost:8080`, `http://127.0.0.1:3000`, `http://127.0.0.1:4173`, `http://127.0.0.1:8080`; notify recipient from env `MARKETING_LEADS_NOTIFY_TO`. Adding another UltraForge site later means adding one entry, not new code. An optional env `MARKETING_LEADS_EXTRA_ORIGINS` (comma list) may add origins; `*` is never honored.
   - Reject a missing or unlisted `Origin` with 403. Reject an unknown `site` or a `kind` not allowed for that site with 400.
   - Honeypot: non-empty `company_website` → return `200 {"ok": true}`, save nothing, send nothing.
   - Validate and trim: email via `asEmail`; required fields per kind; `details` must be a small plain object (reject arrays, depth over 2, or over 1 KB); `details.instructor_count` an integer 0–500 when present; `source_url` must be an `http(s)` URL when present. Strip control characters.
   - Rate limit per IP hash (client IP from `cf-connecting-ip`, else the first `x-forwarded-for` hop) through `marketing_lead_rate_check`, using the service-role client. Over the limit → 429.
   - Insert with the service-role client. Then send one Resend notification through `_shared/email.ts` `sendEmail` (idempotency key = lead id) to `MARKETING_LEADS_NOTIFY_TO`, `reply_to` the lead's email if the helper supports it (otherwise put it in the body), subject like "New LicenseLogger school demo request". Escape every lead field in the HTML. If the email fails or `RESEND_API_KEY`/`MARKETING_LEADS_NOTIFY_TO` is unset, keep the saved lead, leave `notified_at` null, log the failure without lead data, and still return 200. Set `notified_at` on success.
   - Never log names, emails, phone numbers or raw IPs.
5. `supabase/functions/.env.example`: add placeholders `MARKETING_LEADS_NOTIFY_TO=`, `MARKETING_LEADS_IP_SALT=`, `MARKETING_LEADS_EXTRA_ORIGINS=`. No real values.
6. Deno tests `supabase/functions/marketing-leads/*_test.ts` with a stubbed database client and a stubbed Resend sender (inject them; no network): valid `school_demo` saves and sends one email; valid `student_waitlist` with only email works; missing required field → 400 with `fields`; bad email → 400; unknown site/kind → 400; disallowed or missing origin → 403 and no CORS header; allowed origin is reflected, never `*`; preflight → ok; honeypot filled → 200 and no insert and no email; over rate limit → 429; oversized body → 413; Resend failure → lead kept, 200; GET → 405.
7. Regenerate `apps/dashboard/src/lib/database.types.ts` with `supabase gen types typescript --local`. The desk UI does not change.
8. PR description: add a short "Go-live steps (later, after Frank's OK)" list: apply the migration, deploy `marketing-leads`, set `MARKETING_LEADS_NOTIFY_TO`, `MARKETING_LEADS_IP_SALT`, and confirm `RESEND_API_KEY` and that the sending domain is verified in Resend. Do not perform any of them. Note the open question of which inbox receives alerts.
Out of scope: any desk screen for reading leads, retention/deletion jobs, analytics, changes to other functions' CORS (`LL_ALLOWED_ORIGINS` stays as it is).
Acceptance checks:
- [ ] `supabase db reset && supabase test db` passes, including `23_marketing_leads.test.sql`
- [ ] Dry-run file exists, runs and rolls back on the local database
- [ ] `deno check`, `deno lint` and `deno test` pass in `supabase/functions`, with the marketing-leads tests listed above
- [ ] Local smoke test with `supabase functions serve marketing-leads`: a curl POST from origin `http://localhost:4173` saves one row (show the row count), a disallowed origin gets 403, the honeypot saves nothing
- [ ] `anon` and `authenticated` have no access to `public.marketing_leads` (pgTAP output)
- [ ] No command touched live `nqfjudwncistygsmcgrq`; nothing deployed; no secrets committed
- [ ] `npm run ci` passes in `apps/dashboard` (regenerated types)

---

## S00 Rules, Plan, Brief and Brand Files in the Site Repo · branch `grok/s00-site-rules`

Risk: Low
Waits for: nothing
Goal: the site repo has its own rules file, the plan, the approved upgrade brief and the brand files every later prompt uses, plus the local check scripts.
Build:
1. `AGENTS.md` at the root: the Hard Rules from the LicenseLogger `00-AGENTS.md` §1 that apply here (no secrets, never push to `main`, never force-push, name files in `git add`, merge only when Frank types "merge"), plus: merging deploys the live site; never change DNS or Pages settings; brand rules (Street-Sign Green `#006B3F`, Reflective White `#FFFFFF`, light mode, Overpass); the copy and layout rules from `05-SITE-PLAN.md` "Copy and layout rules for the site"; Definition of Done = the checks in step 5.
2. `docs/plans/05-SITE-PLAN.md` (the original site plan), `docs/plans/LANDING-UPGRADE-BRIEF.md` (the approved Option A brief with the locked decisions), this prompts file as `docs/plans/LANDING-BUILD-PROMPTS.md`, and `docs/plans/mockups/` (exported PNGs of the "LicenseLogger landing page rebrand" canvas, if available). Sources on the box: `/workspace/licenselogger-plan/extracted/licenselogger/05-SITE-PLAN.md`, `/workspace/licenselogger-landing-upgrade-brief.md`, `/workspace/licenselogger-landing-build-prompts.md`, `/workspace/licenselogger-plan/extracted/licenselogger/brand/` and `mockups/`. If a source file is not on the machine you are building on, print `Blocked:` naming it instead of writing it from memory.
3. `assets/brand/`: every SVG and PNG from the plan package's `brand/` folder.
4. `package.json` (dev only, not served) with scripts: `check:html` (`html-validate` on every `.html`), `check:links` (`linkinator` against a local static server), `check:a11y` (axe on `/` and `/families` at 1440 and 390), `check:seo` (a small Node script asserting: no `noindex` in any HTML or header file, canonical on `/` is `https://licenselogger.com/`, `robots.txt` lists the AI crawlers once S03 adds them, `sitemap.xml` and `llms.txt` exist once S03 adds them, every JSON-LD block parses), `test:e2e` (Playwright: 390 px overflow, hero overlap, forms), `shots` (Playwright screenshots of every page at 1440 and 390 into `shots/`, gitignored). `npm run check` runs `check:html`, `check:links`, `check:a11y` and `check:seo`. Until S03 lands, `check:seo` only checks what exists and skips files not yet added.
5. `.github/workflows/check.yml`: `npm ci && npm run check && npm run test:e2e && npm run shots` on PRs, uploads `shots/` as an artifact. (Actions may be billing-paused; local runs are the gate.)
6. README: fix the DNS table to say where `app` is really served; if unsure, list it under "Decisions for Frank" and don't guess. Fixes W15.
Acceptance checks:
- [ ] `npm run check` passes on the current site (fix only what blocks it, list the rest)
- [ ] CI workflow file is valid; screenshots at 1440 and 390 are produced locally
- [ ] No served file changed except README

## S01 Street-Sign Green Brand: Tokens, Overpass, Logo, Icons, OG Image, Motion Rules · branch `grok/s01-site-brand`

Risk: Low
Waits for: S00
Goal: the current page wears the new Street-Sign Green brand before its content changes, so the brand PR is easy to review on its own.
Build:
1. `site.css` `:root`: replace the palette with `--brand:#006B3F; --brand-hover:#00552F; --brand-soft:#E6F2EC; --bg:#F4F7F5; --surface:#FFFFFF; --ink:#0F1B17; --muted:#55625C; --line:#DCE5E0`. Remove `--accent` amber and `--primary` blue. Every color in `site.css`, inline styles and SVGs (`#1156C1`, `#027e47`, `#f9ad26`, `#dbe2e9`) goes through a token. Light mode is the default. Fixes W02.
2. Illustration-only colors as tokens used nowhere else: chalkboard chalk `#F6E27A`, school-crossing lime `#C8DC2B`, sign yellow `#F6C21C`, plus cream. Stop-sign red, cone orange and sign yellow never go on text or buttons. Do not use UltraForge cobalt `#1D63D8` or a dark photo hero.
3. Fonts (D8 locked): **Overpass** 400/600/800 for headings and body, self-hosted latin woff2 from `@fontsource/overpass`, copied into `assets/fonts/` with the OFL licence file. No Google Fonts call. `font-display: swap`.
4. Remove the noise overlay and radial gradients (`body::before`, `body::after`). Fixes W16.
5. Header logo: `assets/brand/logo-on-light.svg` (height 52). Green bands use `logo-on-green.svg`.
6. `<head>` on every page: favicon `assets/brand/favicon.svg` + `icon-32.png`, `apple-touch-icon` `icon-180.png`, `theme-color #006B3F`, a `site.webmanifest` with the 192/512 and maskable icons. Delete `assets/logo.svg`. Fixes W13.
7. `og.html` in the new brand (white left, green right with the logo on green, headline "Every lesson, every practice drive, every signature. One record per student."), re-render `assets/og.png` at 1200×630 with Playwright.
8. Buttons: primary green fill, secondary white with green border. Focus ring 3 px `#006B3F` at 2 px offset.
9. Card and motion rules for later prompts: one card style (same radius, 1 px `--line` border, consistent padding and gap). Motion utilities: `.reveal` gentle rise-and-fade as a section enters (IntersectionObserver in `site.js`, runs once, content visible without JS), and `.lift` small hover lift on cards. Both are disabled inside `@media (prefers-reduced-motion: reduce)`. No autoplay carousel, no background video, no drifting glows.
Acceptance checks:
- [ ] `grep -niE "1156c1|f9ad26|027e47|1d63d8" *.html *.css *.js` finds nothing
- [ ] `grep -niE "fonts.googleapis|fonts.gstatic" *.html *.css` finds nothing
- [ ] Every text/background pair passes 4.5:1 (axe)
- [ ] With reduced motion emulated in Playwright, no element has a transition or animation running
- [ ] Before/after screenshots at 1440 and 390 in the PR

## S02 New Schools-First Home Page with Hero Product Showcase · branch `grok/s02-home`

Risk: Low
Waits for: S01
Goal: `/` sells LicenseLogger to driving schools with one next step, in plain words, matching the "Home page (schools)" artboard of the mockup, with a stronger product showcase in the hero.
Context: findings W01, W03, W06 to W11. Section list and copy: `05-SITE-PLAN.md` "Home page (`/`), top to bottom"; the mockup has the exact words.
Build:
1. Rewrite `index.html` with the 11 sections in the plan table, in that order, with the mockup's copy, following the copy and layout rules: Title Case headings, card titles, subtitles, eyebrows, nav links, footer links and FAQ questions; sentence case body and buttons; everything centered. No CSS `uppercase` on headings. `<title>` and `og:title`: "LicenseLogger: Driving School Software with Every Student's Hours on One Record". Meta description from the hero lead.
2. Header: logo on light, How It Works · The Desk · Pricing · For Families, Sign in, **Book a Demo**.
3. Hero: eyebrow "Software for Driving Schools"; H1 "Every lesson, every practice drive, every signature. One record per student."; lead; **Book a 20-minute demo** + See how it works; "Hour rules for all 50 states and DC". Hero product showcase under the centered hero text: the HTML/CSS picture with the Today card beside the phone hours card ("Maya's hours, 21 of 30 h"), side by side, never overlapping; under 900 px the phone card hides. Mark the picture slot so S05 can swap in the real Today screenshot. Fixes W09, W11.
4. Illustrations as inline SVG copied from the mockup: "How It Works" is a green chalkboard (wood frame, self-hosted Cabin Sketch headings and Caveat chalk handwriting, dashed chalk route with a car); each of the six desk cards has a road-sign icon (Today street-name blade, Schedule yellow diamond with a clock, Students school-crossing sign, Sign-Offs stop sign reading SIGN, Money green shield with $, Cars & Lots blue P sign and a traffic cone). Signs are `aria-hidden`. Desk cards are named exactly Today, Schedule, Students, Sign-Offs, Money, Cars & Lots, and each gets an empty screenshot slot for S05.
5. Problem ("Today a student's hours live in three places." Paper logs · Family apps · Office tools), How It Works (1 The Student Drives · 2 The Right Adult Signs · 3 You See Who's Ready).
6. State section: keep `states.json`; three numbers (practice hours, night hours, months on permit) and one plain sentence built from the state's fields; "confirm with your state's licensing agency". Remove the fake 12.4 h ring and the `Math.min(0.35…)` code. Keep the `<select>`; default to Texas. Fixes W10.
7. Green band "Every Hour Has a Drive Behind It" / "Time, Miles, Skills and Signature on Every Drive": every minute behind the wheel counts, parking practice included; skills picked in a tap; night window; practice and lessons kept apart; it isn't a state filing (D7).
8. Words: remove every use of Board, Plan, Pay, portal, seat(s), GDL, QBO, "honesty gate", "DMV can trust". Never promise DMV trust; say "your state's licensing agency". Remove the "Sitting in a parking lot does not count" section, the "15 mph" stat and FAQ "How do hours count?"; state no mph or minimum-distance rule anywhere (D7). Fixes W01, W07, W08.
9. CTAs: every "Book a demo" goes to `#demo` (the closing band) until S04 adds the form; "Sign in" goes to `https://app.licenselogger.com`; hide "Try the sample school" (D4). "For families" goes to `/families.html` (stub until S03).
10. Pricing section placeholder kept for S03. FAQ: the mockup's questions minus import and QuickBooks claims (D5). Closing band: logo on green, "See your school day on LicenseLogger.", Book a demo. Footer: For Families · Sign In · Privacy · Terms · Contact, © UltraForge LLC.
11. Apply the S01 card rhythm and the `.reveal` / `.lift` motion.
12. Phone: at 390 px the H1, lead and "Book a demo" fit in the first 844 px.
13. `site.js`: keep the nav toggle; delete the Accept-chip demo; add the reveal observer.
14. Keep the page fully static HTML with a self-referencing canonical `https://licenselogger.com/` and no `noindex`.
Acceptance checks:
- [ ] `grep -niE "board|plan, |portal|seat|GDL|QBO|honesty gate|DMV can trust|mph" index.html` finds nothing (check each hit by hand)
- [ ] `grep -niE "sample school" index.html` finds no visible button
- [ ] At 390 px the H1, lead and "Book a demo" are all above 844 px (Playwright assertion)
- [ ] Hero picture has no overlap at 1024, 1280, 1440 (Playwright bounding-box check)
- [ ] 390 px: `scrollWidth <= clientWidth` on `/`
- [ ] axe clean at 1440 and 390; `npm run check` passes
- [ ] Screenshots at 1440 and 390 beside the mockup in the PR

## S03 Families Page, Pricing Coming Soon, and SEO / AI-Search Pass · branch `grok/s03-families-pricing`

Risk: Low
Waits for: S02
Goal: parents and students have their own page, schools see the pricing card, and both public pages meet the SEO and AI-search launch standards.
Build:
1. `families.html` from the "Families page" artboard, calm and parent-friendly: hero "Your driving school uses LicenseLogger. Here's what that means for you." → **Sign in with your invite** (`https://app.licenselogger.com/family`) + "I don't have an invite". Four cards matching the family shell (Hours, Sign Drives, Lessons, Billing & Documents) with the road-sign icons. "No invite yet?" card and a student-app waitlist spot (a `mailto:` is allowed only until S04 replaces it). Serve it at `/families` (GitHub Pages serves `families.html` there). `<title>` and description written for families. Own self-referencing canonical `https://licenselogger.com/families` and matching `og:url`.
2. Pricing section on `/`: "Priced for a School, Not per Download", "Families and Students Never Pay", and one card with the traffic cone, "Pricing Coming Soon" and a Book a demo button (D2). No prices, no placeholders. Leave `<!-- pricing: replace with plan cards when D2 is set -->`.
3. Nav "For Families" and footer link to `/families`.
4. `robots.txt`: keep `User-agent: *` / `Allow: /`, add explicit allow groups for `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `PerplexityBot`, `Google-Extended` and `Applebot-Extended`, and keep `Sitemap: https://licenselogger.com/sitemap.xml`.
5. `sitemap.xml`: `https://licenselogger.com/`, `https://licenselogger.com/families`, `https://licenselogger.com/privacy.html`, `https://licenselogger.com/terms.html`.
6. `llms.txt` at the site root, plain style like `trektrack.pro/llms.txt`: what LicenseLogger is, who it is for (driving schools first; families through a school invite), key facts (every minute counts, time, miles, skills and signature on every drive, hour rules for all 50 states and DC, families and students never pay), and links to `/`, `/families`, privacy and terms. No DMV trust claim, no prices, no invented customer names.
7. JSON-LD on `/`: `Organization` (LicenseLogger, operated by UltraForge LLC, url `https://licenselogger.com/`, logo), `SoftwareApplication` (name, application category `BusinessApplication`, description matching the page, url; no `offers`, no aggregate rating), `FAQPage` containing only the FAQ questions and answers visible on the page. `/families` gets `Organization` only if useful, and no FAQ.
8. No `noindex` meta or header anywhere public. Canonicals and OG URLs always use `https://licenselogger.com`, never a preview or branch URL.
9. Extend `check:seo` so it now asserts all of steps 4–8.
Acceptance checks:
- [ ] `/families` loads, axe clean, linked from nav and footer, canonical `https://licenselogger.com/families`
- [ ] Pricing shows "Pricing Coming Soon" and no `[YOUR PRICE]` text anywhere
- [ ] `grep -rniE "noindex" *.html` finds nothing
- [ ] `robots.txt` names all seven AI crawlers and the sitemap; `sitemap.xml` lists `/families`; `llms.txt` exists
- [ ] Every JSON-LD block parses as JSON, and FAQPage entries match the visible FAQ text
- [ ] `npm run check` passes; 390 px `scrollWidth <= clientWidth` on `/` and `/families`
- [ ] Screenshots at 1440 and 390

## S04 Working Demo and Waitlist Forms on the B16 Backend · branch `grok/s04-forms`

Risk: Medium (collects names and emails)
Waits for: S03 (uses the shared endpoint contract in this file; the backend PR does not need to be merged, because tests use a mock)
Goal: "Book a demo" and the student waitlist collect requests without a mail client, through our own `marketing-leads` endpoint.
Contract (the B16 `marketing-leads` endpoint):

Endpoint: `POST <SUPABASE_URL>/functions/v1/marketing-leads` with `Content-Type: application/json`. `verify_jwt = false` (public form). No secret and no service key in the browser.

Request JSON (generic so other UltraForge sites can reuse it):

```json
{
  "site": "licenselogger",
  "kind": "school_demo",
  "email": "owner@example.com",
  "name": "Jordan Lee",
  "organization": "Lee Driving School",
  "region": "TX",
  "phone": "555-0100",
  "details": { "instructor_count": 4 },
  "notes": "",
  "source_url": "https://licenselogger.com/",
  "company_website": ""
}
```

- `kind`: `school_demo` or `student_waitlist` for LicenseLogger. Other sites may add kinds later through the allowlist.
- `school_demo` requires `name`, `organization` (school name), `region` (state code from `states.json`) and `email`; `phone` and `details.instructor_count` are optional.
- `student_waitlist` requires only `email`.
- `company_website` is the honeypot. People never see it; if it is filled, the function returns the normal success response and saves nothing.
- `site` selects the allowed origins and the notification recipient.

Responses (JSON):
- `200 {"ok": true}` saved (or honeypot quietly dropped).
- `400 {"ok": false, "error": "invalid", "fields": ["email"]}` validation failed.
- `403 {"ok": false, "error": "forbidden_origin"}` origin not allowed.
- `413 {"ok": false, "error": "too_large"}`.
- `429 {"ok": false, "error": "rate_limited"}`.
- `500 {"ok": false, "error": "server_error"}` unexpected failure. A saved lead whose email alert fails still returns `200`.

CORS: reflect the request origin only when it is on that site's allowlist; never `*`. Answer `OPTIONS` preflight.
Build:
1. School demo form in the closing band on `/` (`#demo`): name, school name, state (`<select>` from `states.json`), email, phone (optional), number of instructors (optional). Every "Book a demo" button goes to this form.
2. Student waitlist form on `/families`: email only, separate form.
3. Both forms `fetch` POST JSON to the B16 endpoint using the contract above: `site: "licenselogger"`, `kind` `school_demo` or `student_waitlist`, `organization` = school name, `region` = state code, `details.instructor_count`, `source_url` = `location.href`, and the hidden honeypot `company_website`. The endpoint URL lives in one `data-endpoint` attribute on each form (placeholder `https://<project-ref>.supabase.co/functions/v1/marketing-leads` until B16 is deployed; the project ref is public, not a secret). No key of any kind in the repo.
4. Labeled fields, inline validation, inline success and error messages (including a friendly "please try again in a few minutes" for 429), no page reload, submit button disabled while sending, success announced to screen readers (`aria-live`). Honeypot hidden from people and screen readers (`tabindex="-1"`, `autocomplete="off"`, visually hidden, not `display` tricks that break labels).
5. Replace every `mailto:` CTA. Keep one plain support email in the footer: `support@licenselogger.com` (D6).
6. Privacy page: what the forms collect, that it is stored in LicenseLogger's own database (Supabase) and emailed to us through Resend, and how to ask for deletion at `support@licenselogger.com`.
7. Analytics stays off. CSP `<meta>` allows only self, and `connect-src` adds only the Supabase functions origin used by the forms.
8. Playwright form tests against a **mocked** endpoint (`page.route` on `**/functions/v1/marketing-leads`): demo form and waitlist form each send the contract JSON (assert `site`, `kind`, field mapping and empty honeypot) and show success; show the error state when the mock returns 500, and the rate-limit message on 429; client validation blocks a bad email without calling the endpoint. Never send a real submission.
Acceptance checks:
- [ ] `grep -niE "mailto:" *.html` finds only the footer `mailto:support@licenselogger.com`
- [ ] `grep -rniE "formspree|tally|gmail.com" *.html *.js` finds nothing
- [ ] Mocked form e2e passes for success, 500 error, 429 and validation on both forms
- [ ] Privacy page names Supabase storage and Resend email
- [ ] CSP present; axe clean at 1440 and 390; `npm run check` passes
- [ ] Screenshots at 1440 and 390, including form success and error states

## S05 Real Seed-Data Screenshots, Proof Slot and Final QA · branch `grok/s05-proof`

Risk: Low
Waits for: S04
Context: F05–F09 are already merged in `fvarallo5/license-logger`, so the desk shows the new brand.
Goal: the page shows the real product, and the whole refresh passes every launch gate before Frank reviews it for merge.
Build:
1. Run the desk from `fvarallo5/license-logger` locally against the local Supabase stack with `seed.sql` (sample school only, never live data) and capture Today, Schedule, Students and Sign-Offs at 1440 with Playwright. Save as `assets/shots/*.webp` (about 200 KB or less each) with width and height set, `loading="lazy"` below the fold.
2. Replace the drawn hero picture with the Today screenshot on wide screens; keep the drawn picture as the fallback under 900 px if the screenshot is too small to read. No overlap at 1024, 1280, 1440.
3. Add a screenshot under each of the six desk cards, or one tabbed viewer with no autoplay and keyboard support. Cards without a matching screen (Money, Cars & Lots) keep their road-sign icon.
4. Leave the `<!-- proof -->` slot empty. Don't invent a school quote or logo.
5. Final QA across `/`, `/families`, privacy and terms: `npm run check` (html-validate, linkinator, axe, SEO assertions), Playwright 390 px overflow on `/` and `/families`, first-screen check at 390 px, hero overlap check, mocked form e2e, reduced-motion check, and the grep checks: no old brand colors, no banned words, no `mailto:` except the footer support link.
6. Confirm in the served files: static HTML, canonicals `https://licenselogger.com/` and `https://licenselogger.com/families`, no `noindex`, AI-crawler `robots.txt`, sitemap with `/families`, `llms.txt`, JSON-LD parses.
7. PR: full-page screenshots at 1440 and 390 of `/` and `/families`, beside the mockup, plus a checklist of every gate above. State in the PR that merging publishes live and waits for Frank's "merge", and that `support@licenselogger.com` forwarding must be confirmed first.
Acceptance checks:
- [ ] No real student or parent names in any image (seed data only)
- [ ] Largest Contentful Paint under 2.5 s on a throttled phone profile (local Lighthouse)
- [ ] All final QA gates in step 5 and 6 pass, with output pasted in the Review Print-Out
- [ ] Screenshots at 1440 and 390 in the PR
- [ ] Nothing merged or published

---

## Review Print-Out (filled in at the end of every prompt)

```text
LICENSELOGGER REVIEW PRINT-OUT
Prompt: <ID> <title>           Branch: grok/<id>-<slug>       PR: #<number>
Commit: <short sha>            Base: <short sha>               Round: 1 | 2 | 3

1. WHAT CHANGED (one line per file, grouped)
2. ACCEPTANCE CHECKS (copy each box from the prompt, then the evidence)
3. CHECK RESULTS (last lines of each: npm run ci / npm run check / supabase test db / deno test / Playwright / CI on PR or "local checks")
4. SCREENSHOTS (file names attached to the PR)
5. DEVIATIONS FROM THE PROMPT (and why)
6. DECISIONS FOR FRANK
7. FOLLOW-UPS
8. KNOWN ISSUES
```

## Still Open Before Live (not build blockers)

- Which inbox receives the Resend lead alerts, and whether the sending domain is verified in Resend.
- Confirm `support@licenselogger.com` forwarding is live before the site merge.
- Analytics stays off unless Frank asks for a cookie-free tool.
- Live B16 migration and `marketing-leads` deploy, and the site merge, each need Frank's explicit OK.
