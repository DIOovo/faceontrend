import { execFileSync } from "node:child_process";
import { writeFile } from "node:fs/promises";

// This writes a public build identifier only. It never calls IndexNow.
let sha = process.env.VERCEL_GIT_COMMIT_SHA;
if (!/^[a-f0-9]{40}$/.test(sha ?? "")) {
  try { sha = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); }
  catch { sha = null; }
}
if (!/^[a-f0-9]{40}$/.test(sha ?? "")) sha = null;
await writeFile(new URL("../public/indexnow-release.json", import.meta.url), JSON.stringify({ sha }) + "\n");
if (!sha) console.warn("[IndexNow] No build SHA available; automatic submissions will remain disabled for this deployment.");
