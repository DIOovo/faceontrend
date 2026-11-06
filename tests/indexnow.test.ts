import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { ORIGIN, config, keyLocation, siteUrl, fingerprint, scan, changedUrls, payload, submit, waitForRelease, run, saveState } from "../scripts/indexnow.mjs";

const html = (text: string, extra = "") => `<html><head><title>Example</title><meta name="description" content="Public description"><script type="application/ld+json">{"@type":"WebPage","name":"Example"}</script></head><body><main><h1>${text}</h1><img src="/posters/example.webp" alt="Example">${extra}</main></body></html>`;
const page = (text: string) => ({ status: 200, hash: fingerprint(html(text)) });
const sha = "a".repeat(40);
const initial = () => ({ version: 1, host: config.host, pages: { [ORIGIN]: page("Before") } });

test("IndexNow protocol uses the root verification file and only exact HTTPS site URLs", async () => {
  assert.equal((await readFile(new URL(`../public/${config.key}.txt`, import.meta.url), "utf8")).trim(), config.key);
  assert.match(config.key, /^[a-f0-9]{32}$/);
  assert.deepEqual(payload([ORIGIN + "/templates/new-ai", ORIGIN + "/templates/new-ai", ORIGIN + "/pricing"]), {
    host: "faceontrend.com", key: config.key, keyLocation, urlList: [ORIGIN + "/templates/new-ai", ORIGIN + "/pricing"],
  });
  for (const url of ["https://example.com/a", "http://faceontrend.com/a", "https://www.faceontrend.com/a", "https://faceontrend.com.evil.test/a", "https://user:pass@faceontrend.com/a", ORIGIN + "/a#fragment", ORIGIN + "/a\n", ORIGIN + ":8443/a"]) assert.throws(() => siteUrl(url), url);
  assert.throws(() => payload([]));
  assert.throws(() => payload(Array(10_001).fill(ORIGIN)));
});

test("content fingerprint ignores build scripts, style changes and generated DOM identifiers", () => {
  const first = html("Same", '<script>self.__next_f.push(["build-1",Date.now()])</script><style>.a{color:red}</style><div id="build-a" class="a"></div>');
  const second = html("Same", '<script>self.__next_f.push(["build-2",999])</script><style>.b{color:blue}</style><div id="build-b" class="b"></div>');
  assert.equal(fingerprint(first), fingerprint(second));
  const optimizedFirst = first.replace('/posters/example.webp', '/_next/image?url=%2Fposters%2Fexample.webp&amp;w=640&amp;q=75&amp;dpl=dpl_old');
  const optimizedSecond = second.replace('/posters/example.webp', '/_next/image?url=%2Fposters%2Fexample.webp&amp;w=1280&amp;q=80&amp;dpl=dpl_new');
  assert.equal(fingerprint(optimizedFirst), fingerprint(optimizedSecond), "Vercel deployment IDs and optimizer sizes must not trigger submissions");
  assert.equal(fingerprint(optimizedFirst), fingerprint(first));
  for (const changed of [html("Updated"), first.replace("Public description", "New description"), first.replace("/posters/example.webp", "/posters/new.webp"), first.replace('alt="Example"', 'alt="New preview"'), first.replace('"name":"Example"', '"name":"New name"'), html("Same", '<a href="/templates/another-ai">Another</a>')]) assert.notEqual(fingerprint(first), fingerprint(changed));
});

test("sitemap discovery tracks additions, content changes, removed pages and old redirect URLs", async () => {
  const previous = { version: 1, host: config.host, pages: { [ORIGIN]: page("Same"), [ORIGIN + "/updated"]: page("Before"), [ORIGIN + "/deleted"]: page("Old"), [ORIGIN + "/redirected"]: page("Old") } };
  const fetcher: typeof fetch = async (input, options) => {
    assert.equal(options?.redirect, "manual");
    const url = String(input);
    if (url.endsWith("/sitemap.xml")) return new Response(`<urlset>${[ORIGIN, ORIGIN + "/updated", ORIGIN + "/new"].map(u => `<url><loc>${u}</loc></url>`).join("")}</urlset>`);
    if (url.endsWith("/deleted")) return new Response("Gone", { status: 404 });
    if (url.endsWith("/redirected")) return new Response(null, { status: 301, headers: { location: ORIGIN + "/new" } });
    return new Response(html(url === ORIGIN ? "Same" : "After"), { headers: { "content-type": "text/html" } });
  };
  const current = await scan(previous, fetcher);
  assert.deepEqual(changedUrls(previous, current).sort(), ["/updated", "/deleted", "/redirected", "/new"].map(p => ORIGIN + p).sort());
  assert.deepEqual(changedUrls(current, await scan(current, fetcher)), []);
  assert.equal(current.pages[ORIGIN + "/deleted"].status, 404);
  assert.equal(current.pages[ORIGIN + "/redirected"].status, 301);
  assert.notEqual(fingerprint("", 301, "/first"), fingerprint("", 301, "/second"));
  assert.notEqual(fingerprint("", 410), fingerprint("", 404));
});

