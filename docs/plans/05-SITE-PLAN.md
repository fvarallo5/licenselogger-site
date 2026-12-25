# LicenseLogger Website: Audit and Rebrand Plan (Grok Build Prompts)

Dec 18, 2026 · prepared for Frank · repo `fvarallo5/licenselogger-site` @ `48749ab` (Oct 18, 2026)

Mockup: the "LicenseLogger landing page rebrand" canvas (home page for schools, plus `/families`).
Brand: `brand/` in this package, Street-Sign Green `#006B3F` and Reflective White `#FFFFFF`,
Poppins headings, Geist body (same rules as `00-AGENTS.md` §5).

**Decision taken (Frank, Dec 18):** the home page sells to **schools first**; parents and
students get a short `/families` page for invites, sign-in and the student-app waitlist.

## How This Was Checked

| Check | Result |
|---|---|
| Live site `licenselogger.com` fetched | Matches the repo's `index.html` (same hero, same CTAs). |
| Repo read file by file | 14 files: `index.html`, `site.css`, `site.js`, `states.json` (51 entries incl. DC), legal pages, `og.html`. No build step, GitHub Pages. |
| Rendered in headless Chrome at 1440 px and 390 px | Full-page and first-screen screenshots. Findings below. |
| Compared with `02-DASHBOARD-UX-PLAN.md` | Page names, family shell and sign-in that the site describes are all changing. |
| Market scan (Capterra, App Store) | Dozens of teen "driving log" apps and many school-office tools; almost none join the two. That join is the pitch. |

## The Short Version

1. **It's the old brand.** Blue `#1156C1` and amber `#F9AD26`, an "LL" logo, navy theme color,
   Geist-only type, an OG image in blue. Nothing uses the green license icon.
2. **It talks to everyone at once.** Hero, nav and closing CTA split between schools, parents
   and teens, so no visitor gets one clear next step.
3. **It's written in builder language.** "Board, Plan, and Pay", "honesty gate", "seats",
   "GDL", "QBO", "second shell", "Trip Too Short To Save". A school owner doesn't know these words,
   and Board, Plan and Pay are being renamed to Today, Schedule and Money.
4. **The headline promises what the FAQ takes back.** "Hours the DMV can trust" next to
   "It is not a DMV filing". That's a credibility and legal risk.
5. **The main CTA will break.** "Preview the desk" opens `app.licenselogger.com` with "no login
   yet". Once the F-plan ships real sign-in and the family page, that link lands on a sign-in screen.
6. **No proof, no price, no real way to buy.** No screenshots of the real product, no pricing, and
   every CTA is a `mailto:` to a Gmail address.

## Findings

