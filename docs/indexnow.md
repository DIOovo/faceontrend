# FaceOnTrend IndexNow

## Current delivery status

The implementation is local until the owner authorizes a normal commit/push and production deployment. No real IndexNow POST was made during development. The production key and release marker cannot be verified before this release is deployed.

## Files and public verification

- `lib/config/indexnow.json`: fixed host, generated 32-character key and the official `https://api.indexnow.org/indexnow` endpoint. This ownership key is intentionally served publicly; it is not a Vercel/API billing credential.
- `public/763610a44512e7bc1b5c3c9491904e75.txt`: UTF-8 verification file containing that key.
- `scripts/indexnow-release.mjs`: the npm `prebuild` hook writes ignored `public/indexnow-release.json`. It contains only the build's Git SHA, using Vercel's built-in `VERCEL_GIT_COMMIT_SHA`, with local Git as a development fallback. It makes no network calls. Missing build identity disables submissions rather than guessing a version.
- `scripts/indexnow.mjs`: native Node.js URL discovery, semantic fingerprints, change detection, key verification, batch submission and retries.
- `.github/indexnow-baseline.json`: initial fingerprints captured from the existing 27 public production pages. They prevent a full-site replay when enabling the feature.
- `scripts/indexnow-restore-state.mjs` and `.github/workflows/indexnow.yml`: restore the accepted baseline, wait for production, submit and retain the resulting baseline.
- `tests/indexnow.test.ts`: protocol, change detection, deletion/redirect, version guard, failure and repeat-run tests.

Public URLs after release:

- Key: `https://faceontrend.com/763610a44512e7bc1b5c3c9491904e75.txt`
- Build identifier: `https://faceontrend.com/indexnow-release.json`

No existing URL, Title, description, H1, canonical, Sitemap, robots rule, business API, payment configuration, environment file or Vercel Cron is changed.

## Automatic triggers and production checks

1. A push to this repository's `main` starts the existing Vercel Git deployment and the independent IndexNow workflow.
2. The workflow waits up to 10 minutes for the public production identifier to equal that push's SHA. Preview deployments, failed builds, superseded commits and an older production version cannot submit new URLs.
3. It fetches the current production Sitemap and the tracked public HTML pages. Before submitting, it rechecks the production SHA and verifies that the root key file returns HTTP 200, plain text and the exact key.
4. It POSTs only changed URLs. The same commit or content deployed again produces zero POSTs.
5. A six-hour GitHub schedule retries pending failures and checks same-commit manual redeploys. `workflow_dispatch` also allows a deliberate rerun. The deployed SHA must still match `main`; a rollback to an older commit safely skips until `main` and production agree.

No custom Vercel environment variables, repository secrets, Vercel access token or deployment webhook is needed. GitHub supplies its built-in token only to the read-only artifact-restore step. GitHub Actions is already enabled for this repository. No project dependencies are installed by the workflow.

## What is considered a change

Discovery reuses the public production Sitemap rather than a second template list. The initial set has 17 template URLs and 10 other public pages.

Fingerprints include rendered public text (including H1), title/description/canonical metadata, JSON-LD, public links, image alt text and media sources. They exclude hydration scripts, JavaScript chunk names, CSS, DOM IDs, image optimizer sizes/quality, Vercel image deployment IDs and build timestamps. No reliance on developers remembering to update Sitemap `lastmod` is required.

- Added page: a new Sitemap URL is fetched and submitted after it is live.
- Updated page: a different semantic fingerprint is submitted. A shared public copy change can legitimately affect several pages.
- Deleted page: the previous URL remains tracked even after disappearing from the Sitemap; a 404/410 change submits that original URL.
- Redirected page: a changed HTTP redirect status or Location submits the original URL. Redirects are inspected without following them. External targets are never submitted.

Coverage is public HTML URLs discovered through the Sitemap, including URLs retained from earlier snapshots. Private routes and arbitrary aliases that have never appeared in the Sitemap/baseline are not automatically discovered. Changes only to CSS, source code that does not alter output, or binary bytes at an unchanged image/video URL are intentionally not treated as page-content changes. The six-hour scan can detect visible changes without another deploy, but GitHub schedules are best-effort and may be delayed.

## State, retries and failure isolation

The `indexnow-state` GitHub artifact stores only URLs, HTTP statuses and fingerprints. Jobs are serialized. The workflow restores the last artifact produced by its own completed workflow on this repository's `main`, then retains it for 90 days. Periodic successful runs refresh retention even with zero submissions.

Only accepted batches advance their fingerprints. A 403/422/400 response retains the pending URLs; network errors, 429 and server errors receive three bounded attempts. A website fetch failure aborts the scan instead of treating unavailable pages as deleted. A production switch during the scan also aborts.

The workflow is independent of Vercel, and its error handling cannot block a website deployment. It logs diagnostics in Actions. HTTP 200 means the notification was accepted; HTTP 202 means acceptance with key validation pending. Neither means a page has been indexed. Timeouts after a server has accepted a request, or artifact-storage failure after acceptance, can cause a later retry; delivery is at least once, not an exactly-once guarantee.

If previous state has expired, disappeared or cannot be downloaded, automation stops with a diagnostic rather than silently submitting the whole site again. Restore an earlier `state.json` when possible. Explicitly capturing a fresh baseline instead acknowledges all currently visible content without submitting it; use that recovery only deliberately, because pending changes will be considered already acknowledged.

## Verification and operation

Local dry run (read-only; defaults to the installation baseline):

```sh
npm run indexnow:check
```

A dry run never POSTs or modifies its baseline. To inspect against a downloaded accepted state:

```sh
node scripts/indexnow.mjs --state .indexnow/state.json
```

After an owner-authorized push:

1. Verify that the public key URL is HTTP 200 with the exact key, and the public version identifier matches the production Git SHA.
2. Open GitHub → Actions → **IndexNow production URL changes**. Check the changed-URL log and the accepted HTTP 200/202 batch log. Zero changes should produce no POST log.
3. Inspect/download the `indexnow-state` artifact. A failed submission must leave its URL fingerprints pending.
4. Optionally inspect IndexNow reporting in Bing Webmaster Tools for crawl/submission visibility. No manual Bing registration or Sitemap resubmission is required by this integration.

First activation needs only the already-normal owner-authorized commit/push; no additional secret setup is required. If a deployment exceeds the initial wait, a later scheduled scan or **Run workflow** retries it. Do not run a production submission before the public key and matching version marker are live.

Official protocol: https://www.indexnow.org/documentation
