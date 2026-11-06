import { createHash } from "node:crypto";
import { readFile, writeFile, mkdir, rename } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";

export const ORIGIN = "https://faceontrend.com";
export const config = JSON.parse(await readFile(new URL("../lib/config/indexnow.json", import.meta.url), "utf8"));
if (config.host !== "faceontrend.com" || config.endpoint !== "https://api.indexnow.org/indexnow" || !/^[a-f0-9]{32}$/.test(config.key)) throw new Error("Invalid IndexNow configuration");
export const keyLocation = `${ORIGIN}/${config.key}.txt`;
const pause = ms => new Promise(done => setTimeout(done, ms));

export function siteUrl(input) {
  if (typeof input !== "string" || /[\s\u0000-\u001f\u007f]/.test(input)) throw new Error("Invalid URL");
  const url = new URL(input);
  if (url.origin !== ORIGIN || url.username || url.password || url.hash) throw new Error(`Refusing non-site URL: ${input}`);
  return url.pathname === "/" && !url.search ? ORIGIN : url.href;
}

const decode = text => text.replace(/&(#x[0-9a-f]+|#\d+|amp|quot|apos|lt|gt|nbsp);/gi, (_, entity) => entity[0] === "#"
  ? String.fromCodePoint(entity[1].toLowerCase() === "x" ? parseInt(entity.slice(2), 16) : Number(entity.slice(1)))
  : ({ amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " " })[entity.toLowerCase()]);
const attributes = tag => Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map(m => [m[1].toLowerCase(), decode(m[2] ?? m[3])]));
const stable = value => Array.isArray(value) ? value.map(stable) : value && typeof value === "object"
  ? Object.fromEntries(Object.keys(value).sort().map(key => [key, stable(value[key])])) : value;

// Next's image optimizer adds width/quality and Vercel deployment IDs to an unchanged source.
function mediaSource(value) {
  if (!value) return value;
  const url = new URL(value, ORIGIN);
  return url.origin === ORIGIN && url.pathname === "/_next/image" && url.searchParams.has("url")
    ? url.searchParams.get("url") : value;
}

/** Hash public content, metadata, links and media, excluding build chunks, CSS and hydration scripts. */
export function fingerprint(html, status = 200, location = "") {
  let content;
  if (status >= 300 && status < 400) content = { status, location };
  else if (status === 404 || status === 410) content = { status };
  else {
    if (status !== 200) throw new Error(`Page unavailable: HTTP ${status}`);
    const schemas = [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map(m => stable(JSON.parse(m[1])));
    const clean = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "").replace(/<!--[\s\S]*?-->/g, "");
    const body = clean.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1];
    if (!body || !/<h1\b/i.test(body)) throw new Error("Missing public HTML content");
    const meta = [...clean.matchAll(/<meta\b[^>]*>/gi)].map(m => attributes(m[0])).filter(a => ["description", "og:title", "og:description", "og:url", "og:image", "twitter:title", "twitter:description", "twitter:image"].includes(a.name ?? a.property)).map(a => [a.name ?? a.property, a.content]);
    const canonical = [...clean.matchAll(/<link\b[^>]*>/gi)].map(m => attributes(m[0])).filter(a => a.rel === "canonical").map(a => a.href);
    const mediaAndLinks = [...body.matchAll(/<(?:a|img|video|source)\b[^>]*>/gi)].map(m => attributes(m[0])).map(a => [a.href, mediaSource(a.src), mediaSource(a.poster), a.alt, a["data-duration"]]);
    content = { status, title: decode(clean.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? ""), meta, canonical, schemas,
      text: decode(body.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim(), mediaAndLinks };
  }
  return createHash("sha256").update(JSON.stringify(content)).digest("hex");
}

export async function request(url, options = {}, fetcher = fetch, sleep = pause) {
  let error;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetcher(url, { ...options, redirect: "manual", signal: AbortSignal.timeout(20_000), headers: { "Cache-Control": "no-cache", ...options.headers } });
      if (response.status !== 429 && response.status < 500) return response;
      error = new Error(`HTTP ${response.status}: ${url}`);
      await response.body?.cancel();
    } catch (cause) { error = cause; }
    if (attempt < 2) {
      console.warn(`[IndexNow] Request failed; retry ${attempt + 2}/3: ${url}`);
      await sleep(1000 * (attempt + 1));
    }
  }
  throw error;
}

export function validateState(state) {
  if (state.version !== 1 || state.host !== config.host || !state.pages || typeof state.pages !== "object") throw new Error("Invalid IndexNow state; refusing to reset the baseline");
  for (const [url, page] of Object.entries(state.pages)) {
    if (siteUrl(url) !== url || !/^[a-f0-9]{64}$/.test(page.hash)) throw new Error("Invalid URL or fingerprint in IndexNow state");
  }
  return state;
}

