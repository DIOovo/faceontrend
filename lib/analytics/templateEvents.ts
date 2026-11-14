export type TemplateEventProperties = Record<string, string | number>;

type AnalyticsWindow = {
  pvuv?: ((command: "event", name: string, properties: TemplateEventProperties) => unknown) & { q?: unknown[][] };
  plausible?: (name: string, options: { props: TemplateEventProperties }) => unknown;
  umami?: { track: (name: string, properties: TemplateEventProperties) => unknown };
};

let pvuvExcluded = false;
export function setPvuvExcluded(value: boolean) { pvuvExcluded = value; }
/** Tracking failures must never interrupt navigation, uploads, or paid actions. */
export function trackTemplateEvent(name: string, properties: TemplateEventProperties) {
  if (typeof window === "undefined") return;
  const analytics = window as unknown as AnalyticsWindow;
  try {
    if (!analytics.pvuv) {
      const queued: NonNullable<AnalyticsWindow["pvuv"]> = (...args) => {
        if (queued.q!.length < 100) queued.q!.push(args);
      };
      queued.q = [];
      analytics.pvuv = queued;
    }
    const serverOnly = ["purchase_completed", "generation_started", "generation_completed", "generation_failed"];
    if (!pvuvExcluded && !(typeof document !== "undefined" && document.cookie.split(";").some(c => c.trim() === "faceontrend_analytics_optout=1")) && !serverOnly.includes(name)) {
      void Promise.resolve(analytics.pvuv("event", name, properties)).catch(() => {});
    }
  } catch {}
  try {
    void Promise.resolve(analytics.plausible?.(name, { props: properties })).catch(() => {});
  } catch {}
  try {
    void Promise.resolve(analytics.umami?.track(name, properties)).catch(() => {});
  } catch {}
}

const observed = new Set<string>();

/** Browser-observed conversions only. Keys stay in this browser, never in event properties. */
export function trackEventOnce(name: string, key: string, properties: TemplateEventProperties) {
  if (typeof window === "undefined") return;
  const storageKey = `faceontrend:analytics:${name}:${key}`;
  if (observed.has(storageKey)) return;
  observed.add(storageKey);
  if (observed.size > 1000) observed.delete(observed.values().next().value!);
  try {
    if (window.localStorage.getItem(storageKey)) return;
    window.localStorage.setItem(storageKey, "1");
  } catch { /* Storage restrictions must not interrupt the workflow. */ }
  trackTemplateEvent(name, properties);
}
