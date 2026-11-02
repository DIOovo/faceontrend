import assert from "node:assert/strict";
import test from "node:test";
import { safeInternalPath } from "../lib/authRedirect.ts";

test("accepts ordinary internal paths", () => {
  assert.equal(safeInternalPath("/pricing"), "/pricing");
  assert.equal(safeInternalPath("/account?tab=orders#latest"), "/account?tab=orders#latest");
});

test("rejects external and browser-normalized redirect forms", () => {
  for (const value of [
    "https://evil.example/x",
    "//evil.example/x",
    "/\\evil.example/x",
    "/\\\\evil.example/x",
    "/\t/evil.example",
  ]) {
    assert.equal(safeInternalPath(value, "/account"), "/account", value);
  }
});

test("keeps encoded separators on the configured origin", () => {
  assert.equal(safeInternalPath("/%2f%2fevil.example"), "/%2f%2fevil.example");
  assert.equal(safeInternalPath("/%5c%5cevil.example"), "/%5c%5cevil.example");
});