Severity: **P1** hurts sign-ups or trust now. **P2** hurts clarity. **P3** is cleanup.
"Fixed by" names the prompt below (S##).

| ID | Sev | Finding | Evidence | Fixed by |
|---|---|---|---|---|
| W01 | P1 | Headline "Hours the DMV can trust" contradicts FAQ "not a DMV filing" and the honesty list "not a DMV filing". Claims state-agency trust it doesn't have. | `index.html` `<title>`, `<h1>`, `og:title`, FAQ #2 | S02 |
| W02 | P1 | Old brand everywhere: `--primary:#1156c1`, `--accent:#f9ad26`, blue/amber "LL" `assets/logo.svg`, `theme-color #F6F9FC`, blue `og.png`. | `site.css:17-32`, `assets/logo.svg`, `og.html` | S01 |
| W03 | P1 | Primary CTA "Preview the desk" points at the live desk and says "There is no login yet". After F12/F14 the desk has real sign-in, so the CTA and FAQ #1 become wrong. | `index.html` hero, schools card, close, footer | S02, S04 |
| W04 | P1 | Every conversion is a `mailto:support.ultraforgellc@gmail.com`. No form, no confirmation, many visitors have no mail client set up, and a Gmail address reads as less established. | 3 `mailto:` CTAs | S04 |
| W05 | P1 | No pricing at all. "Price the office, not a $3.99 consumer plan" says what it isn't, not what it is. | `#schools` card | S03 (needs Frank's numbers) |
| W06 | P2 | Two audiences in one hero and one nav (Features, Schools, Families). Families get a waitlist mailto in the middle of the school pitch. | nav, `#schools`, `#families` | S02, S03 |
| W07 | P2 | Builder jargon: Board, Plan, Pay, seats, GDL, QBO, "honesty gate", "second shell", "n/N", "Request in, accept out", Title-Cased "Trip Too Short To Save". | throughout | S02 |
| W08 | P2 | Feature names don't match the new desk (Board, Plan, Pay, People, portal) vs Today, Schedule, Students, Sign-Offs, Money, Staff, Cars & Lots, `/family`. | "A Board, not a calendar widget", "Portal" sections | S02 |
| W09 | P2 | Hero picture bug: at 1440 px the phone covers the laptop's "Accept" button, so the one interactive bit in the hero can't be seen or clicked. | screenshot `desk-fold`, `.stage` overlap | S02 |
| W10 | P2 | State section mismatch: Texas is selected (30 h) while the ring label says "TX sample · 12.4 / 50"; ring progress is capped at 35% by `Math.min(0.35, …)`, so it's fake. | `index.html` arc label, `site.js` `renderState` | S02 |
| W11 | P2 | On a phone the hero is 1.5 screens of text; the product picture starts below the first screen, and three stat chips wrap to two rows. | screenshot `phone-fold` | S02 |
| W12 | P2 | No product proof: no real screenshots, no school names, no quote. | whole page | S05 (after desk ships) |
| W13 | P3 | Favicon and apple-touch-icon are the SVG logo; iOS ignores SVG touch icons. No PNG sizes, no manifest. | `<head>` | S01 |
| W14 | P3 | No analytics or conversion tracking, so there's no way to tell which CTA works. | `<head>` | S04 |
| W15 | P3 | `README.md` says `app` is a CNAME to GitHub Pages; the backend plan deploys the desk as a Cloudflare Worker. One of them is stale. | `README.md` DNS table vs `04-BACKEND-PLAN.md` push runbook | S00 |
| W16 | P3 | Body has an SVG noise overlay and two radial gradients behind every section; adds paint cost and looks dated next to the flat green brand. | `site.css` `body::before/after` | S01 |

## The Rethink

**Who:** driving-school owners and office managers (they pay). Instructors second. Parents and
students reach LicenseLogger through their school's invite, so they get `/families`, not the home page.

**The one idea:** "Every lesson, every practice drive, every signature. One record per student."
Family log apps stop at a PDF; office tools stop at the calendar; LicenseLogger joins them.

**One next step per visitor:** schools → **Book a demo** (primary everywhere). Returning users →
**Sign in** (header). Families → **For families** (nav and footer only).

### Home page (`/`), top to bottom

| # | Section | Content |
|---|---|---|
| 1 | Header | Logo on light, How it works · The desk · Pricing · For families, Sign in, **Book a demo** |
| 2 | Hero | Eyebrow "Software for driving schools"; H1 "Every lesson, every practice drive, every signature. One record per student."; lead; **Book a 20-minute demo** + See how it works; "Hour rules for all 50 states and DC". Picture: Today card (count cards and Needs Attention rows) beside a phone showing "Maya's hours, 21 of 30 h". No overlap. |
| 3 | Problem | "Today a student's hours live in three places." Paper logs · Family apps · Office tools |
| 4 | How it works | 1 The student drives · 2 The right adult signs · 3 You see who's ready |
| 5 | The desk | Six cards named exactly like the new menu: Today, Schedule, Students, Sign-Offs, Money, Cars & Lots |
| 6 | State rules | Picker over `states.json`; three numbers (practice, night, months on permit) and one plain note; "confirm with your state's licensing agency" |
| 7 | Every hour has a drive | Green band: "Every Hour Has a Drive Behind It", "Time, Miles, Skills and Signature on Every Drive"; every minute counts, parking practice included; skills picked in a tap; night window; practice and lessons kept apart; "isn't a state filing" (D7) |
| 8 | Pricing | "Priced for a School, Not per Download", "Families and Students Never Pay", then one card: traffic cone, "Pricing Coming Soon", Book a demo. Swapped for the plan cards when Frank has prices (D2) |
| 9 | FAQ | State log · families pay? · importing students · QuickBooks · student data |
| 10 | Closing CTA | Green band, logo on green, "See your school day on LicenseLogger.", Book a demo + Try the sample school |
| 11 | Footer | For families · Sign in · Privacy · Terms · Contact, © UltraForge LLC |

