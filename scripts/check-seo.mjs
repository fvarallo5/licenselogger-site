import fs from "node:fs";
import path from "node:path";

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

const htmlFiles = fs.readdirSync(".").filter((name) => name.endsWith(".html"));
const headerFiles = ["_headers", "headers", "_headers.json"].filter((name) => fs.existsSync(name));

const noindexWord = /noindex/i;

for (const file of [...htmlFiles, ...headerFiles]) {
  const text = fs.readFileSync(file, "utf8");
  if (file === "og.html") {
    if (noindexWord.test(text)) {
      note("og.html is the OG render sheet and keeps noindex until S01 replaces it");
    }
    continue;
  }
  if (file.endsWith(".html")) {
    const robotsMeta = text.match(
      /<meta\b[^>]*(?:name|http-equiv)\s*=\s*["'](?:robots|googlebot)["'][^>]*>/gi,
    ) || [];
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
}

const home = fs.readFileSync("index.html", "utf8");
const canonicalTags = home.match(/<link\b[^>]*rel\s*=\s*["']canonical["'][^>]*>/gi) || [];
if (canonicalTags.length !== 1) {
  fail(`index.html has ${canonicalTags.length} canonical links; expected 1`);
} else {
  const href = canonicalTags[0].match(/href\s*=\s*["']([^"']+)["']/i);
  if (!href || href[1] !== "https://licenselogger.com/") {
    fail(`canonical on / is ${href ? href[1] : "missing"}; expected https://licenselogger.com/`);
  } else {
    note("canonical on / is https://licenselogger.com/");
  }
}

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
  note("skip robots.txt AI crawlers until S03 adds robots.txt");
} else {
  const robots = fs.readFileSync("robots.txt", "utf8");
  if (noindexWord.test(robots)) fail("robots.txt contains noindex");
  const present = aiCrawlers.filter((name) => robots.includes(name));
  if (present.length === 0) {
    note("skip AI crawler list until S03 adds it to robots.txt");
  } else {
    for (const name of aiCrawlers) {
      const count = robots.split(name).length - 1;
      if (count !== 1) fail(`robots.txt lists ${name} ${count} times; expected once`);
    }
  }
}

if (!fs.existsSync("sitemap.xml")) {
  note("skip sitemap.xml until S03 adds it");
} else {
  const sitemap = fs.readFileSync("sitemap.xml", "utf8");
  if (!sitemap.includes("<urlset") || !sitemap.includes("</urlset>")) {
    fail("sitemap.xml is not a urlset");
  } else if (!sitemap.includes("https://licenselogger.com/")) {
    fail("sitemap.xml does not list https://licenselogger.com/");
  } else {
    note("sitemap.xml exists");
  }
}

if (!fs.existsSync("llms.txt")) {
  note("skip llms.txt until S03 adds it");
} else if (fs.readFileSync("llms.txt", "utf8").trim() === "") {
  fail("llms.txt is empty");
} else {
  note("llms.txt exists");
}

const jsonLd = /<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
let blocks = 0;
for (const file of htmlFiles) {
  const text = fs.readFileSync(file, "utf8");
  for (const match of text.matchAll(jsonLd)) {
    blocks += 1;
    try {
      JSON.parse(match[1]);
    } catch (error) {
      fail(`${file} JSON-LD block ${blocks} does not parse: ${error.message}`);
    }
  }
}
note(`${blocks} JSON-LD block${blocks === 1 ? "" : "s"} parsed`);

if (failures.length > 0) process.exit(1);
