"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export function LoadingPosterReveal({ source, result, demo }: {
  source: string | null;
  result: string;
  demo?: "portrait" | "vehicle";
}) {
  const frame = useRef<HTMLDivElement>(null);
  const [sourceReady, setSourceReady] = useState(!source);
  const [loaded, setLoaded] = useState(false);
  const [visible, setVisible] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const target = frame.current;
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setVisible(true);
      observer.disconnect();
    }, { threshold: 0.2 });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return <div ref={frame} className="loading-poster loading-poster--reveal"
    data-revealed={sourceReady && loaded && visible} data-demo={demo}>
    {source && <Image src={source} alt="" fill unoptimized className="loading-poster__source"
      onLoad={() => setSourceReady(true)} onError={() => setSourceReady(true)} />}
    <Image src={result} alt={demo === "portrait" ? "Example loading-screen poster generated from a portrait" : demo === "vehicle" ? "Example loading-screen poster generated from a vehicle photo" : "Your illustrated loading screen poster"}
      fill unoptimized loading="eager" className="loading-poster__result"
      onLoad={() => setLoaded(true)} onError={() => setFailed(true)} />
    {failed && <p className="loading-poster__error" role="status">
      {demo ? "The example could not load." : "The preview could not load. Try downloading your PNG below."}
    </p>}
  </div>;
}
