"use client";

import { useRef, useState, type ReactNode, type KeyboardEvent } from "react";
import { TemplateHistory } from "@/components/history/TemplateHistory";

type Step = { title: string; description: string };
const tabs = [{ id: "preview", label: "Examples" }, { id: "guide", label: "How it works" }, { id: "history", label: "My history" }] as const;
type Tab = typeof tabs[number]["id"];
export function TemplateWorkspace({ children, templateSlug, title, steps, titles }: { children: ReactNode; templateSlug: string; title: string; steps: Step[]; titles: Record<string, string> }) {
  const [tab, setTab] = useState<Tab>("preview");
  const root = useRef<HTMLDivElement>(null);
  function select(next: Tab) {
    root.current?.querySelectorAll("video").forEach(video => video.pause());
    setTab(next);
  }
  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const offset = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    const next = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : offset ? (index + offset + tabs.length) % tabs.length : -1;
    if (next < 0) return;
    event.preventDefault(); select(tabs[next].id);
    root.current?.querySelector<HTMLButtonElement>(`#workspace-tab-${tabs[next].id}`)?.focus();
  }
  return <div ref={root} className="template-workspace-panels">
    <div className="workspace-tabs" role="tablist" aria-label="Template workspace">{tabs.map((item, index) => <button key={item.id} type="button" role="tab" id={`workspace-tab-${item.id}`} aria-selected={tab === item.id} aria-controls={`workspace-panel-${item.id}`} tabIndex={tab === item.id ? 0 : -1} onClick={() => select(item.id)} onKeyDown={event => navigate(event, index)}>{item.label}</button>)}</div>
    <div role="tabpanel" id="workspace-panel-preview" aria-labelledby="workspace-tab-preview" hidden={tab !== "preview"} tabIndex={0}>{children}</div>
    <div role="tabpanel" id="workspace-panel-guide" aria-labelledby="workspace-tab-guide" hidden={tab !== "guide"} tabIndex={0} className="workspace-guide"><h3>Create your {title} video</h3><ol>{steps.map(step => <li key={step.title}><h4>{step.title}</h4><p>{step.description}</p></li>)}</ol><button type="button" onClick={() => document.getElementById("template-generator-title")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" })}>Go to generator</button></div>
    <div role="tabpanel" id="workspace-panel-history" aria-labelledby="workspace-tab-history" hidden={tab !== "history"} tabIndex={0}>{tab === "history" && <TemplateHistory templateSlug={templateSlug} titles={titles} />}</div>
  </div>;
}
