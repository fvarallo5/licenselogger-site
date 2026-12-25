import fs from "node:fs";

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
  return pages;
}

export function familiesReady() {
  return fs.existsSync("families.html");
}
