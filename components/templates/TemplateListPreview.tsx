"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { getPosterDimensions } from "@/lib/config/posterDimensions";
import { templateImageAlt } from "@/lib/seo/templateImageAlt";

export function TemplateListPreview({ title, poster, posterSize, posterAlt, src }: {
  title: string;
  poster?: string;
  posterSize?: { width: number; height: number };
  posterAlt?: string;
  src?: string;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [requested, setRequested] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const stop = () => { if (document.hidden) video.current?.pause(); };
    document.addEventListener("visibilitychange", stop);
    return () => document.removeEventListener("visibilitychange", stop);
  }, []);
  function togglePlayback() {
    if (!requested) { setRequested(true); return; }
    if (!video.current) return;
    if (video.current.paused) void video.current.play().catch(() => setFailed(true));
    else video.current.pause();
  }
  return <div className="index-card__poster list-preview">
    {poster && <Image src={poster} alt={posterAlt ?? templateImageAlt(title)} {...(posterSize ?? getPosterDimensions(poster))} sizes="(max-width: 767px) 100vw, (max-width: 1100px) 44vw, 300px" />}
    {requested && src && <video ref={video} src={src} poster={poster} autoPlay muted={muted} playsInline loop preload="none" onError={() => { setFailed(true); setPlaying(false); }} onPlay={event => {
      document.querySelectorAll("video").forEach(other => { if (other !== event.currentTarget) other.pause(); });
      setPlaying(true); setFailed(false);
    }} onPause={() => setPlaying(false)} onVolumeChange={event => setMuted(event.currentTarget.muted)} />}
    {src && <>
      <button type="button" className="list-preview__play" aria-label={`${playing ? "Pause" : "Preview"} ${title}`} aria-pressed={playing} onClick={togglePlayback}>{playing ? <Pause size={22} /> : <Play size={22} />}</button>
      {requested && <button type="button" className="preview-sound" disabled={failed} aria-label={`${muted ? "Unmute" : "Mute"} ${title} preview`} aria-pressed={!muted} onClick={() => {
        if (!video.current) return;
        video.current.muted = !muted; setMuted(!muted);
        void video.current.play().catch(() => setFailed(true));
      }}>{muted ? <VolumeX size={18} /> : <Volume2 size={18} />}</button>}
    </>}
    {failed && <p className="list-preview__error" role="status">Preview unavailable. Open the template to explore.</p>}
  </div>;
}