### Families page (`/families`)

Hero "Your driving school uses LicenseLogger. Here's what that means for you." → **Sign in with
your invite** (`https://app.licenselogger.com/family`) + "I don't have an invite". Four cards
matching the family shell (Hours, Sign drives, Lessons, Billing & documents). "No invite yet?"
card and a student-app waitlist form.

### Copy and layout rules for the site

- **Title Case** (Frank, Dec 18) for every heading, card title, section subtitle (the short green
  line under each heading), eyebrow, nav and footer link, and FAQ question, using the
  lowercase-word list in `00-AGENTS.md` §4. Keep subtitles to about 12 words so Title Case
  reads well. Body sentences and buttons stay sentence case.
- **Centered** (Frank, Dec 18): hero, section headings, subtitles, cards, the state picker, the
  green band, pricing, FAQ and footer are all centered. The hero picture sits under the hero text.
- Never "DMV" as a promise; say "your state's licensing agency". Never Board, Plan, Pay, portal,
  seat (say "staff"), GDL, QBO. Never state an mph or minimum-distance rule (D7). Numbers only if
  they're true and sourced.

## Decisions for Frank

| # | Question | Option taken until you say otherwise |
|---|---|---|
| D1 | Who the home page sells to | **Schools first, plus a families page** (you chose this) |
| D2 | Pricing on the page | **"Pricing Coming Soon"** card (Frank, Dec 18) until the numbers are set; then a small follow-up PR swaps in the plan cards |
| D3 | How "Book a demo" works | A form (Formspree or Tally, free tier) that emails you; a booking link (Cal.com) can be added later |
| D4 | "Try the sample school" | Keep a read-only demo school once real sign-in ships (needs a `demo` mode in the desk); until then the button is hidden |
| D5 | FAQ claims "we'll help import your roster" and "syncs with QuickBooks" | Keep only after B07/F11 ship and you'll really do imports; S02 leaves them out until then |
| D6 | Support address | Move from Gmail to `support@licenselogger.com` (GoDaddy email forwarding or Cloudflare Email Routing) |
| D8 | Typeface (Frank, Dec 18: Poppins looks generic) | Mockup has a Tweaks switch: **Highway** (Overpass, the open-source cousin of the US road-sign font, default), **Plate** (Barlow, drawn from California plates and highway signs), **Current** (Poppins + Geist). Whatever Frank picks also goes to the desk's `tokens.css`, and the logo wordmark (Poppins today) gets redrawn to match |
| D7 | Hour credit rule | **Decided (Frank, Dec 18):** every minute counts, miles recorded on the log, skills picked at the end of each drive. Site says "every minute behind the wheel counts, parking practice included" and never states a speed or distance rule. App work: B10 and F16 |

## How to Run This Plan

Same loop as `03-FRONTEND-PLAN.md`: one prompt per Grok session, Kickoff text first, Grok prints
the Review Print-Out (from `03-FRONTEND-PLAN.md`, with "npm run ci" replaced by the checks below),
Claude reviews, you type **merge**. The site goes live on merge (GitHub Pages), so **merge is the push**
for this repo: review the PR preview screenshots before you type it.

