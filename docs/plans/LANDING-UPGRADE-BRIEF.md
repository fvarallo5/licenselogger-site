# LicenseLogger Landing Page Upgrade Brief (Option A: Full Refresh)

Dec 25, 2026 · draft for Frank's review · not handed off, not built, not deployed
Repo: `fvarallo5/licenselogger-site` (static HTML on GitHub Pages, no build step). Last push Oct 18, 2026. No branches or PRs besides `main`, so **S00–S05 have not started**.
Live check (Dec 25, 2026): `licenselogger.com` still serves the old page ("Hours the DMV can trust", blue/amber brand, `mailto:` CTAs). `/families` and `/llms.txt` return 404. `robots.txt` allows `*` and links the sitemap. The homepage has a self-referencing canonical and no `noindex`.

This brief is for review only. Nothing goes to @LicenseLogger until Frank approves it.

## 1. Goal and Relationship to `05-WEBSITE-REBRAND-PLAN.md`

**Goal:** ship the planned S00–S05 rebrand as one full refresh, and add the UltraForge website-builder polish plus the SEO and AI-search standards we just wrote into Trakage P136–P137.

**This upgrades S00–S05. It does not replace them.** Keep every decision already in that plan:

- Home page sells to **schools first**. Parents and students get `/families` (D1, decided).
- Section order and copy stay as the plan's home-page table and the "LicenseLogger landing page rebrand" mockup.
- Copy rules stay: Title Case headings, subtitles, eyebrows, nav, footer links and FAQ questions; body and buttons stay sentence case; everything centered. Never promise "DMV" trust. Never use Board, Plan, Pay, portal, seat, GDL or QBO. Never state an mph or minimum-distance rule (D7).
- Pricing stays the **"Pricing Coming Soon"** card until Frank sets numbers (D2).
- "Try the sample school" stays hidden until the desk has a demo mode (D4).
- FAQ leaves out roster-import and QuickBooks claims until Frank says to keep them (D5).

**What this brief adds on top:**

| Plan item | Upgrade in this brief |
|---|---|
| S01 brand | Same tokens. Adds builder spacing, card rhythm and subtle motion. |
| S02 home | Same 11 sections. Adds a stronger product showcase in the hero and visual slots on the desk cards. |
| S03 `/families` | Same page. Adds the waitlist form, canonical, and sitemap entry. |
| S04 forms | Same two forms. Adds an end-to-end submission test and the no-`mailto:` rule as a launch gate. |
| S05 screenshots | F05–F09 are merged (Dec 20), so real seed-data screenshots can be captured now instead of waiting. |
| Not in S00–S05 | JSON-LD, explicit AI-crawler `robots.txt`, `llms.txt`, and a 390 px overflow check. |

**Brand (do not import UltraForge colors).** Light mode is the default. Use the S01 tokens:

- Street-Sign Green `#006B3F`, hover `#00552F`, soft green `#E6F2EC`
- Page background `#F4F7F5`, surface `#FFFFFF`, ink `#0F1B17`, muted `#55625C`, line `#DCE5E0`
- Cream, chalk yellow and lime stay **inside the mockup illustrations only** (chalkboard chalk `#F6E27A`, school-crossing lime `#C8DC2B`, sign yellow `#F6C21C`). Stop-sign red, cone orange and sign yellow never go on text or buttons.
- Do not bring back the old blue `#1156C1` or amber `#F9AD26`. Do not use UltraForge cobalt `#1D63D8` or the dark slideshow hero.
- Type follows D8. Until Frank picks, use the plan default: Overpass (Highway), self-hosted. No Google Fonts request.

## 2. Visual and Layout Upgrades from the UltraForge Builder

Borrow the builder's layout habits, not its palette or its photo-slideshow hero.

