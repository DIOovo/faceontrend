"use client";

import { useEffect } from "react";
import { trackTemplateEvent, type TemplateEventProperties } from "@/lib/analytics/templateEvents";

export function TemplateAnalytics({ templateId }: { templateId: string }) {
  useEffect(() => {
    const played = new WeakSet<HTMLVideoElement>();
    const properties = (): TemplateEventProperties => {
      const generator = document.querySelector<HTMLElement>("[data-template-generator]");
      return {
        template: templateId,
        duration: Number(generator?.dataset.duration ?? 0),
        resolution: generator?.dataset.resolution ?? "",
        credits: Number(generator?.dataset.credits ?? 0),
      };
    };
    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest<HTMLElement>("[data-template-event]");
      if (button && !(button instanceof HTMLButtonElement && button.disabled)) {
        trackTemplateEvent(button.dataset.templateEvent!, {
          ...properties(),
          ...(button.dataset.slot ? { slot: button.dataset.slot } : {}),
        });
        return;
      }
      const link = event.target.closest<HTMLAnchorElement>('a[href="/pricing"]');
      if (link) trackTemplateEvent("template_pricing_click", {
        ...properties(),
        location: link.closest("[data-template-generator]") ? "generator" : "navigation",
      });
    };
    const onChange = (event: Event) => {
      const select = event.target;
      if (!(select instanceof HTMLSelectElement) || !select.dataset.templateChange) return;
      queueMicrotask(() => trackTemplateEvent(select.dataset.templateChange!, {
        ...properties(), value: select.value,
      }));
    };
    const onPlay = (event: Event) => {
      const video = event.target;
      if (!(video instanceof HTMLVideoElement) || played.has(video)) return;
      const location = video.closest<HTMLElement>("[data-template-video]")?.dataset.templateVideo;
      if (!location) return;
      played.add(video);
      trackTemplateEvent("template_video_play", { ...properties(), location });
    };
    document.addEventListener("click", onClick, true);
    document.addEventListener("change", onChange, true);
    document.addEventListener("play", onPlay, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("change", onChange, true);
      document.removeEventListener("play", onPlay, true);
    };
  }, [templateId]);
  return null;
}
