export type TemplateEventProperties = Record<string, string | number>;

type AnalyticsWindow = {
  plausible?: (name: string, options: { props: TemplateEventProperties }) => unknown;
  umami?: { track: (name: string, properties: TemplateEventProperties) => unknown };
};

/** Tracking failures must never interrupt navigation, uploads, or paid actions. */
export function trackTemplateEvent(name: string, properties: TemplateEventProperties) {
  if (typeof window === "undefined") return;
  const analytics = window as unknown as AnalyticsWindow;
  try {
    void Promise.resolve(analytics.plausible?.(name, { props: properties })).catch(() => {});
  } catch {}
  try {
    void Promise.resolve(analytics.umami?.track(name, properties)).catch(() => {});
  } catch {}
}