1. **Hero product showcase.** Keep the planned HTML/CSS picture: the Today card beside the phone hours card ("Maya's hours, 21 of 30 h"), never overlapping, phone card hidden under 900 px. Once S05 screenshots exist, swap in the real Today screenshot from seed data, and keep the drawn picture as the fallback under 900 px if the screenshot is too small to read. The hero picture sits under the centered hero text.
2. **Title Case** on every heading, card title, subtitle, eyebrow, nav link and FAQ question. No CSS `uppercase` on headings.
3. **Centered hierarchy.** Hero, section headings, subtitles, cards, state picker, green bands, pricing, FAQ and footer are centered. Card body text may be left-aligned inside a centered card only if it reads better.
4. **Clean card rhythm.** Consistent card radius, border `#DCE5E0`, and spacing across Problem, How It Works, the six desk cards, pricing and FAQ. Remove the old noise overlay and radial gradients (W16).
5. **Subtle motion only.** Gentle rise-in as sections enter, and a small hover lift on cards. No autoplay carousel, no background video, no drifting glows. All motion is off under `prefers-reduced-motion: reduce`.
6. **Real visual slots.** The page today is mostly text plus the logo and a few inline SVGs. Keep the planned illustrations (chalkboard "How It Works", road-sign icons on the six desk cards and the `/families` cards, signs `aria-hidden`). Add a screenshot slot under each desk card, or one tabbed viewer with no autoplay (S05). Leave the `<!-- proof -->` slot empty. Do not invent a school quote or logo.
7. **Stock photos are optional, not required.** If a photo slot is used, it must be licensed stock or our own image, compressed (about 500 KB or less), with width and height set. Product screenshots matter more than stock photos here. Do not show real student or parent names.
8. **Driving-school cue.** The builder's driving-school template is parent-friendly and calm. Use that tone for `/families`. The home page stays a school-office pitch.

## 3. Conversion and Working Forms (aligns with S04)

Today "Book a school demo" and "Join the student waitlist" are `mailto:` links (Cloudflare hides the address, but they still open a mail client).

1. **School demo form** in the closing band on `/`: name, school name, state (from `states.json`), email, phone (optional), number of instructors. Every "Book a demo" button goes to this form.
2. **Student waitlist form** on `/families`: email only, separate form id, same service.
3. Service is whatever Frank picks in D3 (Formspree or Tally, free tier). The endpoint id lives in one `data-` attribute. No secret in the repo.
4. Labeled fields, inline validation, inline success and error messages, no page reload. Honeypot field for spam.
5. Remove every `mailto:` CTA. Keep one plain support email in the footer (D6 address once it exists).
6. Update the privacy page: what the forms collect, where it goes, and how to ask for deletion. Name the analytics tool if one is added.
7. CSP `<meta>` allows only the form endpoint and the analytics host.
8. Analytics stays cookie-free and only if Frank wants it (Cloudflare Web Analytics or Plausible), with events on "Book a demo", form submit, "Sign in" and "For families".

## 4. Technical SEO and AI-Search Hygiene

Apply the P136–P137 launch standards to both public pages.

- **Static HTML.** `/` and `/families` are full HTML in the response, not an empty script shell. The site already works this way; keep it that way.
- **No `noindex`** meta tag or `X-Robots-Tag` on live pages.
- **Self-referencing live canonicals:** `https://licenselogger.com/` and `https://licenselogger.com/families`. Open Graph URLs match. Never a preview, branch or staging URL.
- **`robots.txt`** explicitly allows `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `PerplexityBot`, `Google-Extended` and `Applebot-Extended`, keeps `User-agent: *` allowed, and keeps `Sitemap: https://licenselogger.com/sitemap.xml`.
- **`sitemap.xml`** lists `/`, `/families`, `/privacy.html` and `/terms.html` on the live domain.
- **`llms.txt`** at the site root, in the same plain style as `trektrack.pro/llms.txt`: what LicenseLogger is, who it is for (driving schools first, families through a school invite), key facts, and links to `/`, `/families`, privacy and terms. No "DMV" trust claim, no prices, no invented customer names.
- **JSON-LD** on `/`:
  - `Organization`: LicenseLogger, operated by UltraForge LLC, url `https://licenselogger.com/`, logo.
  - `SoftwareApplication`: name, application category, description matching the page, url. No `offers` price while pricing is "Coming Soon". No aggregate rating.
  - `FAQPage`: only the FAQ questions and answers that are visible on the page.
