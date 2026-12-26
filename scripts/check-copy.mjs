import fs from "node:fs";
import {
  bannedHit,
  formatDate,
  hasNoSetHours,
  isUnconfirmed,
  loadStates,
  sortedStates,
  titleCase,
} from "./build-state-pages.mjs";

const failures = [];

function fail(message) {
  failures.push(message);
  console.error(`check:copy ${message}`);
}

let data;
try {
  data = loadStates();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

const files = ["state-driving-hours.html"];
for (const state of sortedStates(data)) files.push(`state-driving-hours/${state.slug}.html`);
const templateHref = 'href="/templates/supervised-driving-log"';

for (const file of files) {
  if (!fs.existsSync(file)) {
    fail(`${file} is missing`);
    continue;
  }
  const html = fs.readFileSync(file, "utf8");
  const hit = bannedHit(html);
  if (hit) fail(`${file} contains banned word ${hit}`);
  if (/<b>0<\/b>|\b0 hours\b|\b0 at night\b/.test(html)) fail(`${file} shows 0 hours`);
  if (file.startsWith("state-driving-hours/") && !html.includes(templateHref)) {
    fail(`${file} does not link the driving log template`);
  }
}

const appsPage = "alternatives/driving-log-apps.html";
if (!fs.existsSync(appsPage)) {
  fail(`${appsPage} is missing`);
} else {
  const html = fs.readFileSync(appsPage, "utf8");
  const hit = bannedHit(html);
  if (hit) fail(`${appsPage} contains banned word ${hit}`);
  const phrases = [
    "Family driving log apps help a parent and teen record practice drives.",
    "The school still has to bring those drives together with its own lessons, signatures and the state's hour rules.",
    "Pricing Coming Soon",
    "Families and Students Never Pay",
    "Families and students never pay.",
    "Usually no",
    "Varies",
    ">Today<",
    ">Schedule<",
    ">Students<",
    ">Sign-Offs<",
    ">Money<",
    ">Cars &amp; Lots<",
  ];
  for (const phrase of phrases) {
    if (!html.includes(phrase)) fail(`${appsPage} is missing ${JSON.stringify(phrase)}`);
  }
  if (/GoTime|aggregateRating|reviewCount/i.test(html)) {
    fail(`${appsPage} names a product or adds a rating`);
  }
}

const logPage = "templates/supervised-driving-log.html";
if (!fs.existsSync(logPage)) {
  fail(`${logPage} is missing`);
} else {
  const html = fs.readFileSync(logPage, "utf8");
  const hit = bannedHit(html);
  if (hit) fail(`${logPage} contains banned word ${hit}`);
  const phrases = [
    "Some states ask for their own form. Check with your state's licensing agency.",
    "Every minute behind the wheel counts, parking practice included.",
    "It isn't a state filing.",
    templateHref,
  ];
  for (const phrase of phrases) {
    if (!html.includes(phrase)) fail(`${logPage} is missing ${JSON.stringify(phrase)}`);
  }
}

const csvPath = "assets/templates/supervised-driving-log.csv";
const csvHeader = "Date,Start Time,End Time,Total Minutes,Day or Night,Miles,Skills Practiced,Supervisor Name,Supervisor Signature";
if (!fs.existsSync(csvPath)) {
  fail(`${csvPath} is missing`);
} else {
  const csv = fs.readFileSync(csvPath, "utf8").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const lines = csv.split("\n").filter((line) => line.length > 0);
  if (lines[0] !== csvHeader) fail(`${csvPath} header is ${JSON.stringify(lines[0] || "")}`);
  if (lines.length !== 16) fail(`${csvPath} has ${lines.length} rows; expected a header and 15 blank rows`);
  for (const line of lines) {
    if (/^[=+\-@]/.test(line) || /,[=+\-@]/.test(line)) fail(`${csvPath} has a formula-injection prefix`);
  }
  for (const line of lines.slice(1)) {
    if (line !== ",,,,,,,,") fail(`${csvPath} blank row is ${JSON.stringify(line)}`);
  }
}

for (const state of sortedStates(data)) {
  const file = `state-driving-hours/${state.slug}.html`;
  if (!fs.existsSync(file)) continue;
  const html = fs.readFileSync(file, "utf8");
  if (hasNoSetHours(state)) {
    if (!html.includes("This state lists no set number of supervised practice hours.")) {
      fail(`${file} does not say there is no set number of hours`);
    }
    if (state.practice_label && html.includes(`<b>${state.practice_hours}</b>`)) {
      fail(`${file} shows a practice-hour number for a state with no set hours`);
    }
  }
  if (isUnconfirmed(state)) {
    if (!html.includes("These hours are being confirmed.")) {
      fail(`${file} does not say the hours are being confirmed`);
    }
    if (state.practice_label && html.includes(state.practice_label)) {
      fail(`${file} publishes the unconfirmed hour label`);
    }
  } else if (Array.isArray(state.stages)) {
    for (const stage of state.stages) {
      const heading = titleCase(stage.label);
      if (!html.includes(heading)) fail(`${file} is missing stage ${heading}`);
    }
  }
  if (state.pending_change_on) {
    const note = `New rules start ${formatDate(state.pending_change_on)}.`;
    if (!html.includes(note)) fail(`${file} is missing ${note}`);
  }
}

const index = fs.existsSync("state-driving-hours.html")
  ? fs.readFileSync("state-driving-hours.html", "utf8")
  : "";
const checked = `Last checked: ${formatDate(data.as_of)}. State rules change. Confirm with your state's licensing agency before a road test.`;
if (index && !index.includes(checked)) fail("state index is missing the last-checked line");

if (failures.length > 0) process.exit(1);
console.log(`check:copy ${files.length} state pages`);
