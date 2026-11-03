"use client";

import { useRef } from "react";

export function TemplatePreviewVideo({ src, poster }: { src: string; poster: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  async function playFromCardClick() {
    const video = videoRef.current;
    if (!video || !video.paused) return;
    try {
      video.muted = false;
      await video.play();
    } catch {
      video.muted = true;
      await video.play().catch(() => {});
    }
  }
  return (
    <video ref={videoRef} controls muted playsInline loop preload="none" poster={poster || undefined} onPlay={() => {
      document.querySelectorAll("video").forEach((video) => {
        if (video !== videoRef.current) video.pause();
      });
    }} onClick={() => void playFromCardClick()}>
      <source src={src} type="video/mp4" />
    </video>
  );
}
