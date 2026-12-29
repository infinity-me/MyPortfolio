// All browser profiles are temporary. Use the Vite preview in this process so the server closes after the run.
import { spawn } from "node:child_process";
import { readdir } from "node:fs/promises";
import { preview } from "vite";

const files = await readdir(new URL(".", import.meta.url));
const available = files
  .filter((f) => f.endsWith(".mjs") && f !== "suite.mjs")
  .map((f) => f.slice(0, -4));
let requested = process.argv.slice(2);
if (requested.length === 0)
  requested = [
    "progress",
    "trails",
    "runner",
    "professional",
    "portal",
    "beyond",
    "tour",
  ];
if (requested[0] === "all") requested = available;
for (const name of requested) {
  if (!available.includes(name))
    throw new Error(
      "Unknown test " + name + ". Choose from " + available.join(", "),
    );
}
const browserTests = requested.filter(
  (n) => !["progress", "trails", "runner"].includes(n),
);
const server = browserTests.length
  ? await preview({
      preview: {
        host: "127.0.0.1",
        port: 4280,
        strictPort: false,
        open: false,
      },
    })
  : null;
const env = { ...process.env };
if (server) env.PORTFOLIO_URL = server.resolvedUrls.local[0];
const failed = [];
try {
  for (const name of requested) {
    console.log("\nRunning " + name);
    const code = await new Promise((resolve, reject) => {
      const child = spawn(process.execPath, ["tests/" + name + ".mjs"], {
        stdio: "inherit",
        env,
        windowsHide: true,
      });
      child.on("error", reject);
      child.on("exit", resolve);
    });
    if (code !== 0) failed.push(name);
  }
} finally {
  await server?.close();
}
if (failed.length) {
  console.error("Failed tests", failed);
  process.exitCode = 1;
} else console.log("Passed " + requested.length + " tests.");
