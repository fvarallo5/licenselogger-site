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

for (const file of files) {
  if (!fs.existsSync(file)) {
    fail(`${file} is missing`);
    continue;
  }
  const html = fs.readFileSync(file, "utf8");
  const hit = bannedHit(html);
  if (hit) fail(`${file} contains banned word ${hit}`);
  if (/<b>0<\/b>|\b0 hours\b|\b0 at night\b/.test(html)) fail(`${file} shows 0 hours`);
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