test("unavailable or foreign sitemap content cannot reset the baseline", async () => {
  await assert.rejects(scan(initial(), async () => new Response('<urlset><url><loc>https://evil.test/a</loc></url></urlset>')), /non-site/);
  await assert.rejects(scan(initial(), async () => new Response('<urlset></urlset>')), /sitemap size/);
  assert.throws(() => fingerprint("", 500), /unavailable/);
});

test("submission retries transient failures, handles 202, and rejects invalid-key responses", async () => {
  let attempts = 0;
  const retryFetcher: typeof fetch = async (url, options) => {
    assert.equal(url, "https://api.indexnow.org/indexnow");
    assert.equal(options?.method, "POST");
    assert.equal((options?.headers as Record<string, string>)["Content-Type"], "application/json; charset=utf-8");
    assert.equal(JSON.parse(options?.body as string).urlList[0], ORIGIN + "/new");
    return new Response(null, { status: ++attempts < 3 ? 429 : 202 });
  };
  assert.equal(await submit([ORIGIN + "/new"], retryFetcher, async () => {}), 202);
  assert.equal(attempts, 3);
  await assert.rejects(submit([ORIGIN], async () => new Response(null, { status: 403 })), /403/);
});

test("production version must match before any submission", async () => {
  await assert.rejects(waitForRelease(sha, 0, async () => Response.json({ sha: "b".repeat(40) }), async () => {}), /not live/);
  await waitForRelease(sha, 0, async () => Response.json({ sha }), async () => {});
});

test("failed submission preserves the pending baseline; acceptance prevents repeated submissions", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "faceontrend-indexnow-"));
  const stateFile = path.join(directory, "state.json");
  let accepted = false;
  let submissions = 0;
  let liveKey = true;
  const fetcher: typeof fetch = async (input) => {
    const url = String(input);
    if (url.endsWith("/indexnow-release.json")) return Response.json({ sha });
    if (url.endsWith("/sitemap.xml")) return new Response(`<urlset><url><loc>${ORIGIN}</loc></url></urlset>`);
    if (url === keyLocation) return new Response(liveKey ? config.key : "Not deployed", { status: liveKey ? 200 : 404, headers: { "content-type": "text/plain; charset=utf-8" } });
    if (url === config.endpoint) { submissions++; return new Response(null, { status: accepted ? 200 : 403 }); }
    return new Response(html("After"), { headers: { "content-type": "text/html" } });
  };
  try {
    await saveState(stateFile, initial());
    const before = await readFile(stateFile, "utf8");
    await run({ stateFile, fetcher });
    assert.equal(submissions, 0, "dry run must not send");
    assert.equal(await readFile(stateFile, "utf8"), before);
    liveKey = false;
    await assert.rejects(run({ stateFile, expectedSha: sha, send: true, fetcher }), /verification failed/);
    assert.equal(submissions, 0, "unpublished key must block submission");
    liveKey = true;
    await assert.rejects(run({ stateFile, expectedSha: sha, send: true, fetcher }), /403/);
    assert.equal(await readFile(stateFile, "utf8"), before);
    accepted = true;
    await run({ stateFile, expectedSha: sha, send: true, fetcher });
    assert.notEqual(await readFile(stateFile, "utf8"), before);
    const count = submissions;
    await run({ stateFile, expectedSha: sha, send: true, fetcher });
    assert.equal(submissions, count, "unchanged deployments must not submit again");
  } finally { await rm(directory, { recursive: true, force: true }); }
});

test("a production switch during the scan aborts without sending or updating state", async () => {
  const directory = await mkdtemp(path.join(tmpdir(), "faceontrend-indexnow-race-"));
  const stateFile = path.join(directory, "state.json");
  let versionReads = 0;
  const fetcher: typeof fetch = async (input) => {
    const url = String(input);
    if (url.endsWith("/indexnow-release.json")) return Response.json({ sha: ++versionReads === 1 ? sha : "b".repeat(40) });
    if (url.endsWith("/sitemap.xml")) return new Response(`<urlset><url><loc>${ORIGIN}</loc></url></urlset>`);
    assert.equal(url, ORIGIN, "no key verification or submission after version mismatch");
    return new Response(html("After"), { headers: { "content-type": "text/html" } });
  };
  try {
    await saveState(stateFile, initial());
    const before = await readFile(stateFile, "utf8");
    await assert.rejects(run({ stateFile, expectedSha: sha, send: true, fetcher }), /changed during scan/);
    assert.equal(await readFile(stateFile, "utf8"), before);
  } finally { await rm(directory, { recursive: true, force: true }); }
});
