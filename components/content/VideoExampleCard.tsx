"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";

let activeDemoVideo: HTMLVideoElement | null = null;
const playbackAttempts = new WeakMap<HTMLVideoElement, number>();

function nextPlaybackAttempt(video: HTMLVideoElement) {
  const attempt = (playbackAttempts.get(video) ?? 0) + 1;
  playbackAttempts.set(video, attempt);
  return attempt;
}

function stopDemoVideo(video: HTMLVideoElement) {
  nextPlaybackAttempt(video);
  video.pause();
  video.currentTime = 0;
}

function activateDemoVideo(video: HTMLVideoElement) {
  if (activeDemoVideo && activeDemoVideo !== video) stopDemoVideo(activeDemoVideo);
  activeDemoVideo = video;
}

export function VideoExampleCard({
  title,
  description,
  src,
  poster,
  placeholderLabel,
  playLabel = "Play video",
  mutedFallbackLabel = "Playback started muted. Use the video controls to turn on sound.",
  playbackErrorLabel = "Playback could not start. Use the video controls to try again.",
  autoPlayMuted = false,
  featured = false,
}: {
  title: string;
  description?: string;
  src?: string;
  poster?: string;
  placeholderLabel?: string;
  playLabel?: string;
  mutedFallbackLabel?: string;
  playbackErrorLabel?: string;
  autoPlayMuted?: boolean;
  featured?: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const [playbackMessage, setPlaybackMessage] = useState("");
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (video && autoPlayMuted && src) {
      video.defaultMuted = true;
      video.muted = true;
      activateDemoVideo(video);
      const attempt = nextPlaybackAttempt(video);
      void video.play().then(() => {
        if (playbackAttempts.get(video) !== attempt || activeDemoVideo !== video) return;
        setStarted(true);
        setPlaybackMessage("");
      }).catch(() => {
        if (playbackAttempts.get(video) !== attempt || activeDemoVideo !== video) return;
        setStarted(false);
        setPlaybackMessage(playbackErrorLabel);
      });
    }

    return () => {
      if (!video) return;
      stopDemoVideo(video);
      if (activeDemoVideo === video) activeDemoVideo = null;
    };
  }, [autoPlayMuted, playbackErrorLabel, src]);

  async function playFromUserAction() {
    const video = videoRef.current;
    if (!video) return;

    activateDemoVideo(video);
    const attempt = nextPlaybackAttempt(video);
    setPlaybackMessage("");
    try {
      video.muted = false;
      await video.play();
    } catch {
      if (playbackAttempts.get(video) !== attempt || activeDemoVideo !== video) return;
      try {
        video.muted = true;
        await video.play();
        setPlaybackMessage(mutedFallbackLabel);
      } catch {
        if (playbackAttempts.get(video) !== attempt || activeDemoVideo !== video) return;
        setPlaybackMessage(playbackErrorLabel);
      }
    }
  }

  function handleCardClick(event: MouseEvent<HTMLElement>) {
    if (!src) return;
    if (started && event.target === videoRef.current) return;
    void playFromUserAction();
  }

  return (
    <figure
      className={`${featured ? "flex h-full min-h-0 flex-col" : ""} overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/60`}
      onClick={handleCardClick}
    >
      <div className={`relative w-full bg-zinc-950 ${featured ? "aspect-[9/16] min-h-0 flex-1 lg:aspect-auto" : "aspect-[9/16]"}`}>
        {src && !loadFailed ? (
          <>
            <video
              ref={videoRef}
              className={`h-full w-full ${featured ? "object-contain" : "object-cover"}`}
              src={src}
              poster={poster}
              loop
              autoPlay={autoPlayMuted}
              muted={autoPlayMuted}
              playsInline
              preload={autoPlayMuted ? "auto" : "none"}
              controls
              onLoadedData={() => setLoadFailed(false)}
              onError={() => {
                setLoadFailed(true);
                setStarted(false);
                if (activeDemoVideo === videoRef.current) activeDemoVideo = null;
              }}
              onPlay={() => {
                const video = videoRef.current;
                if (!video) return;
                activateDemoVideo(video);
                setStarted(true);
                setPlaybackMessage("");
              }}
              onEnded={() => {
                if (activeDemoVideo === videoRef.current) activeDemoVideo = null;
              }}
            />
            {!started && (
              <button
                type="button"
                aria-label={`${playLabel}: ${title}`}
                className="absolute inset-0 grid cursor-pointer place-items-center bg-black/20 transition-colors hover:bg-black/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-lime-400"
                onClick={(event) => {
                  event.stopPropagation();
                  void playFromUserAction();
                }}
              >
                <span className="grid size-14 place-items-center rounded-full bg-zinc-950/85 shadow-lg shadow-black/30" aria-hidden="true">
                  <span className="ml-1 block size-0 border-y-[10px] border-l-[16px] border-y-transparent border-l-white" />
                </span>
              </button>
            )}
          </>
        ) : (
          <div className="flex h-full min-h-72 w-full items-center justify-center bg-zinc-950 px-8 text-center">
            <span className="text-xs leading-relaxed text-zinc-400">
              {loadFailed ? playbackErrorLabel : placeholderLabel}
            </span>
          </div>
        )}
      </div>
      <figcaption className={`${src ? "cursor-pointer" : ""} shrink-0 p-4`}>
        <p className="text-sm font-bold text-zinc-100">{title}</p>
        {description && <p className="mt-1 text-xs leading-relaxed text-zinc-400">{description}</p>}
        {playbackMessage && <p className="mt-2 text-xs leading-relaxed text-amber-200" aria-live="polite">{playbackMessage}</p>}
      </figcaption>
    </figure>
  );
}
