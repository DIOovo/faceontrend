import { execFileSync } from "node:child_process";
import { mkdir, copyFile } from "node:fs/promises";

const repository = process.env.GITHUB_REPOSITORY;
if (repository !== "DIOovo/faceontrend") throw new Error("Unexpected repository");
const gh = args => execFileSync("gh", args, { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] });
const artifacts = JSON.parse(gh(["api", `repos/${repository}/actions/artifacts?name=indexnow-state&per_page=100`])).artifacts;
await mkdir(".indexnow", { recursive: true });
if (!artifacts.length) {
  const history = JSON.parse(gh(["api", `repos/${repository}/actions/workflows/indexnow.yml/runs?branch=main&status=completed&per_page=1`]));
  if (history.workflow_runs?.length) throw new Error("IndexNow has run before but its state artifact is missing. Refusing to replay the installation baseline.");
  await copyFile(".github/indexnow-baseline.json", ".indexnow/state.json");
  console.log("[IndexNow] Using the captured pre-install production baseline (first run).");
} else {
  const ordered = artifacts.filter(a => !a.expired && a.workflow_run?.head_branch === "main" && a.workflow_run?.head_repository_id === Number(process.env.GITHUB_REPOSITORY_ID)).sort((a, b) => b.id - a.id);
  let restored = false;
  for (const artifact of ordered) {
    const run = JSON.parse(gh(["api", `repos/${repository}/actions/runs/${artifact.workflow_run.id}`]));
    if (run.path !== ".github/workflows/indexnow.yml" || run.status !== "completed") continue;
    gh(["run", "download", String(run.id), "--repo", repository, "--name", "indexnow-state", "--dir", ".indexnow"]);
    restored = true;
    console.log(`[IndexNow] Restored baseline from workflow run ${run.id}.`);
    break;
  }
  // Never silently reset to an old baseline if persistent state has expired or cannot be trusted.
  if (!restored) throw new Error("No usable IndexNow artifact. Restore the last baseline or explicitly recapture it; automatic full-site replay is disabled.");
}
