import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const LIVE = "https://licenselogger.com";
const SMALL_WORDS = new Set(["a", "an", "the", "and", "or", "of", "to", "in", "on", "for", "with", "at", "by", "per"]);
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const BANNED = /DMV|seat|mph|honesty|portal|GDL/i;

const FAQ = [
  [
    "Does LicenseLogger Replace My State's Driving Log?",
    "No. It keeps the record and prints a log, but each state has its own form and rules. Confirm with your state's licensing agency what it accepts.",
  ],
  [
    "Do Families Pay?",
    "No. Families and students never pay. They join with an invite from their driving school.",
  ],
];

export function loadStates(root = process.cwd()) {
  const file = path.join(root, "data/site_states.json");
  if (!fs.existsSync(file)) {
    throw new Error("Blocked: L00 export not ready (data/site_states.json is missing)");
  }
  let data;
  try {
    data = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    throw new Error("Blocked: L00 export not ready (data/site_states.json is not valid JSON)");
  }
  if (!data || !Array.isArray(data.states) || data.states.length !== 51) {
    throw new Error("Blocked: L00 export not ready (data/site_states.json does not have 51 entries)");
  }
  return data;
}

export function sortedStates(data) {
  return [...data.states].sort((a, b) => a.name.localeCompare(b.name, "en"));
}

export function formatDate(iso) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
  if (!match) throw new Error(`Bad date: ${iso}`);
  const month = MONTHS[Number(match[2]) - 1];
  if (!month) throw new Error(`Bad date: ${iso}`);
  return `${month} ${Number(match[3])}, ${match[1]}`;
}

export function titleCase(value) {
  let wordIndex = 0;
  return String(value).replace(/[A-Za-z0-9&]+(?:'[A-Za-z]+)?/g, (word) => {
    const lower = word.toLowerCase();
    const isFirst = wordIndex === 0;
    wordIndex += 1;
    if (!isFirst && SMALL_WORDS.has(lower)) return lower;
    return lower.charAt(0).toUpperCase() + lower.slice(1);
  });
}

export function isUnconfirmed(state) {
  return state.status === "unconfirmed" || state.requirement_kind === "unconfirmed";
}

export function hasNoSetHours(state) {
  return !isUnconfirmed(state) && (state.requirement_kind === "none" || state.practice_hours == null);
}

export function sitemapLocs(data) {
  return [
    `${LIVE}/`,
    `${LIVE}/families`,
    `${LIVE}/privacy.html`,
    `${LIVE}/terms.html`,
    `${LIVE}/state-driving-hours`,
    `${LIVE}/templates/supervised-driving-log`,
    `${LIVE}/alternatives/driving-log-apps`,
    ...sortedStates(data).map((state) => `${LIVE}/state-driving-hours/${state.slug}`),
  ];
}

