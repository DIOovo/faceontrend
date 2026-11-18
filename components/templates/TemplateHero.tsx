"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Maximize2, Pause, Play, X } from "lucide-react";

type Props = {
  src?: string;
  poster?: string;
  title: string;
  description: string;
  frame: "portrait" | "landscape";
  children: ReactNode;
};
export function TemplateHero({ src, poster, title, description, frame, children }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const full = useRef<HTMLVideoElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const visible = useRef(false);
  const stopped = useRef(false);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const current = video.current;
    if (!current || !screen.current) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      const otherPlaying = Array.from(document.querySelectorAll("video")).some(v => v !== current && !v.paused);
      const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
      if (document.hidden || !visible.current || saveData || motion.matches || stopped.current || dialog.current?.open || otherPlaying) {
        current.pause();
        return;
      }
      current.muted = true;
      void current.play().catch(() => {});
    };
    const observer = new IntersectionObserver(([entry]) => { visible.current = entry.intersectionRatio >= .2; sync(); }, { threshold: .2 });
    observer.observe(screen.current);
    const otherStarted = (event: Event) => { if (event.target instanceof HTMLVideoElement && event.target !== current) current.pause(); };
    document.addEventListener("play", otherStarted, true);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    return () => { observer.disconnect(); current.pause(); document.removeEventListener("play", otherStarted, true); document.removeEventListener("visibilitychange", sync); motion.removeEventListener("change", sync); };
  }, [src]);
  function closeFull() { full.current?.pause(); dialog.current?.close(); }
  return <>
    <header className="template-cinema__content">
      <h1>{title}</h1>
      <p>{description}</p>
      <div className="template-detail__facts">{children}</div>
    </header>
    {(src || poster) && <div ref={screen} className="template-cinema" data-frame={frame}>
      <video ref={video} className="template-cinema__background" src={src} poster={poster} muted loop playsInline preload="metadata" aria-hidden="true" onPlay={event => {
        document.querySelectorAll("video").forEach(other => { if (other !== event.currentTarget) other.pause(); }); setPlaying(true);
      }} onPause={() => setPlaying(false)} />
      {src && <div className="template-cinema__controls">
        <button type="button" aria-label={playing ? "Pause background preview" : "Play background preview"} aria-pressed={playing} onClick={() => {
          if (!video.current) return;
          if (video.current.paused) {
            stopped.current = false;
            video.current.muted = true;
            void video.current.play().catch(() => {});
          } else {
            stopped.current = true;
            video.current.pause();
          }
        }}>{playing ? <Pause size={17} /> : <Play size={17} />}</button>

        <button type="button" className="template-cinema__full" onClick={() => { video.current?.pause(); dialog.current?.showModal(); void full.current?.play().catch(() => {}); }}><Maximize2 size={16} /> Full example</button>
      </div>}
    </div>}
    {src && <dialog ref={dialog} className="template-cinema-dialog" aria-label={`${title} full example`} onCancel={() => full.current?.pause()} onClick={event => { if (event.target === event.currentTarget) closeFull(); }}>
      <div className="template-cinema-dialog__heading"><h2>{title} · Full example</h2><button type="button" onClick={closeFull} aria-label="Close full example"><X size={22} /></button></div>
      <video ref={full} src={src} poster={poster} controls playsInline preload="none" onPlay={event => { document.querySelectorAll("video").forEach(other => { if (other !== event.currentTarget) other.pause(); }); }} />
      <p>Full original frame. The background preview may crop the edges.</p>
    </dialog>}
  </>;
}
