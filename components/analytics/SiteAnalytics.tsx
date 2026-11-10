"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { trackTemplateEvent } from "@/lib/analytics/templateEvents";

/** Delegated listeners cover all templates and client-side navigation without changing controls. */
export function SiteAnalytics() {
  const pathname = usePathname();
  useEffect(() => {
    const played = new WeakSet<HTMLVideoElement>();
    const properties = () => {
      const generator = document.querySelector<HTMLElement>("[data-template-generator]");
      return {
        template: generator?.dataset.templateGenerator ?? document.querySelector<HTMLElement>("[data-one-time-template]")?.dataset.oneTimeTemplate ?? (pathname.startsWith("/templates/") ? pathname.split("/")[2] : ""),
        location: pathname,
        duration: Number(generator?.dataset.duration ?? 0),
        resolution: generator?.dataset.resolution ?? "",
      };
    };
    const click = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest<HTMLElement>("[data-template-event]");
      if (button && !(button instanceof HTMLButtonElement && button.disabled)) {
        const name = button.dataset.templateEvent;
        const mapped = name === "template_one_time_click" ? "purchase_click" : name === "template_generate_click" ? "generate_click" : "upload_click";
        trackTemplateEvent(mapped, { ...properties(), ...(mapped === "purchase_click" ? { product: "generate-once", purchase_mode: "one_time" } : {}), ...(button.dataset.slot ? {slot: button.dataset.slot} : {}) });
      }
      const preview = event.target.closest<HTMLElement>(".film-wall__media");
      const card = preview?.closest<HTMLElement>("[data-analytics-template]");
      if (card && preview?.getAttribute("aria-pressed") !== "true") trackTemplateEvent("template_card_click", { ...properties(), template: card.dataset.analyticsTemplate!, action: "preview" });
      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      if (!link || link.origin !== window.location.origin) return;
      if (link.pathname === "/pricing") trackTemplateEvent("pricing_click", properties());
      if (/^\/templates\/[^/]+$/.test(link.pathname)) trackTemplateEvent("template_card_click", { ...properties(), template: link.pathname.split("/")[2] });
      if (link.hasAttribute("download") || link.dataset.analyticsDownload) trackTemplateEvent("download_click", properties());
    };
    const change = (event: Event) => {
      const target = event.target;
      if (target instanceof HTMLInputElement && target.type === "file" && target.files?.length) trackTemplateEvent("photo_selected", { ...properties(), count: target.files.length });
      if (target instanceof HTMLSelectElement && target.dataset.templateChange) queueMicrotask(() => trackTemplateEvent("generation_option_changed", { ...properties(), option: target.dataset.templateChange!, value: target.value }));
    };
    const play = (event: Event) => {
      const video = event.target;
      if (!(video instanceof HTMLVideoElement) || played.has(video)) return;
      // Only demo/gallery videos, never private generated media.
      if (!video.closest("[data-template-video], .film-wall, .template-card")) return;
      if (["/templates/jisoo-addicted-dance-ai", "/templates/first-time-in-a-fancy-cafe-ai"].includes(pathname) && video.closest("[data-template-video]")) return;
      played.add(video);
      trackTemplateEvent("template_video_play", { ...properties(), template: video.closest<HTMLElement>("[data-analytics-template]")?.dataset.analyticsTemplate ?? properties().template });
    };
    document.addEventListener("click", click, true);
    document.addEventListener("change", change, true);
    document.addEventListener("play", play, true);
    return () => {
      document.removeEventListener("click", click, true);
      document.removeEventListener("change", change, true);
      document.removeEventListener("play", play, true);
    };
  }, [pathname]);
  return null;
}