export function visibleCopy(html) {
  return html
    .replace(/https?:\/\/[^\s"'<>]+/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

export function bannedHit(html) {
  const match = visibleCopy(html).match(BANNED);
  return match ? match[0] : "";
}

function esc(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\"", "&quot;");
}

function clean(value) {
  if (value == null) return "";
  let text = String(value).replaceAll("CTDMV", "Connecticut");
  text = text.replace(/\bGDL\b/gi, "");
  text = text.replace(/\bDMV\b/gi, "licensing agency");
  text = text.replace(/[ ]{2,}/g, " ");
  text = text.replace(/\s+([,.;:])/g, "$1");
  text = text.replace(/\(\s+/g, "(");
  return text.trim();
}

function publicFormName(name) {
  const text = clean(name);
  if (!text) return "";
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function possessive(name) {
  return /s$/i.test(name) ? `${name}'` : `${name}'s`;
}

function holdDays(permit) {
  if (!permit) return 0;
  const text = permit.toLowerCase();
  const year = text.match(/(\d+)\s*year/);
  const month = text.match(/(\d+)\s*month/);
  const day = text.match(/(\d+)\s*\+?\s*day/);
  if (year && day && text.includes("+")) return Number(year[1]) * 360 + Number(day[1]);
  if (month) return Number(month[1]) * 30;
  if (year) return Number(year[1]) * 360;
  if (day) return Number(day[1]);
  return 0;
}

function pickerRecord(state) {
  const unconfirmed = isUnconfirmed(state);
  const practiceLabel = unconfirmed ? "Hours are being confirmed" : clean(state.practice_label);
  let nightLabel = unconfirmed ? "Hours are being confirmed" : clean(state.night_label);
  if (!unconfirmed && state.weather_label) {
    const weather = clean(state.weather_label);
    nightLabel = nightLabel ? `${nightLabel}. ${weather}` : weather;
  }
  return {
    name: state.name,
    abbr: state.abbr,
    practiceHours: unconfirmed || state.practice_hours == null ? 0 : state.practice_hours,
    nightHours: unconfirmed || state.night_hours == null ? 0 : state.night_hours,
    holdDays: unconfirmed ? 0 : holdDays(state.permit_hold),
    driverEdRequired: !unconfirmed && typeof state.driver_ed === "string" && state.driver_ed.trim() !== "",
    practiceLabel,
    nightLabel,
    permitHold: unconfirmed ? "" : (state.permit_hold || ""),
  };
}

function fill(template, map) {
  return template.replace(/__[A-Z0-9_]+__/g, (token) => {
    if (!Object.prototype.hasOwnProperty.call(map, token)) {
      throw new Error(`Missing template token ${token}`);
    }
    return map[token];
  });
}

function jsonScript(value) {
  const json = JSON.stringify(value, null, 2).replace(/</g, "\\u003c");
  return `<script type="application/ld+json">\n${json}\n  </script>`;
}

function crumbNav(items) {
  const parts = items.map((item, index) => {
    const last = index === items.length - 1;
    const inner = last ? esc(item.name) : `<a href="${esc(item.href)}">${esc(item.name)}</a>`;
    const current = last ? ` aria-current="page"` : "";
    return `          <li${current}>${inner}</li>`;
  });
  return `<nav aria-label="Breadcrumb">\n        <ol class="crumb">\n${parts.join("\n")}\n        </ol>\n      </nav>`;
}

function breadcrumbLd(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

function numberCard(value, caption) {
  if (value === 0) throw new Error("Refusing to render 0 hours");
  return `<div><b>${esc(value)}</b><span>${esc(caption)}</span></div>`;
}

function textCard(text, caption) {
  return `<div><b class="is-text">${esc(text)}</b><span>${esc(caption)}</span></div>`;
}

function practiceNote(state) {
  if (state.practice_hours == null) return "";
  const label = clean(state.practice_label);
  if (label.toLowerCase() === `${state.practice_hours} hours`) return "";
  return `<p class="lede">${esc(label)}</p>`;
}

function nightNote(state) {
  if (state.night_hours == null) return "";
  const label = clean(state.night_label);
  if (!label || label.toLowerCase() === `${state.night_hours} hours`) return "";
  return `<p class="lede">${esc(label)}</p>`;
}

function cardsFor(state) {
  const cards = [];
  if (state.practice_hours != null) cards.push(numberCard(state.practice_hours, "practice hours"));
  if (state.night_hours != null) cards.push(numberCard(state.night_hours, "night hours"));
  else cards.push(textCard(nightText(state), "night hours"));
  cards.push(textCard(state.permit_hold ? clean(state.permit_hold) : "Not listed", "permit time"));
  if (state.weather_hours != null) cards.push(numberCard(state.weather_hours, clean(state.weather_label) || "other conditions"));
  else if (state.weather_label) cards.push(textCard(clean(state.weather_label), "other conditions"));
  return `<div class="hour-cards">\n            ${cards.join("\n            ")}\n          </div>`;
}

function nightText(state) {
  const label = clean(state.night_label);
  if (!label || label.toLowerCase() === "not specified") return "Not listed";
  return label;
}

function numbersHtml(state) {
  if (isUnconfirmed(state)) {
    return `<p class="lede">These hours are being confirmed.</p>`;
  }
  if (hasNoSetHours(state)) {
    const extras = [];
    extras.push(textCard(nightText(state), "night hours"));
    extras.push(textCard(state.permit_hold ? clean(state.permit_hold) : "Not listed", "permit time"));
    if (state.weather_hours != null) extras.push(numberCard(state.weather_hours, clean(state.weather_label) || "other conditions"));
    return `<p class="lede">This state lists no set number of supervised practice hours.</p>\n          <div class="hour-cards">\n            ${extras.join("\n            ")}\n          </div>`;
  }
  return [cardsFor(state), practiceNote(state), nightNote(state)].filter(Boolean).join("\n          ");
}

function stagesSection(state) {
  if (isUnconfirmed(state) || !Array.isArray(state.stages) || state.stages.length === 0) return "";
  const items = state.stages.map((stage) => {
    if (stage.total_hours == null || stage.total_hours === 0) {
      throw new Error(`${state.abbr} stage is missing hours`);
    }
    if (stage.night_hours === 0) throw new Error(`${state.abbr} stage uses 0 night hours`);
    let body = `${stage.total_hours} hours`;
    if (stage.night_hours != null) body += `, ${stage.night_hours} at night`;
    return `          <li>\n            <h3>${esc(titleCase(clean(stage.label)))}</h3>\n            <p>${esc(body)}</p>\n          </li>`;
  });
  return `    <section class="reveal">\n      <div class="container">\n        <h2>Hours by Stage</h2>\n        <ul class="stage-list">\n${items.join("\n")}\n        </ul>\n      </div>\n    </section>\n`;
}

function formSection(state) {
  const name = publicFormName(state.form_name);
  const url = (state.form_url || "").trim();
  if (!name && !url) return "";
  if (url && !/^https?:\/\//i.test(url)) throw new Error(`${state.abbr} form URL is not http(s)`);
  const who = esc(possessive(state.name));
  let sentence;
  if (name && url) {
    sentence = `${who} form is the <a href="${esc(url)}">${esc(name)}</a>. Confirm with your state's licensing agency.`;
  } else if (name) {
    sentence = `${who} form is the ${esc(name)}. No download link is listed. Confirm with your state's licensing agency.`;
  } else {
    sentence = `A form link is listed for ${esc(state.name)}. Confirm with your state's licensing agency. <a href="${esc(url)}">Official form</a>.`;
  }
  return `    <section class="reveal">\n      <div class="container">\n        <div class="section-intro">\n          <h2>The State's Own Log Form</h2>\n          <p class="lede">${sentence}</p>\n        </div>\n      </div>\n    </section>\n`;
}

function pager(states, index) {
  const prev = states[index - 1];
  const next = states[index + 1];
  const parts = [];
  if (prev) parts.push(`<a href="/state-driving-hours/${prev.slug}">Previous: ${esc(prev.name)}</a>`);
  parts.push(`<a href="/state-driving-hours">All States</a>`);
  if (next) parts.push(`<a href="/state-driving-hours/${next.slug}">Next: ${esc(next.name)}</a>`);
  return `<nav class="state-pager" aria-label="Other States">\n          ${parts.join("\n          ")}\n        </nav>`;
}

function metaDescription(state) {
  const end = "Confirm with your state's licensing agency before a road test.";
  if (isUnconfirmed(state)) {
    return `${state.name} supervised driving hours are being confirmed. ${end}`;
  }
  if (hasNoSetHours(state)) {
    return `${state.name} lists no set number of supervised practice hours. ${end}`;
  }
  let sentence = `${state.name} lists ${state.practice_hours} supervised practice hours`;
  if (state.night_hours != null) sentence += `, including ${state.night_hours} at night`;
  if (Array.isArray(state.stages) && state.stages.length > 0) sentence += ", in stages";
  return `${sentence}. ${end}`;
}

function pageDocument(parts) {
  const root = process.cwd();
  const document = fs.readFileSync(path.join(root, "templates/document.html"), "utf8");
  const header = fs.readFileSync(path.join(root, "templates/chrome-header.html"), "utf8").trimEnd();
  const footer = fs.readFileSync(path.join(root, "templates/chrome-footer.html"), "utf8").trimEnd();
  const html = fill(document, {
    __TITLE__: esc(parts.title),
    __DESCRIPTION__: esc(parts.description),
    __CANONICAL__: parts.canonical,
    __JSON_LD__: parts.jsonLd,
    __HEADER__: header,
    __MAIN__: parts.main.trimEnd(),
    __FOOTER__: footer,
  });
  return html.split("\n").map((line) => line.trimEnd()).join("\n");
}

function assertClean(file, html) {
  const hit = bannedHit(html);
  if (hit) throw new Error(`${file} contains banned word ${hit}`);
  if (html.includes("__")) throw new Error(`${file} still has a template token`);
  if (/<b>0<\/b>|\b0 hours\b/.test(html)) throw new Error(`${file} renders 0 hours`);
}

function indexPage(data, states) {
  const checked = formatDate(data.as_of);
  const crumbs = [
    { name: "Home", href: "/", url: `${LIVE}/` },
    { name: "State Driving Hours", href: "/state-driving-hours", url: `${LIVE}/state-driving-hours` },
  ];
  const rows = states.map((state) => {
    const practice = isUnconfirmed(state) ? "Hours are being confirmed" : (clean(state.practice_label) || "Not listed");
    const night = isUnconfirmed(state) ? "Hours are being confirmed" : (nightLabelForTable(state) || "Not listed");
    const permit = state.permit_hold && !isUnconfirmed(state) ? clean(state.permit_hold) : "Not listed";
    return `              <tr>\n                <th scope="row"><a href="/state-driving-hours/${state.slug}">${esc(state.name)}</a></th>\n                <td data-label="Practice Hours">${esc(practice)}</td>\n                <td data-label="Night Hours">${esc(night)}</td>\n                <td data-label="Permit Time">${esc(permit)}</td>\n              </tr>`;
  }).join("\n");
  const mainTemplate = fs.readFileSync(path.join(process.cwd(), "templates/state-index-main.html"), "utf8");
  const main = fill(mainTemplate, {
    __BREADCRUMB__: crumbNav(crumbs),
    __ROWS__: rows,
    __CHECKED__: esc(checked),
  });
  const title = "Supervised Driving Hours by State | LicenseLogger";
  const description = "See the supervised practice hours, night hours and permit time listed for all 50 states and DC. Confirm with your state's licensing agency before a road test.";
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Supervised Driving Hours by State",
    numberOfItems: states.length,
    itemListElement: states.map((state, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: state.name,
      url: `${LIVE}/state-driving-hours/${state.slug}`,
    })),
  };
  return pageDocument({
    title,
    description,
    canonical: `${LIVE}/state-driving-hours`,
    jsonLd: `${jsonScript(breadcrumbLd(crumbs))}\n  ${jsonScript(itemList)}`,
    main,
  });
}

function nightLabelForTable(state) {
  const night = clean(state.night_label);
  if (!state.weather_label) return night;
  const weather = clean(state.weather_label);
  return night ? `${night}. ${weather}` : weather;
}

function statePage(states, index) {
  const state = states[index];
  const pageTemplate = fs.readFileSync(path.join(process.cwd(), "templates/state-page-main.html"), "utf8");
  for (const [question, answer] of FAQ) {
    if (!pageTemplate.includes(question) || !pageTemplate.includes(answer)) {
      throw new Error("State page template FAQ does not match the shared FAQ copy");
    }
  }
  const crumbs = [
    { name: "Home", href: "/", url: `${LIVE}/` },
    { name: "State Driving Hours", href: "/state-driving-hours", url: `${LIVE}/state-driving-hours` },
    { name: state.name, href: `/state-driving-hours/${state.slug}`, url: `${LIVE}/state-driving-hours/${state.slug}` },
  ];
  const pending = state.pending_change_on
    ? `<p class="lede">New rules start ${esc(formatDate(state.pending_change_on))}.</p>`
    : "";
  const main = fill(pageTemplate, {
    __BREADCRUMB__: crumbNav(crumbs),
    __H1__: esc(`${state.name} Supervised Driving Hours`),
    __NUMBERS__: numbersHtml(state),
    __CHECKED__: esc(formatDate(state.last_checked)),
    __PENDING__: pending,
    __STAGES__: stagesSection(state),
    __FORM_SECTION__: formSection(state),
    __STATE_NAME__: esc(state.name),
    __POSSESSIVE__: esc(possessive(state.name)),
    __PAGER__: pager(states, index),
  });
  const title = `${state.name} Supervised Driving Hours and Permit Time | LicenseLogger`;
  if (title.length > 79) throw new Error(`${state.abbr} title is ${title.length} characters`);
  const description = metaDescription(state);
  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map(([question, answer]) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  };
  return pageDocument({
    title,
    description,
    canonical: `${LIVE}/state-driving-hours/${state.slug}`,
    jsonLd: `${jsonScript(breadcrumbLd(crumbs))}\n  ${jsonScript(faqLd)}`,
    main,
  });
}

function logPage(states) {
  const forms = [];
  for (const state of states) {
    const name = publicFormName(state.form_name);
    const url = (state.form_url || "").trim();
    if (!name || !url) continue;
    if (!/^https?:\/\//i.test(url)) throw new Error(`${state.abbr} form URL is not http(s)`);
    forms.push({ state, name, url });
  }
  if (forms.length === 0) throw new Error("No official state forms to list");
  const rows = forms.map(({ state, name, url }) => (
    `              <tr>\n                <th scope="row"><a href="/state-driving-hours/${state.slug}">${esc(state.name)}</a></th>\n                <td data-label="Official Form"><a href="${esc(url)}">${esc(name)}</a></td>\n              </tr>`
  )).join("\n");
  const crumbs = [
    { name: "Home", href: "/", url: `${LIVE}/` },
    { name: "Driving Log Template", href: "/templates/supervised-driving-log", url: `${LIVE}/templates/supervised-driving-log` },
  ];
  const mainTemplate = fs.readFileSync(path.join(process.cwd(), "templates/log-page-main.html"), "utf8");
  const main = fill(mainTemplate, {
    __BREADCRUMB__: crumbNav(crumbs),
    __FORM_ROWS__: rows,
  });
  const title = "Free Supervised Driving Log Template | LicenseLogger";
  const description = "Download a free printable driving log with date, time, day or night, miles, skills practiced and supervisor signature. Find your state's own form too.";
  const creative = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: "Free Supervised Driving Log Template",
    description,
    url: `${LIVE}/templates/supervised-driving-log`,
    isAccessibleForFree: true,
    publisher: {
      "@type": "Organization",
      name: "LicenseLogger",
      url: `${LIVE}/`,
    },
  };
  return pageDocument({
    title,
    description,
    canonical: `${LIVE}/templates/supervised-driving-log`,
    jsonLd: `${jsonScript(creative)}\n  ${jsonScript(breadcrumbLd(crumbs))}`,
    main,
  });
}

function sitemapXml(data) {
  const urls = sitemapLocs(data).map((loc) => `  <url><loc>${loc}</loc></url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

function statesJson(states) {
  return `${JSON.stringify(states.map(pickerRecord), null, 2)}\n`;
}

export function buildOutput(data) {
  const states = sortedStates(data);
  const slugs = new Set();
  for (const state of states) {
    if (!/^[a-z0-9-]+$/.test(state.slug || "")) throw new Error(`Bad slug for ${state.name}`);
    if (slugs.has(state.slug)) throw new Error(`Duplicate slug ${state.slug}`);
    slugs.add(state.slug);
    if (!state.name || !state.abbr) throw new Error("State is missing name or abbr");
  }
  const files = new Map();
  files.set("states.json", statesJson(states));
  files.set("sitemap.xml", sitemapXml(data));
  const index = indexPage(data, states);
  assertClean("state-driving-hours.html", index);
  files.set("state-driving-hours.html", index.endsWith("\n") ? index : `${index}\n`);
  const log = logPage(states);
  const logFile = "templates/supervised-driving-log.html";
  assertClean(logFile, log);
  files.set(logFile, log.endsWith("\n") ? log : `${log}\n`);
  states.forEach((state, indexNumber) => {
    const html = statePage(states, indexNumber);
    const rel = `state-driving-hours/${state.slug}.html`;
    assertClean(rel, html);
    files.set(rel, html.endsWith("\n") ? html : `${html}\n`);
  });
  const descriptions = [...files.entries()]
    .filter(([file]) => file.endsWith(".html"))
    .map(([file, html]) => {
      const match = html.match(/<meta name="description" content="([^"]*)"/);
      return [file, match ? match[1] : ""];
    });
  const seen = new Map();
  for (const [file, description] of descriptions) {
    if (!description) throw new Error(`${file} is missing a description`);
    if (seen.has(description)) throw new Error(`${file} description duplicates ${seen.get(description)}`);
    seen.set(description, file);
  }
  return files;
}

function writeOutput(files, check) {
  const diffs = [];
  for (const [rel, contents] of files) {
    const current = fs.existsSync(rel) ? fs.readFileSync(rel, "utf8") : null;
    if (current !== contents) {
      diffs.push(rel);
      if (!check) {
        fs.mkdirSync(path.dirname(rel), { recursive: true });
        fs.writeFileSync(rel, contents);
      }
    }
  }
  const dir = "state-driving-hours";
  const expected = new Set(
    [...files.keys()]
      .filter((rel) => rel.startsWith(`${dir}/`))
      .map((rel) => path.basename(rel)),
  );
  if (fs.existsSync(dir)) {
    for (const name of fs.readdirSync(dir)) {
      if (!name.endsWith(".html")) continue;
      if (expected.has(name)) continue;
      diffs.push(`${dir}/${name}`);
      if (!check) fs.unlinkSync(path.join(dir, name));
    }
  }
  return diffs;
}

function main() {
  const check = process.argv.includes("--check");
  let data;
  try {
    data = loadStates();
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
  const files = buildOutput(data);
  const diffs = writeOutput(files, check);
  if (check) {
    if (diffs.length > 0) {
      console.error(`check:states ${diffs.length} file${diffs.length === 1 ? "" : "s"} differ from a fresh build`);
      for (const file of diffs) console.error(`stale ${file}`);
      process.exit(1);
    }
    console.log(`check:states ${files.size} files match`);
    return;
  }
  console.log(`build:states wrote ${files.size} files`);
}

const invoked = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invoked) main();