export async function scan(previous, fetcher = fetch) {
  validateState(previous);
  const sitemapResponse = await request(`${ORIGIN}/sitemap.xml`, {}, fetcher);
  if (sitemapResponse.status !== 200) throw new Error("Public sitemap is unavailable");
  const xml = await sitemapResponse.text();
  const currentUrls = [...new Set([...xml.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)].map(m => siteUrl(decode(m[1].trim()))))];
  if (!currentUrls.length || currentUrls.length > 10_000) throw new Error("Unexpected sitemap size; refusing an incomplete scan");
  const urls = [...new Set([...currentUrls, ...Object.keys(previous.pages)])];
  const pages = {};
  // Bounded parallel public GETs: no cookies, auth, database or generation calls.
  for (let offset = 0; offset < urls.length; offset += 3) {
    await Promise.all(urls.slice(offset, offset + 3).map(async url => {
      const response = await request(url, {}, fetcher);
      if (response.status === 200 && !(response.headers.get("content-type") ?? "").includes("text/html")) throw new Error(`Expected HTML: ${url}`);
      const location = response.headers.get("location") ?? "";
      if (response.status >= 300 && response.status < 400 && !location) throw new Error(`Redirect without a Location: ${url}`);
      pages[url] = { status: response.status, hash: fingerprint(response.status === 200 ? await response.text() : "", response.status, location) };
      if (response.status !== 200) await response.body?.cancel();
    }));
  }
  return { version: 1, host: config.host, pages: Object.fromEntries(Object.entries(pages).sort(([a], [b]) => a.localeCompare(b))) };
}

export function changedUrls(previous, current) {
  validateState(previous); validateState(current);
  return Object.keys(current.pages).filter(url => previous.pages[url]?.hash !== current.pages[url].hash);
}

export function payload(urls) {
  if (!urls.length || urls.length > 10_000) throw new Error("Invalid IndexNow batch size");
  return { host: config.host, key: config.key, keyLocation, urlList: [...new Set(urls.map(siteUrl))] };
}

export async function submit(urls, fetcher = fetch, sleep = pause) {
  const response = await request(config.endpoint, { method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" }, body: JSON.stringify(payload(urls)) }, fetcher, sleep);
  if (![200, 202].includes(response.status)) throw new Error(`IndexNow rejected submission: HTTP ${response.status}`);
  console.log(`[IndexNow] Accepted ${urls.length} URL(s): HTTP ${response.status}${response.status === 202 ? " (key validation pending)" : ""}; acceptance does not mean indexing.`);
  return response.status;
}

export async function releaseSha(fetcher = fetch) {
  const response = await request(`${ORIGIN}/indexnow-release.json`, {}, fetcher);
  if (response.status !== 200) return null;
  const sha = (await response.json()).sha;
  return /^[a-f0-9]{40}$/.test(sha ?? "") ? sha : null;
}

export async function waitForRelease(expected, seconds = 600, fetcher = fetch, sleep = pause) {
  if (!/^[a-f0-9]{40}$/.test(expected ?? "")) throw new Error("Missing production commit SHA");
  for (let elapsed = 0; elapsed <= seconds; elapsed += 15) {
    try { if (await releaseSha(fetcher) === expected) return; } catch { /* A deployment may still be building. */ }
    if (elapsed + 15 <= seconds) await sleep(15_000);
  }
  throw new Error("Expected commit is not live; no URLs submitted (deployment pending, failed or superseded)");
}

export async function saveState(file, state) {
  validateState(state);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file + ".tmp", JSON.stringify(state, null, 2) + "\n");
  await rename(file + ".tmp", file);
}

export async function run({ stateFile = ".indexnow/state.json", expectedSha = "", send = false, capture = "", fetcher = fetch, sleep = pause } = {}) {
  const previous = capture ? { version: 1, host: config.host, pages: {} } : validateState(JSON.parse(await readFile(stateFile, "utf8")));
  if (send) await waitForRelease(expectedSha, 600, fetcher, sleep);
  const current = await scan(previous, fetcher);
  const changes = changedUrls(previous, current);
  console.log(`[IndexNow] ${Object.keys(current.pages).length} tracked URL(s), ${changes.length} changed URL(s).`);
  for (const url of changes) console.log(`[IndexNow] ${current.pages[url].status} ${url}`);
  if (capture) { await saveState(capture, current); return { current, changes }; }
  if (!send) { console.log("[IndexNow] Dry run only; no API request or baseline update."); return { current, changes }; }
  if (await releaseSha(fetcher) !== expectedSha) throw new Error("Production changed during scan; no URLs submitted");
  const keyResponse = await request(keyLocation, {}, fetcher);
  if (keyResponse.status !== 200 || (await keyResponse.text()).trim() !== config.key || !(keyResponse.headers.get("content-type") ?? "").startsWith("text/plain")) throw new Error("Public IndexNow key verification failed; no URLs submitted");
  // Persist only accepted batches. Failed/unattempted changes remain pending on the next run.
  const accepted = { ...previous, pages: { ...previous.pages } };
  for (let offset = 0; offset < changes.length; offset += 10_000) {
    const batch = changes.slice(offset, offset + 10_000);
    await submit(batch, fetcher, sleep);
    for (const url of batch) accepted.pages[url] = current.pages[url];
    await saveState(stateFile, accepted);
  }
  if (!changes.length) await saveState(stateFile, current);
  return { current, changes };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  const value = flag => args.includes(flag) ? args[args.indexOf(flag) + 1] : undefined;
  try {
    await run({ stateFile: value("--state") ?? ".github/indexnow-baseline.json", expectedSha: value("--expected-sha"), send: args.includes("--submit"), capture: value("--capture") });
  } catch (error) {
    console.error(`[IndexNow] ${error.message}. Website deployment is unaffected; baseline is not advanced for unaccepted URLs.`);
    process.exitCode = 1;
  }
}