- `/families` gets `Organization` only if useful; do not duplicate a FAQ that is not on that page.
- Keep the S01 head work: favicon, apple-touch icon, manifest, `theme-color #006B3F`, and a new-brand `og.png`.

## 5. Mobile and QA Gates

Run locally. Until GitHub Actions billing resets on Dec 27, 2026, passing local checks count as green. Merging this repo publishes the live site, so merge still waits for Frank to type "merge" after he reviews the PR screenshots.

- `npm run check`: `html-validate`, `linkinator`, and axe on `/` and `/families` at 1440 and 390.
- Playwright at **390 px**: no horizontal overflow (`scrollWidth <= clientWidth`) on `/` and `/families`; CTAs and form fields usable. Also keep S02's check that the H1, lead and "Book a demo" sit in the first 844 px.
- Playwright form test against a **mocked** form endpoint: demo form and waitlist form each show success, and show the error state when the mock fails. Do not send a real submission to Frank's inbox from the test.
- Hero picture has no overlap at 1024, 1280 and 1440.
- `grep` checks from the plan: no old brand colors, no banned words, no `mailto:` except the footer support link.
- Confirm in the built files: canonicals, no `noindex`, `robots.txt` AI agents, sitemap includes `/families`, `llms.txt` present, JSON-LD parses.
- Screenshots at 1440 and 390 in the PR, beside the mockup.

## 6. Suggested Order

One branch and PR per step, same as the plan. Do not push to `main`, do not merge, do not change DNS or Pages settings.

1. S00 rules, plan and brand files
2. S01 green brand, plus the motion and card-rhythm rules in section 2
3. S02 new home page, plus the hero showcase
4. S03 `/families` and pricing
5. S04 forms, after D3 (and D6 if the support address is ready)
6. S05 real screenshots (desk F05–F09 are already merged)
7. SEO pass from section 4, either inside S03/S04 or as one small follow-up PR

## 7. Open Decisions for Frank

Only the ones still open in the plan:

1. **D3, form service:** Formspree or Tally? Until then, forms can be built against a mocked endpoint, but they cannot go live.
2. **D8, typeface:** Highway (Overpass, the plan default), Plate (Barlow), or Current (Poppins + Geist)?
3. **D6, support address:** switch the footer from the Gmail address to `support@licenselogger.com`? The app already references that address in its env example; forwarding still needs a yes.

Already decided, so not re-asked: D1 schools first, D2 "Pricing Coming Soon", D4 hide sample school, D5 leave import and QuickBooks out, D7 every minute counts.

---

## Locked Decisions (Approved by Frank, Dec 25, 2026)

These choices are final and supersede any open-question wording for D3, D6, or D8 above:

- **D3 — Form Backend (Self-Hosted Supabase + Resend):** Build our own $0 form endpoint instead of Formspree or Tally. Use a small Supabase Edge Function on LicenseLogger's existing project (`nqfjudwncistygsmcgrq`) backed by an additive `public.marketing_leads` table (strict RLS: service-role insert only, no anonymous read) that validates inputs, blocks bots via honeypot + rate limiting, saves the lead (`kind`: `school_demo` | `student_waitlist`, name, email, school/state, notes, source_url, created_at), and sends a notification email via Resend. Keep the request/response JSON contract clean and generic so UltraForge's other marketing sites (`ultraforge.llc`, etc.) can reuse the exact same pattern. Test locally against a fake/stubbed Resend adapter and include an end-to-end form submission test.
- **D8 — Typeface:** Use **Overpass** (Highway, the plan default).
- **D6 — Support Email:** Switch the footer contact address from Gmail to `support@licenselogger.com` (note: verify email forwarding is live before merging/publishing).
- **Publish Gate:** Merging to the site repo publishes `licenselogger.com` live, so open PR(s) with all local checks passing and wait for Frank's explicit OK before merging or deploying the live Edge Function/migration.
