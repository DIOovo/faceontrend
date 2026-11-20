import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  CreditsBadgeController,
  formatCredits,
  requestCredits,
  type CreditsBadgeState,
  type CreditsFetcher,
} from "../lib/client/creditsBadgeController.ts";
import { privateNoStoreJson } from "../lib/http/privateNoStoreJson.ts";

function response(status: number, body: unknown) {
  return {
    status,
    ok: status >= 200 && status < 300,
    async json() {
      return body;
    },
  };
}

test("unauthenticated initialization stays fully hidden", async () => {
  let state: CreditsBadgeState = "hidden";
  let resolve!: (value: ReturnType<typeof response>) => void;
  const pending = new Promise<ReturnType<typeof response>>((done) => (resolve = done));
  const controller = new CreditsBadgeController(() => pending, (next) => (state = next));
  const refresh = controller.refresh();
  assert.equal(state, "hidden");
  resolve(response(401, { error: "LOGIN_REQUIRED" }));
  await refresh;
  assert.equal(state, "hidden");
});

test("formats authenticated balances including zero", async () => {
  assert.equal(formatCredits(1234, "en"), "1,234");
  assert.equal(formatCredits(0, "en"), "0");
});

test("API failure displays an unavailable balance", async () => {
  let state: CreditsBadgeState = "hidden";
  const controller = new CreditsBadgeController(
    async () => response(500, { error: "INTERNAL_ERROR" }),
    (next) => (state = next)
  );
  await controller.refresh();
  assert.equal(state, "error");
});

test("same-path sign-out hides immediately and sign-in reloads the new balance", async () => {
  let state: CreditsBadgeState = "hidden";
  const balances = [response(200, { credits: 25 }), response(200, { credits: 77 })];
  const controller = new CreditsBadgeController(
    async () => balances.shift()!,
    (next) => (state = next)
  );
  await controller.refresh();
  assert.equal(state, 25);
  controller.signedOut();
  assert.equal(state, "hidden");
  await controller.refresh();
  assert.equal(state, 77);
});

test("a delayed account A response cannot overwrite account B", async () => {
  let state: CreditsBadgeState = "hidden";
  const resolvers: Array<(value: ReturnType<typeof response>) => void> = [];
  const fetcher: CreditsFetcher = () =>
    new Promise((resolve) => {
      resolvers.push(resolve);
    });
  const controller = new CreditsBadgeController(fetcher, (next) => (state = next));
  const accountA = controller.refresh();
  const accountB = controller.refresh();
  resolvers[1](response(200, { credits: 200 }));
  await accountB;
  assert.equal(state, 200);
  resolvers[0](response(200, { credits: 100 }));
  await accountA;
  assert.equal(state, 200);
});

test("balance requests use no-store and all API response statuses are private", async () => {
  let cache: RequestCache | undefined;
  const fetcher: CreditsFetcher = async (_input, init) => {
    cache = init.cache;
    return response(401, {});
  };
  await requestCredits(fetcher, new AbortController().signal);
  assert.equal(cache, "no-store");
  for (const status of [200, 401, 500]) {
    const result = privateNoStoreJson({}, { status });
    assert.equal(result.status, status);
    assert.equal(result.headers.get("cache-control"), "private, no-store");
  }
});

test("mobile header keeps pricing and templates accessible alongside account controls", async () => {
  const source = await readFile(new URL("../components/layout/chrome.tsx", import.meta.url), "utf8");
  assert.match(source, /site-header--utility/);
  assert.match(source, /<Link href="\/templates" className="header-link">/);
  assert.match(source, /<Link href="\/pricing" className="header-link">/);
  assert.match(source, /<CreditsBadge lang=\{lang\} \/>/);
  assert.match(source, /<OneTimePassBadge \/>/);
  const languageMenu = await readFile(
    new URL("../components/layout/LanguageMenu.tsx", import.meta.url),
    "utf8"
  );
  assert.match(languageMenu, /relative shrink-0/);
  assert.match(languageMenu, /rounded-full border border-zinc-700/);
  assert.match(languageMenu, /hidden min-\[380px\]:inline/);
});