### Kickoff text (paste at the top of every session)

```text
You are rebuilding the LicenseLogger marketing website. Repo: fvarallo5/licenselogger-site
(static HTML on GitHub Pages, no build step). Read AGENTS.md at the repo root first; it wins
over this prompt. Read docs/plans/05-SITE-PLAN.md for the target page and copy rules. Work only on
the prompt below, on its own branch from an up-to-date main. Never push to main, never merge,
never change DNS, GitHub Pages settings or any account. When done, run the checks in AGENTS.md,
push your branch, open a PR, and print the Review Print-Out, filled in, as your final message
and as the PR description.
```

### Build Order

| ID | Title | Risk | Waits for |
|---|---|---|---|
| S00 | Rules, Plan and Brand Files in the Site Repo | Low | — |
| S01 | Green Brand: Tokens, Fonts, Logo, Icons, OG Image | Low | S00 |
| S02 | New Home Page | Low | S01 |
| S03 | Families Page and Pricing | Low | S02 |
| S04 | Demo Form, Sign-In Links and Analytics | Medium | S02, D3 |
| S05 | Real Screenshots and Proof | Low | F05 to F09 merged in license-logger |

## S00 Rules, Plan and Brand Files in the Site Repo · branch `grok/s00-site-rules`

Risk: Low
Goal: the site repo has its own rules file, this plan and the brand files every later prompt uses.
Build:
1. `AGENTS.md` at the root: the Hard Rules from `00-AGENTS.md` §1 that apply here (no secrets, never push to `main`, never force-push, name files in `git add`, merge only when Frank types "merge"), plus: merging deploys the live site; never change DNS or Pages settings; brand rules from §5; copy rules from this plan's "Copy rules for the site"; Definition of Done = the checks in step 4.
2. `docs/plans/05-SITE-PLAN.md` (this file) and `docs/plans/mockups/` (exported PNGs of the canvas, if Frank adds them).
3. `assets/brand/`: every SVG and PNG in this package's `brand/`.
4. `package.json` (dev only, not served) with scripts: `check:html` (`html-validate` on every `.html`), `check:links` (`linkinator` against `npx serve`), `check:a11y` (`@axe-core/cli` on `/` and `/families` at 1440 and 390), `shots` (Playwright screenshots of every page at 1440 and 390 into `shots/`, gitignored). `npm run check` runs all but `shots`.
5. `.github/workflows/check.yml`: runs `npm ci && npm run check && npm run shots` on PRs, uploads `shots/` as an artifact.
6. README: fix the DNS table to say where `app` is really served (ask in "Decisions for Frank" if unsure; don't guess). Fixes W15.
Acceptance checks:
- [ ] `npm run check` passes on the current site (fix only what blocks it, list the rest)
- [ ] CI runs on the PR and uploads screenshots
- [ ] No served file changed except README

## S01 Green Brand: Tokens, Fonts, Logo, Icons, OG Image · branch `grok/s01-site-brand`

Risk: Low
Waits for: S00
Goal: the current page wears the new brand before its content changes, so the brand PR is easy to review on its own.
Build:
1. `site.css` `:root`: replace the palette with `--brand:#006B3F; --brand-hover:#00552F; --brand-soft:#E6F2EC; --bg:#F4F7F5; --surface:#FFFFFF; --ink:#0F1B17; --muted:#55625C; --line:#DCE5E0`. Remove `--accent` amber and `--primary` blue. Every color in `site.css`, `index.html` inline styles and SVGs (`#1156C1`, `#027e47`, `#f9ad26`, `#dbe2e9`) goes through a token. Fixes W02.
2. Fonts per D8 (default Overpass 400/600/800 for headings and body): self-host latin woff2 from `@fontsource/<family>`, copied into `assets/fonts/`, with the OFL licence file. No Google Fonts call. Headings and subtitles use the heading family at the D8 weight.
3. Remove the noise overlay and radial gradients (`body::before`, `body::after`). Fixes W16.
4. Header logo: `assets/brand/logo-on-light.svg` (height 52). Green bands use `logo-on-green.svg`.
5. `<head>` on every page: favicon `assets/brand/favicon.svg` + `icon-32.png`, `apple-touch-icon` `icon-180.png`, `theme-color #006B3F`, a `site.webmanifest` with the 192/512 and maskable icons. Delete `assets/logo.svg`. Fixes W13.
6. `og.html` in the new brand (white left, green right with the logo on green, new headline from S02), re-render `assets/og.png` at 1200×630 with Playwright.
7. Buttons: primary green fill, secondary white with green border (like the brand sheet). Focus ring 3 px `#006B3F` at 2 px offset.
Acceptance checks:
- [ ] `grep -niE "1156c1|f9ad26|027e47" *.html *.css *.js` finds nothing
- [ ] Every text/background pair passes 4.5:1 (axe)
- [ ] Before/after screenshots at 1440 and 390 in the PR

## S02 New Home Page · branch `grok/s02-home`

Risk: Low
Waits for: S01
Goal: `/` sells LicenseLogger to driving schools with one next step, in plain words, matching the "Home page (schools)" artboard of the mockup.
Context: findings W01, W03, W06 to W11. Section list and copy: this plan's "Home page" table; the mockup has the exact words.
Build:
1. Rewrite `index.html` with the 11 sections in the table, in that order, with the mockup's copy, following "Copy and layout rules" (Title Case headings and subtitles, everything centered). `<title>` and `og:title`: "LicenseLogger: driving school software with every student's hours on one record". Meta description from the hero lead.
2. Illustrations (Frank, Dec 18), as inline SVG copied from the mockup: "How It Works" is a green chalkboard (wood frame, Cabin Sketch headings and Caveat chalk handwriting, self-hosted, a dashed chalk route with a car); each desk card has a road-sign icon: Today street-name blade, Schedule yellow diamond with a clock, Students school-crossing sign, Sign-Offs stop sign reading SIGN, Money green shield with $, Cars & Lots blue P sign and a traffic cone. The same signs go on the `/families` cards. Signs are `aria-hidden`; stop-sign red, cone orange and sign yellow appear only in these icons, never in text or buttons.
3. Hero picture in HTML/CSS (no images): the Today card and the phone hours card side by side, never overlapping; under 900 px the phone card hides. Fixes W09, W11.
4. State section: keep `states.json`; replace the ring with three numbers (practice hours, night hours, months on permit) and a plain sentence built from the state's fields. Remove the fake 12.4 h ring and the `Math.min(0.35…)` code. Keep the `<select>` (better than 51 chips); default to Texas. Fixes W10.
5. Words: remove every use of Board, Plan, Pay, portal, seat(s), GDL, QBO, "honesty gate", "DMV can trust". Desk features use the new menu names. Fixes W01, W07, W08. Remove the "Sitting in a parking lot does not count" section, the "15 mph" stat and FAQ "How do hours count?"; don't state any mph or minimum-distance rule anywhere on the site (D7).
6. CTAs: "Book a demo" goes to `#demo` (the closing band) until S04 adds the form; "Sign in" goes to `https://app.licenselogger.com`; hide "Try the sample school" (D4). "For families" goes to `/families.html` (a stub page until S03).
7. FAQ: the five questions from the mockup, minus import and QuickBooks claims (D5).
8. Phone: hero fits the H1, lead and both buttons in the first 844 px screen at 390 px.
9. `site.js`: keep the nav toggle; delete the Accept-chip demo.
Acceptance checks:
- [ ] `grep -niE "board|plan, |portal|seat|GDL|QBO|honesty gate|DMV can trust|mph|parking" index.html` finds nothing (check each hit by hand)
- [ ] At 390 px the H1, lead and "Book a demo" are all above 844 px (Playwright assertion)
- [ ] Hero picture has no overlap at 1024, 1280, 1440 (Playwright bounding-box check)
- [ ] axe clean at 1440 and 390
- [ ] Screenshots beside the mockup in the PR

## S03 Families Page and Pricing · branch `grok/s03-families-pricing`

Risk: Low
Waits for: S02
Goal: parents and students have their own page, and schools can see what LicenseLogger costs.
Build:
1. `families.html` from the "Families page" artboard: sign-in button to `https://app.licenselogger.com/family`, four feature cards, "No invite yet?" card, student-app waitlist (form wired in S04; a mailto link for now). Add it to `sitemap.xml`. Serve it at `/families` (GitHub Pages serves `families.html` at `/families`).
2. Pricing section on `/` as in the mockup: heading, "Families and Students Never Pay", and one "Pricing Coming Soon" card with the cone and a Book a demo button. No prices, no placeholders. Leave a `<!-- pricing: replace with plan cards when D2 is set -->` comment.
3. Nav "For families" and footer link to `/families`.
Acceptance checks:
- [ ] `/families` loads, axe clean, linked from nav and footer
- [ ] Pricing shows "Pricing Coming Soon" and no `[YOUR PRICE]` text anywhere
- [ ] Screenshots at 1440 and 390

## S04 Demo Form, Sign-In Links and Analytics · branch `grok/s04-forms`

Risk: Medium (collects names and emails)
Waits for: S02, D3, D6
Goal: "Book a demo" and the student-app waitlist collect requests without a mail client, and Frank can see which buttons get used.
Build:
1. Demo form in the closing band: name, school name, state (from `states.json`), email, phone (optional), number of instructors. Posts to the form service from D3 (endpoint id in one `data-` attribute, no secret in the repo). Inline success and error messages; no page reload. Honeypot field against spam.
2. Waitlist form on `/families`: email only, same service, separate form id.
3. Replace every `mailto:` CTA with these forms; keep one plain support email in the footer (D6 address once it exists). Fixes W04.
4. Privacy page: add what the forms collect, where it goes, and how to ask for deletion.
5. Cookie-free analytics (Cloudflare Web Analytics or Plausible, per Frank) with events on "Book a demo", form submit, "Sign in", "For families". Fixes W14.
6. CSP `<meta>` that allows only the form endpoint and analytics host.
Acceptance checks:
- [ ] No `mailto:` left except the footer support link (`grep -n mailto *.html`)
- [ ] Form submits in a Playwright test against a mocked endpoint; shows success and error states
- [ ] Privacy page names the form service and analytics tool

## S05 Real Screenshots and Proof · branch `grok/s05-proof`

Risk: Low
Waits for: F05 to F09 merged in `fvarallo5/license-logger` (so the desk looks like the new brand)
Goal: the page shows the real product and, once there are any, real schools.
Build:
1. Run the desk locally with `seed.sql` (sample school only, never live data) and capture Today, Schedule, Students and Sign-Offs at 1440 and 390 with Playwright. Save as `assets/shots/*.webp` with width/height set.
2. Replace the drawn hero picture with the Today screenshot (keep the drawn one as the fallback under 900 px if the image is too small to read).
3. Add a screenshot under each of the six desk cards, or a tabbed viewer (no carousel autoplay).
4. Leave a `<!-- proof -->` slot for a school quote and logo; don't invent one.
Acceptance checks:
- [ ] No real student or parent names in any image (seed data only)
- [ ] Largest Contentful Paint under 2.5 s on a throttled phone profile (Lighthouse in CI)

## App Follow-Up (not a site prompt): Hour Credit and Skills

Decided by Frank (Dec 18): no speed or distance filter. Every minute of a drive counts (parking
practice included), miles are recorded on the log, and a quick "skills trained" picker closes each
drive. Built by **B10** in `04-BACKEND-PLAN.md` (plus its phone-app note under "Not in These Plans"), and **F16** in `03-FRONTEND-PLAN.md`.
The old rule was never in plans 01 to 04; B10 finds it in the code.
