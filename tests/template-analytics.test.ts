import assert from "node:assert/strict";
import test from "node:test";
import { trackTemplateEvent, trackEventOnce } from "../lib/analytics/templateEvents.ts";

test("template events reach all three trackers and tracker failures cannot block the other", async () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "window");
  const calls: unknown[] = [];
  let umamiAfterFailure = false;
  const props = { template: "jisoo-addicted-dance-ai", duration: 23, resolution: "720P", credits: 383 };
  try {
    Object.defineProperty(globalThis, "window", { configurable: true, value: {
      pvuv: (command: string, name: string, data: unknown) => calls.push(["pvuv", command, name, data]),
      plausible: (name: string, options: unknown) => calls.push(["plausible", name, options]),
      umami: { track: (name: string, data: unknown) => calls.push(["umami", name, data]) },
    } });
    trackTemplateEvent("template_generate_click", props);
    assert.deepEqual(calls, [
      ["pvuv", "event", "template_generate_click", props],
      ["plausible", "template_generate_click", { props }],
      ["umami", "template_generate_click", props],
    ]);
    Object.defineProperty(globalThis, "window", { configurable: true, value: {
      plausible: () => { throw new Error("blocked"); },
      umami: { track: () => { umamiAfterFailure = true; return Promise.reject(new Error("offline")); } },
    } });
    assert.doesNotThrow(() => trackTemplateEvent("template_generate_click", props));
    assert.equal(umamiAfterFailure, true);
    await new Promise((resolve) => setTimeout(resolve, 0));
    Object.defineProperty(globalThis, "window", { configurable: true, value: {} });
    assert.doesNotThrow(() => trackTemplateEvent("template_generate_click", props));
  } finally {
    if (previous) Object.defineProperty(globalThis, "window", previous);
    else Reflect.deleteProperty(globalThis, "window");
  }
});


test("PVUV queues events before its script loads and confirms each browser-observed conversion once", () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "window");
  const items = new Map<string, string>();
  const win = { localStorage: { getItem: (key: string) => items.get(key), setItem: (key: string, value: string) => items.set(key, value) } } as unknown as typeof window;
  try {
    Object.defineProperty(globalThis, "window", { configurable: true, value: win });
    trackEventOnce("purchase_completed", "private-order-id", { purchase_mode: "one_time" });
    trackEventOnce("purchase_completed", "private-order-id", { purchase_mode: "one_time" });
    const queued = (win as unknown as { pvuv: { q: unknown[][] } }).pvuv.q;
    assert.deepEqual(queued, [["event", "purchase_completed", { purchase_mode: "one_time" }]]);
    assert.equal(JSON.stringify(queued).includes("private-order-id"), false);
    for (let i = 0; i < 120; i++) trackTemplateEvent("generate_click", {});
    assert.equal(queued.length, 100);
  } finally {
    if (previous) Object.defineProperty(globalThis, "window", previous);
    else Reflect.deleteProperty(globalThis, "window");
  }
});
