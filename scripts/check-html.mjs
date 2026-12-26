import { spawnSync } from "node:child_process";
import fs from "node:fs";
import { contentPages, htmlFileFor } from "./pages.mjs";

const bin = "node_modules/.bin/html-validate";
const pages = contentPages()
  .map((page) => htmlFileFor(page.path))
  .filter((file) => fs.existsSync(file) && file !== "og.html")
  .sort();

function run(args) {
  const result = spawnSync(bin, args, { stdio: "inherit" });
  return result.status ?? 1;
}

let status = 0;
if (pages.length > 0) status = run(pages);
if (fs.existsSync("og.html")) {
  const sheet = run(["--config", ".htmlvalidate-og.json", "og.html"]);
  if (sheet !== 0) status = sheet;
}
if (status === 0) {
  const count = pages.length + (fs.existsSync("og.html") ? 1 : 0);
  console.log(`check:html ${count} files`);
}
process.exit(status);
