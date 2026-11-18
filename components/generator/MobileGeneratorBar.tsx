"use client";

import { useEffect, useState, type RefObject } from "react";
import { ArrowRight, Download, LoaderCircle } from "lucide-react";

type Props = {
  root: RefObject<HTMLElement | null>;
  phase: string;
  cost: number;
  duration: number;
  resolution: string;
  aspect: string;
  photoCount: number;
  minPhotos: number;
  passCount?: number;
  oneTimeLabel: string | null;
  oneTimeDuration: number;
  available: boolean;
  error: string | null;
  resultUrl?: string;
  onAddPhoto: () => void;
  onAction: () => void;
  actionLabel: string;
  actionDisabled: boolean;
  quoteLabel: string;
};

/** A shortcut to review existing actions; it never submits a paid request. */
export function MobileGeneratorBar(props: Props) {
  const [actionsVisible, setActionsVisible] = useState(false);
  const [editing, setEditing] = useState(false);
  useEffect(() => {
    const target = props.root.current?.querySelector("[data-generator-purchase-options]");
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => setActionsVisible(entry.isIntersecting), { rootMargin: "0px 0px -140px 0px", threshold: 0.25 });
    observer.observe(target);
    return () => observer.disconnect();
  }, [props.root, props.phase]);
  useEffect(() => {
    const update = () => setEditing(document.activeElement instanceof HTMLInputElement && !["file", "checkbox", "radio", "button"].includes(document.activeElement.type) || document.activeElement instanceof HTMLTextAreaElement);
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", update);
    return () => { document.removeEventListener("focusin", update); document.removeEventListener("focusout", update); };
  }, []);
  const busy = props.phase === "running" || props.phase === "submitting";
  const done = props.phase === "done" && Boolean(props.resultUrl);
  function jump(selector: string) {
    let target = props.root.current?.querySelector<HTMLElement>(selector);
    if (selector === ".generator-uploads") {
      const empty = Array.from(target?.querySelectorAll<HTMLInputElement>('input[type="file"]') ?? []).find(input => !input.files?.length);
      target = empty?.parentElement?.querySelector<HTMLElement>('[data-template-event="template_upload_click"]') ?? target;
    }
    if (!target) return;
    target.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "center" });
    target.focus({ preventScroll: true });
  }
  const needsPhotos = props.photoCount < props.minPhotos;
  return <aside className="mobile-generator-bar" aria-label="Video creation shortcuts" hidden={editing || actionsVisible && !busy && !done}>
    <div className="mobile-generator-bar__row">
      <div className="mobile-generator-bar__quote" aria-live="polite">
        <strong>{done ? "Your video is ready" : busy ? "Creating your video…" : props.quoteLabel}</strong>
        <span>{props.duration}s · {props.resolution} · {props.aspect}</span>
      </div>
      {done ? <a href={props.resultUrl} download className="mobile-generator-bar__action"><Download size={17} /> Download</a> : <button type="button" className="mobile-generator-bar__action" disabled={!busy && (needsPhotos ? !props.available : props.actionDisabled)} onClick={() => busy ? jump("[data-generator-progress]") : needsPhotos ? props.onAddPhoto() : props.onAction()}>
        {busy ? <><LoaderCircle size={16} className="mobile-generator-bar__spinner" /> View progress</> : <>{needsPhotos ? "Add photos" : props.actionLabel}<ArrowRight size={17} /></>}
      </button>}
    </div>
    {!busy && !done && <div className="mobile-generator-bar__note"><button type="button" onClick={() => jump(".generator-uploads")}>{props.photoCount < props.minPhotos ? `${props.photoCount} / ${props.minPhotos} required photos` : `${props.photoCount} ${props.photoCount === 1 ? "photo" : "photos"} added`}</button>{(props.passCount || props.oneTimeLabel) ? <button type="button" onClick={() => jump("[data-generator-purchase-options]")}>{props.passCount ? `Use a pass · ${props.passCount} available` : `Or ${props.oneTimeLabel} once`} · 720P · {props.oneTimeDuration}s</button> : null}</div>}
    {props.error && <button type="button" className="mobile-generator-bar__error" onClick={() => jump('[data-generator-error]')}>View message <ArrowRight size={13} /></button>}
    {!props.available && !busy && !done && <p className="mobile-generator-bar__note">Generation is temporarily unavailable.</p>}
  </aside>;
}
