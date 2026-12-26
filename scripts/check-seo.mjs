import fs from "node:fs";
import { canonicalFor, contentPages, htmlFileFor } from "./pages.mjs";
import { loadStates, sitemapLocs } from "./build-state-pages.mjs";

const failures = [];
const notes = [];

function fail(message) {
  failures.push(message);
  console.error(`check:seo ${message}`);
}

function note(message) {
  notes.push(message);
  console.log(`check:seo ${message}`);
}

const htmlFiles = [...contentPages().map((page) => htmlFileFor(page.path)), "og.html"].filter((name, index, all) => (
  fs.existsSync(name) && all.indexOf(name) === index
));
const headerFiles = ["_headers", "headers", "_headers.json"].filter((name) => fs.existsSync(name));
const publicHtml = htmlFiles.filter((name) => name !== "og.html");
const noindexWord = /noindex/i;
const liveOrigin = "https://licenselogger.com";

function attr(tag, name) {
  const match = tag.match(new RegExp(`${name}\\s*=\\s*(["'])([\\s\\S]*?)\\1`, "i"));
  return match ? match[2] : "";
}

function tags(html, pattern) {
  return html.match(pattern) || [];
}

function decode(text) {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'");
}

function norm(text) {
  return decode(text).replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

function jsonLdBlocks(html) {
  const blocks = [];
  const pattern = /<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  for (const match of html.matchAll(pattern)) {
    try {
      blocks.push(JSON.parse(match[1]));
    } catch (error) {
      blocks.push({ __error: error.message, __raw: match[1] });
    }
  }
  return blocks;
}

function typesOf(node, found = []) {
  if (!node || typeof node !== "object") return found;
  if (Array.isArray(node)) {
    for (const item of node) typesOf(item, found);
    return found;
  }
  if (node["@type"]) {
    const value = node["@type"];
    found.push(...(Array.isArray(value) ? value : [value]));
  }
  for (const value of Object.values(node)) {
    if (value && typeof value === "object") typesOf(value, found);
  }
  return found;
}

function hasKey(node, key) {
  if (!node || typeof node !== "object") return false;
  if (Array.isArray(node)) return node.some((item) => hasKey(item, key));
  if (Object.prototype.hasOwnProperty.call(node, key)) return true;
  return Object.values(node).some((value) => hasKey(value, key));
}

for (const file of [...htmlFiles, ...headerFiles]) {
  const text = fs.readFileSync(file, "utf8");
  if (file === "og.html") {
    if (!noindexWord.test(text)) fail("og.html is the OG render sheet and must stay noindex");
    else note("og.html is the OG render sheet and stays noindex");
    continue;
  }
  if (file.endsWith(".html")) {
    const robotsMeta = tags(
      text,
      /<meta\b[^>]*(?:name|http-equiv)\s*=\s*["'](?:robots|googlebot)["'][^>]*>/gi,
    );
    for (const tag of robotsMeta) {
      if (noindexWord.test(tag)) fail(`${file} has a noindex robots meta`);
    }
  } else if (noindexWord.test(text)) {
    fail(`${file} has noindex`);
  }
  const headerTag = text.match(/http-equiv\s*=\s*["']x-robots-tag["'][^>]*/gi) || [];
  for (const tag of headerTag) {
    if (noindexWord.test(tag)) fail(`${file} has an X-Robots-Tag noindex`);
  }
  if (/\[YOUR PRICE\]/i.test(text)) fail(`${file} contains [YOUR PRICE]`);
}

for (const file of publicHtml) {
  const text = fs.readFileSync(file, "utf8");
  const canonicals = tags(text, /<link\b[^>]*rel\s*=\s*["']canonical["'][^>]*>/gi);
  const expected = canonicalFor(file);
  const needsOg = file === "index.html" || file === "families.html" || file === "state-driving-hours.html" || file.startsWith("state-driving-hours/") || file === "templates/supervised-driving-log.html" || file === "alternatives/driving-log-apps.html";
  if (expected) {
    if (canonicals.length !== 1) fail(`${file} has ${canonicals.length} canonical links; expected 1`);
    else if (attr(canonicals[0], "href") !== expected) {
      fail(`canonical on ${file} is ${attr(canonicals[0], "href") || "missing"}; expected ${expected}`);
    }
  }
  for (const tag of canonicals) {
    const href = attr(tag, "href");
    if (!href.startsWith(`${liveOrigin}/`) && href !== `${liveOrigin}/`) {
      fail(`${file} canonical is not on ${liveOrigin}: ${href}`);
    }
  }
  const ogUrls = tags(text, /<meta\b[^>]*property\s*=\s*["']og:url["'][^>]*>/gi);
  if (needsOg && expected) {
    if (ogUrls.length !== 1) fail(`${file} has ${ogUrls.length} og:url tags; expected 1`);
    else if (attr(ogUrls[0], "content") !== expected) {
      fail(`${file} og:url is ${attr(ogUrls[0], "content") || "missing"}; expected ${expected}`);
    }
  }
  for (const tag of ogUrls) {
    const content = attr(tag, "content");
    if (!content.startsWith(liveOrigin)) fail(`${file} og:url is not on ${liveOrigin}: ${content}`);
  }
}
note("canonical on / is https://licenselogger.com/");
note("canonical on /families is https://licenselogger.com/families");

const aiCrawlers = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "PerplexityBot",
  "Google-Extended",
  "Applebot-Extended",
];

if (!fs.existsSync("robots.txt")) {
  fail("robots.txt is missing");
} else {
  const robots = fs.readFileSync("robots.txt", "utf8").replace(/\r\n/g, "\n");
  if (noindexWord.test(robots)) fail("robots.txt contains noindex");
  const groups = robots.split(/\n\s*\n/).map((group) => group.trim()).filter(Boolean);
  const star = groups.find((group) => /^User-agent:\s*\*/m.test(group));
  if (!star || !/^Allow:\s*\/\s*$/m.test(star)) {
    fail("robots.txt is missing a User-agent: * group with Allow: /");
  }
  for (const name of aiCrawlers) {
    const count = robots.split(name).length - 1;
    if (count !== 1) fail(`robots.txt lists ${name} ${count} times; expected once`);
    const group = groups.find((block) => new RegExp(`^User-agent:\\s*${name}\\s*$`, "m").test(block));
    if (!group || !/^Allow:\s*\/\s*$/m.test(group)) {
      fail(`robots.txt has no Allow: / group for ${name}`);
    }
  }
  const sitemaps = robots.match(/^Sitemap:\s*\S+/gm) || [];
  if (sitemaps.length !== 1 || sitemaps[0] !== "Sitemap: https://licenselogger.com/sitemap.xml") {
    fail(`robots.txt sitemap line is ${sitemaps.join(" | ") || "missing"}`);
  } else {
    note("robots.txt allows * and the seven AI crawlers, and names the sitemap");
  }
}

let sitemapLocList = [];
try {
  sitemapLocList = sitemapLocs(loadStates());
} catch (error) {
  fail(error.message);
}

if (!fs.existsSync("sitemap.xml")) {
  fail("sitemap.xml is missing");
} else {
  const sitemap = fs.readFileSync("sitemap.xml", "utf8");
  if (!sitemap.includes("<urlset") || !sitemap.includes("</urlset>")) fail("sitemap.xml is not a urlset");
  const locs = [...sitemap.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map((match) => match[1]);
  const missing = sitemapLocList.filter((loc) => !locs.includes(loc));
  const extra = locs.filter((loc) => !sitemapLocList.includes(loc));
  if (missing.length || extra.length || locs.length !== sitemapLocList.length) {
    fail(`sitemap.xml is missing ${missing.length} URLs and has ${extra.length} unexpected URLs`);
  } else {
    note(`sitemap.xml lists ${locs.length} URLs, including the state hour pages`);
  }
}

if (!fs.existsSync("llms.txt")) {
  fail("llms.txt is missing");
} else {
  const llms = fs.readFileSync("llms.txt", "utf8");
  if (llms.trim() === "") fail("llms.txt is empty");
  const required = [
    "LicenseLogger",
    "driving school",
    "invite",
    "Every minute behind the wheel counts",
    "time, miles",
    "50 states and DC",
    "Families and students never pay",
    "https://licenselogger.com/",
    "https://licenselogger.com/families",
    "https://licenselogger.com/privacy.html",
    "https://licenselogger.com/terms.html",
    "https://licenselogger.com/state-driving-hours",
    "https://licenselogger.com/templates/supervised-driving-log",
    "https://licenselogger.com/alternatives/driving-log-apps",
  ];
  for (const phrase of required) {
    if (!llms.includes(phrase)) fail(`llms.txt is missing ${JSON.stringify(phrase)}`);
  }
  if (/DMV|\$\d|per month|per download|\[YOUR PRICE\]/i.test(llms)) {
    fail("llms.txt includes a price, a DMV trust claim, or a price placeholder");
  }
  note("llms.txt describes LicenseLogger, the invite, and the public pages");
}

const home = fs.readFileSync("index.html", "utf8");
const families = fs.readFileSync("families.html", "utf8");

if (!home.includes("Pricing Coming Soon")) fail("index.html does not show Pricing Coming Soon");
if (!home.includes("<!-- pricing: replace with plan cards when D2 is set -->")) {
  fail("index.html is missing the pricing replacement comment");
}
if (!home.includes('href="/families"')) fail('index.html does not link to /families');
if (/href=["']families\.html["']/.test(home)) fail("index.html still links to families.html");
function navBlock(html, label) {
  const match = html.match(new RegExp(`<nav\\b[^>]*aria-label=["']${label}["'][^>]*>[\\s\\S]*?<\\/nav>`, "i"));
  return match ? match[0] : "";
}
if (!navBlock(home, "Main").includes('href="/families"')) fail("main nav does not link to /families");
if (!navBlock(home, "Footer").includes('href="/families"')) fail("footer does not link to /families");
if (!navBlock(families, "Main").includes('href="/families"')) fail("families main nav does not link to /families");
if (!navBlock(families, "Footer").includes('href="/families"')) fail("families footer does not link to /families");
if (!home.includes(">See Every State<")) fail("home state section does not link See Every State");
if (!navBlock(home, "Footer").includes('href="/state-driving-hours"')) fail("home footer does not link the state index");
if (!navBlock(families, "Footer").includes('href="/state-driving-hours"')) fail("families footer does not link the state index");
const templateHref = 'href="/templates/supervised-driving-log"';
if (!navBlock(home, "Footer").includes(templateHref)) fail("home footer does not link the driving log template");
if (!navBlock(families, "Footer").includes(templateHref)) fail("families footer does not link the driving log template");
const appsHref = 'href="/alternatives/driving-log-apps"';
if (!home.includes(appsHref)) fail("home does not link the driving log apps page");
if (!navBlock(home, "Footer").includes(appsHref)) fail("home footer does not link the driving log apps page");
if (!navBlock(families, "Footer").includes(appsHref)) fail("families footer does not link the driving log apps page");
if (!families.includes('>Free Supervised Driving Log Template</a>')) {
  fail("families page does not link the driving log template in the body");
}

const homeBlocks = jsonLdBlocks(home);
const homeBad = homeBlocks.filter((block) => block.__error);
for (const block of homeBad) fail(`index.html JSON-LD does not parse: ${block.__error}`);
const homeTypes = homeBlocks.filter((block) => !block.__error).map((block) => block["@type"]);
for (const type of ["Organization", "SoftwareApplication", "FAQPage"]) {
  if (!homeTypes.includes(type)) fail(`index.html is missing ${type} JSON-LD`);
}
if (homeTypes.length !== 3) fail(`index.html has ${homeTypes.length} JSON-LD blocks; expected Organization, SoftwareApplication, FAQPage`);

const org = homeBlocks.find((block) => block["@type"] === "Organization");
if (org) {
  if (org.name !== "LicenseLogger") fail(`Organization name is ${org.name}`);
  if (org.url !== "https://licenselogger.com/") fail(`Organization url is ${org.url}`);
  if (!org.logo || !String(org.logo).startsWith("https://licenselogger.com/")) {
    fail(`Organization logo is ${org.logo || "missing"}`);
  }
  if (!org.parentOrganization || org.parentOrganization.name !== "UltraForge LLC") {
    fail("Organization does not name UltraForge LLC as the operator");
  }
}

const app = homeBlocks.find((block) => block["@type"] === "SoftwareApplication");
if (app) {
  const descriptionTag = tags(home, /<meta\b[^>]*name\s*=\s*["']description["'][^>]*>/i)[0] || "";
  const description = attr(descriptionTag, "content");
  if (app.name !== "LicenseLogger") fail(`SoftwareApplication name is ${app.name}`);
  if (app.applicationCategory !== "BusinessApplication") {
    fail(`SoftwareApplication category is ${app.applicationCategory}`);
  }
  if (app.url !== "https://licenselogger.com/") fail(`SoftwareApplication url is ${app.url}`);
  if (app.description !== description) fail("SoftwareApplication description does not match the page meta description");
  if (hasKey(app, "offers") || hasKey(app, "aggregateRating")) {
    fail("SoftwareApplication includes offers or aggregateRating");
  }
}

const faq = homeBlocks.find((block) => block["@type"] === "FAQPage");
const faqSection = home.match(/<section class="faq[\s\S]*?<\/section>/);
const visible = faqSection
  ? [...faqSection[0].matchAll(/<summary>([\s\S]*?)<\/summary>\s*<p>([\s\S]*?)<\/p>/g)].map((match) => ({
    q: norm(match[1]),
    a: norm(match[2]),
  }))
  : [];
if (!faq || !Array.isArray(faq.mainEntity)) {
  fail("FAQPage JSON-LD is missing mainEntity");
} else if (faq.mainEntity.length !== visible.length) {
  fail(`FAQPage has ${faq.mainEntity.length} entries; the page shows ${visible.length}`);
} else {
  let faqMatches = true;
  faq.mainEntity.forEach((entry, index) => {
    const question = norm(entry.name || "");
    const answer = norm(entry.acceptedAnswer && entry.acceptedAnswer.text ? entry.acceptedAnswer.text : "");
    if (entry["@type"] !== "Question") {
      faqMatches = false;
      fail(`FAQ entry ${index + 1} is not a Question`);
    }
    if (question !== visible[index].q) {
      faqMatches = false;
      fail(`FAQ question ${index + 1} does not match the visible summary`);
    }
    if (answer !== visible[index].a) {
      faqMatches = false;
      fail(`FAQ answer ${index + 1} does not match the visible text`);
    }
  });
  if (faqMatches) note("FAQPage entries match the visible FAQ");
}

const familyBlocks = jsonLdBlocks(families);
for (const block of familyBlocks) {
  if (block.__error) fail(`families.html JSON-LD does not parse: ${block.__error}`);
}
const familyTypes = typesOf(familyBlocks.filter((block) => !block.__error));
if (familyTypes.includes("FAQPage")) fail("families.html has FAQPage JSON-LD");
if (!familyTypes.includes("Organization")) fail("families.html is missing Organization JSON-LD");
const familyOrg = familyBlocks.find((block) => block["@type"] === "Organization");
if (familyOrg && familyOrg.url !== "https://licenselogger.com/") {
  fail(`families Organization url is ${familyOrg.url}`);
}

let parsed = 0;
for (const file of htmlFiles) {
  const blocks = jsonLdBlocks(fs.readFileSync(file, "utf8"));
  for (const block of blocks) {
    parsed += 1;
    if (block.__error) fail(`${file} JSON-LD block ${parsed} does not parse: ${block.__error}`);
  }
}
note(`${parsed} JSON-LD block${parsed === 1 ? "" : "s"} parsed`);

const stateFiles = htmlFiles.filter((file) => file === "state-driving-hours.html" || file.startsWith("state-driving-hours/"));
const seenTitles = new Map();
const seenDescriptions = new Map();
for (const file of stateFiles) {
  const text = fs.readFileSync(file, "utf8");
  const h1s = [...text.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
  if (h1s.length !== 1) fail(`${file} has ${h1s.length} h1 elements`);
  const title = norm((text.match(/<title>([\s\S]*?)<\/title>/i) || [])[1] || "");
  const descriptionTag = tags(text, /<meta\b[^>]*name\s*=\s*["']description["'][^>]*>/i)[0] || "";
  const description = norm(attr(descriptionTag, "content"));
  if (!title) fail(`${file} is missing a title`);
  if (!description) fail(`${file} is missing a meta description`);
  if (seenTitles.has(title)) fail(`${file} title duplicates ${seenTitles.get(title)}`);
  else seenTitles.set(title, file);
  if (seenDescriptions.has(description)) fail(`${file} description duplicates ${seenDescriptions.get(description)}`);
  else seenDescriptions.set(description, file);
  if (/noindex/i.test(text)) fail(`${file} has noindex`);
  const blocks = jsonLdBlocks(text).filter((block) => !block.__error);
  const types = blocks.map((block) => block["@type"]);
  if (!types.includes("BreadcrumbList")) fail(`${file} is missing BreadcrumbList JSON-LD`);
  const crumbs = blocks.find((block) => block["@type"] === "BreadcrumbList");
  const items = crumbs && Array.isArray(crumbs.itemListElement) ? crumbs.itemListElement : [];
  if (!items[0] || items[0].name !== "Home" || !items[1] || items[1].name !== "State Driving Hours") {
    fail(`${file} breadcrumb does not start Home / State Driving Hours`);
  }
  if (file === "state-driving-hours.html") {
    if (items.length !== 2) fail("state index breadcrumb length is not 2");
    if (types.includes("FAQPage")) fail("state index has FAQPage JSON-LD");
    const list = blocks.find((block) => block["@type"] === "ItemList");
    const urls = list && Array.isArray(list.itemListElement) ? list.itemListElement.map((item) => item.url) : [];
    const expectedUrls = sitemapLocList.filter((loc) => loc.includes("/state-driving-hours/"));
    if (urls.length !== 51 || urls.join("\n") !== expectedUrls.join("\n")) {
      fail("state index ItemList does not list the 51 state pages");
    }
  } else {
    if (items.length !== 3) fail(`${file} breadcrumb length is not 3`);
    if (!types.includes("FAQPage")) fail(`${file} is missing FAQPage JSON-LD`);
    const faqBlock = blocks.find((block) => block["@type"] === "FAQPage");
    const faqSection = text.match(/<section class="faq[\s\S]*?<\/section>/);
    const visible = faqSection
      ? [...faqSection[0].matchAll(/<summary>([\s\S]*?)<\/summary>\s*<p>([\s\S]*?)<\/p>/g)].map((match) => ({
        q: norm(match[1]),
        a: norm(match[2]),
      }))
      : [];
    if (!faqBlock || !Array.isArray(faqBlock.mainEntity) || faqBlock.mainEntity.length !== visible.length || visible.length !== 2) {
      fail(`${file} FAQPage does not match the two visible questions`);
    } else {
      faqBlock.mainEntity.forEach((entry, index) => {
        const question = norm(entry.name || "");
        const answer = norm(entry.acceptedAnswer && entry.acceptedAnswer.text ? entry.acceptedAnswer.text : "");
        if (question !== visible[index].q || answer !== visible[index].a) {
          fail(`${file} FAQ entry ${index + 1} does not match the visible text`);
        }
      });
    }
  }
}
if (stateFiles.length !== 52) fail(`expected 52 state hour files, found ${stateFiles.length}`);

const logFile = "templates/supervised-driving-log.html";
if (!fs.existsSync(logFile)) {
  fail(`${logFile} is missing`);
} else {
  const text = fs.readFileSync(logFile, "utf8");
  const blocks = jsonLdBlocks(text).filter((block) => !block.__error);
  const types = blocks.map((block) => block["@type"]);
  if (!types.includes("CreativeWork")) fail(`${logFile} is missing CreativeWork JSON-LD`);
  if (!types.includes("BreadcrumbList")) fail(`${logFile} is missing BreadcrumbList JSON-LD`);
  const work = blocks.find((block) => block["@type"] === "CreativeWork");
  if (!work || work.isAccessibleForFree !== true) fail(`${logFile} CreativeWork is not free`);
  if (work && work.url !== "https://licenselogger.com/templates/supervised-driving-log") {
    fail(`${logFile} CreativeWork url is ${work.url || "missing"}`);
  }
  if (/<input\b[^>]*type\s*=\s*["']email["']/i.test(text)) fail(`${logFile} has an email field`);
}

const appsFile = "alternatives/driving-log-apps.html";
if (!fs.existsSync(appsFile)) {
  fail(`${appsFile} is missing`);
} else {
  const text = fs.readFileSync(appsFile, "utf8");
  const blocks = jsonLdBlocks(text).filter((block) => !block.__error);
  const types = blocks.map((block) => block["@type"]);
  if (!types.includes("WebPage")) fail(`${appsFile} is missing WebPage JSON-LD`);
  if (!types.includes("BreadcrumbList")) fail(`${appsFile} is missing BreadcrumbList JSON-LD`);
  if (types.includes("AggregateRating") || types.includes("Review") || hasKey(blocks, "aggregateRating")) {
    fail(`${appsFile} includes a rating`);
  }
  const pageLd = blocks.find((block) => block["@type"] === "WebPage");
  if (pageLd && pageLd.url !== "https://licenselogger.com/alternatives/driving-log-apps") {
    fail(`${appsFile} WebPage url is ${pageLd.url || "missing"}`);
  }
  const crumbs = blocks.find((block) => block["@type"] === "BreadcrumbList");
  const items = crumbs && Array.isArray(crumbs.itemListElement) ? crumbs.itemListElement : [];
  if (!items[0] || items[0].name !== "Home") fail(`${appsFile} breadcrumb does not start at Home`);
  const stateIndex = fs.existsSync("state-driving-hours.html")
    ? fs.readFileSync("state-driving-hours.html", "utf8")
    : "";
  if (!stateIndex.includes('href="/alternatives/driving-log-apps"')) {
    fail("state index does not link the driving log apps page");
  }
}

if (failures.length > 0) process.exit(1);
