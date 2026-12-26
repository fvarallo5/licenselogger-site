import fs from "node:fs";

const LIVE = "https://licenselogger.com";

export function contentPages() {
  const pages = [
    { path: "/", name: "home" },
    { path: "/privacy.html", name: "privacy" },
    { path: "/terms.html", name: "terms" },
    { path: "/404.html", name: "404" },
  ];
  if (fs.existsSync("families.html")) {
    pages.splice(1, 0, { path: "/families", name: "families" });
  }
  if (fs.existsSync("state-driving-hours.html")) {
    pages.push({ path: "/state-driving-hours", name: "state-driving-hours" });
  }
  if (fs.existsSync("templates/supervised-driving-log.html")) {
    pages.push({ path: "/templates/supervised-driving-log", name: "supervised-driving-log" });
  }
  if (fs.existsSync("alternatives/driving-log-apps.html")) {
    pages.push({ path: "/alternatives/driving-log-apps", name: "driving-log-apps" });
  }
  const dir = "state-driving-hours";
  if (fs.existsSync(dir)) {
    for (const name of fs.readdirSync(dir).filter((file) => file.endsWith(".html")).sort()) {
      const slug = name.slice(0, -".html".length);
      pages.push({ path: `/state-driving-hours/${slug}`, name: `state-${slug}` });
    }
  }
  return pages;
}

export function htmlFileFor(pagePath) {
  if (pagePath === "/") return "index.html";
  if (pagePath === "/families") return "families.html";
  const rel = pagePath.replace(/^\//, "");
  return rel.endsWith(".html") ? rel : `${rel}.html`;
}

export function familiesReady() {
  return fs.existsSync("families.html");
}

export function a11yPaths() {
  return contentPages()
    .map((page) => page.path)
    .filter((pagePath) => (
      pagePath === "/"
      || pagePath === "/families"
      || pagePath.startsWith("/state-driving-hours")
      || pagePath === "/templates/supervised-driving-log"
      || pagePath === "/alternatives/driving-log-apps"
    ));
}

// 390 px sample: a long state name, DC, and a state whose hours are staged.
const overflowStateSlugs = ["massachusetts", "district-of-columbia", "iowa"];

export function overflowPages() {
  const pages = contentPages().filter((page) => !/^\/state-driving-hours\/[^/]+$/.test(page.path));
  for (const slug of overflowStateSlugs) {
    const pagePath = `/state-driving-hours/${slug}`;
    if (!pages.some((page) => page.path === pagePath)) {
      pages.push({ path: pagePath, name: `state-${slug}` });
    }
  }
  return pages;
}

export function reviewShotPages() {
  const wanted = [
    "/",
    "/families",
    "/state-driving-hours",
    "/templates/supervised-driving-log",
    "/alternatives/driving-log-apps",
    "/state-driving-hours/new-jersey",
    "/state-driving-hours/iowa",
    "/privacy.html",
    "/terms.html",
    "/404.html",
  ];
  const byPath = new Map(contentPages().map((page) => [page.path, page]));
  return wanted.filter((pagePath) => byPath.has(pagePath)).map((pagePath) => byPath.get(pagePath));
}

export function canonicalFor(file) {
  if (file === "index.html") return `${LIVE}/`;
  if (file === "families.html") return `${LIVE}/families`;
  if (file === "privacy.html") return `${LIVE}/privacy.html`;
  if (file === "terms.html") return `${LIVE}/terms.html`;
  if (file === "state-driving-hours.html") return `${LIVE}/state-driving-hours`;
  if (file === "templates/supervised-driving-log.html") return `${LIVE}/templates/supervised-driving-log`;
  if (file === "alternatives/driving-log-apps.html") return `${LIVE}/alternatives/driving-log-apps`;
  const match = /^state-driving-hours\/([a-z0-9-]+)\.html$/.exec(file);
  if (match) return `${LIVE}/state-driving-hours/${match[1]}`;
  return "";
}
