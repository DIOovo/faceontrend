import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";
import { getDict } from "../lib/i18n/dictionaries.ts";
import { LANGUAGE_OPTIONS } from "../lib/i18n/languages.ts";

test("only English is publicly available while translations are withdrawn", async () => {
  assert.deepEqual(
    LANGUAGE_OPTIONS.map((option) => [option.lang, option.label, option.href]),
    [
      ["en", "English", "/"],
    ]
  );
  const routeFiles = ["app/page.tsx", "app/ai-video-guide/page.tsx"];
  for (const route of routeFiles) {
    await access(new URL(`../${route}`, import.meta.url));
  }
});

test("dictionaries keep a translated language menu label and drop the legacy single-link entries", () => {
  const labels = { en: "Language", es: "Idioma", de: "Sprache", it: "Lingua" } as const;
  for (const lang of ["en", "es", "de", "it"] as const) {
    const dict = getDict(lang);
    assert.equal(dict.navLanguage, labels[lang]);
    assert.ok(!("navOtherLang" in dict) && !("navOtherLangHref" in dict));
  }
});

test("header renders the language menu instead of the old single-language link", async () => {
  const chrome = await readFile(new URL("../components/layout/chrome.tsx", import.meta.url), "utf8");
  assert.match(chrome, /<LanguageMenu lang=\{lang\}\s*\/>/);
  assert.doesNotMatch(chrome, /navOtherLang/);
});

test("language menu is a real crawlable link menu with aria and keyboard support", async () => {
  const menu = await readFile(
    new URL("../components/layout/LanguageMenu.tsx", import.meta.url),
    "utf8"
  );
  assert.match(menu, /LANGUAGE_OPTIONS.length < 2/);
  assert.match(menu, /href=\{option\.href\}/);
  assert.match(menu, /aria-haspopup="menu"/);
  assert.match(menu, /aria-expanded=\{open\}/);
  assert.match(menu, /aria-label=\{`\$\{t\.navLanguage\}/);
  assert.match(menu, /role="menu"/);
  assert.match(menu, /role="menuitem"/);
  assert.match(menu, /aria-current=\{selected \? "true" : undefined\}/);
  assert.match(menu, /"Escape"/);
  assert.match(menu, /"ArrowDown"/);
  assert.match(menu, /"ArrowUp"/);
  assert.match(menu, /pointerdown/);
  assert.match(menu, /<Check/);
  assert.match(menu, /<Globe/);
  assert.match(menu, /<ChevronDown/);
});

test("withdrawn language URLs temporarily redirect to the matching English path", async () => {
  const { default: config } = await import("../next.config.ts");
  const redirects = await config.redirects!();
  assert.deepEqual(redirects.filter(rule => "permanent" in rule && rule.permanent === false), ["es", "de", "it"].flatMap(locale => [
    { source: `/${locale}`, destination: "/", permanent: false },
    { source: `/${locale}/:path*`, destination: "/:path*", permanent: false },
  ]));
});
