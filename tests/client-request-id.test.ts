import test from "node:test";
import assert from "node:assert/strict";
import { createClientRequestId } from "../lib/client/requestId.ts";

test("LAN HTTP without randomUUID still generates random valid UUID v4 request IDs", () => {
  const source = { getRandomValues: globalThis.crypto.getRandomValues.bind(globalThis.crypto) };
  const ids = Array.from({ length: 100 }, () => createClientRequestId(source));
  assert.equal(new Set(ids).size, 100);
  for (const id of ids) assert.match(id, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
});
