import { LinkChecker } from "linkinator";
import { startServer } from "./static-server.mjs";

const server = await startServer();
let failed = 0;
try {
  const checker = new LinkChecker();
  const result = await checker.check({
    path: `${server.origin}/`,
    recurse: true,
    timeout: 15000,
    linksToSkip: [
      // Agency form links are required and many block this checker. Owned pages use root-relative URLs, which stay on the local server.
      "^https://",
      "mailto:",
      "https://licenselogger.com",
      "https://www.licenselogger.com",
      "https://app.licenselogger.com",
      "http://licenselogger.com",
      "http://www.licenselogger.com",
      "http://app.licenselogger.com",
    ],
  });
  for (const link of result.links) {
    if (link.state === "BROKEN") {
      failed += 1;
      console.error(`BROKEN ${link.status} ${link.url} (from ${link.parent || "start"})`);
    }
  }
  console.log(`check:links ${result.links.length} links, ${failed} broken`);
} finally {
  await server.close();
}
if (failed > 0) process.exit(1);
