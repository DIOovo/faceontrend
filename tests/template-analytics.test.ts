import assert from "node:assert/strict";
import test from "node:test";
import { trackTemplateEvent } from "../lib/analytics/templateEvents.ts";

test("template events reach both trackers and tracker failures cannot block the other", async () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "window");
  const calls: unknown[] = [];
  let umamiAfterFailure = false;
  const props = { template: "jisoo-addicted-dance-ai", duration: 23, resolution: "720P", credits: 383 };
  try {
    Object.defineProperty(globalThis, "window", { configurable: true, value: {
      plausible: (name: string, options: unknown) => calls.push(["plausible", name, options]),
      umami: { track: (name: string, data: unknown) => calls.push(["umami", name, data]) },
    } });
    trackTemplateEvent("template_generate_click", props);
    assert.deepEqual(calls, [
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
