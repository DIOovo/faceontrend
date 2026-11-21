"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import type { HistoryItem } from "@/lib/jobs/history";
import { gtaLoadingScreen } from "@/lib/config/gtaLoadingScreen";

type HistoryPage = { jobs: HistoryItem[]; total: number; page: number; pageSize: number };
const statusLabels = { queued: "Queued", processing: "Generating", succeeded: "Ready", failed: "Failed" };
export function TemplateHistory({ templateSlug, titles }: { templateSlug: string; titles: Record<string, string> }) {
  const [page, setPage] = useState(1);
  const [retry, setRetry] = useState(0);
  const [data, setData] = useState<HistoryPage | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "login" | "error">("loading");
  const [view, setView] = useState<"grid" | "list">("grid");
  useEffect(() => {
    const controller = new AbortController();
    let pending = false;
    async function load() {
      if (pending || document.hidden) return;
      pending = true;
      try {
        const response = await fetch(`/api/jobs/history?page=${page}`, { cache: "no-store", signal: controller.signal });
        if (response.status === 401) { setData(null); setState("login"); return; }
        if (!response.ok) throw new Error("HISTORY_UNAVAILABLE");
        const result: HistoryPage = await response.json();
        if (!controller.signal.aborted) { setData(result); setState("ready"); }
      } catch { if (!controller.signal.aborted) setState("error"); }
      finally { pending = false; }
    }
    void load();
    const timer = window.setInterval(() => void load(), 15_000);
    const refresh = () => void load();
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => { controller.abort(); window.clearInterval(timer); window.removeEventListener("focus", refresh); document.removeEventListener("visibilitychange", refresh); };
  }, [page, retry]);
  const signIn = `/account?next=${encodeURIComponent(`/templates/${templateSlug}`)}`;
  function changePage(value: number) { setState("loading"); setData(null); setPage(value); }
  return <section aria-label="Your generation history" className="workspace-history">
    <div className="workspace-history__heading"><div><h3>Your creations</h3><p>All templates · Updates automatically while this panel is open.</p></div>
      <div className="workspace-view" role="group" aria-label="History layout">{(["grid", "list"] as const).map(item => <button key={item} type="button" aria-pressed={view === item} onClick={() => setView(item)}>{item === "grid" ? "Grid" : "List"}</button>)}</div>
    </div>
    {state === "loading" && <p className="workspace-message" role="status">Loading your creations…</p>}
    {state === "login" && <div className="workspace-message"><p>Sign in to see your account’s images and videos here.</p><Link href={signIn}>Sign in to view history</Link></div>}
    {state === "error" && <div className="workspace-message" role="alert"><p>Your history could not be refreshed.</p><button type="button" onClick={() => { setState("loading"); setRetry(value => value + 1); }}>Try again</button></div>}
    {data && <>
      {!data.jobs.length ? <p className="workspace-message">Create an image or video with Credits and it will appear here.</p> : <div className="workspace-history__items" data-view={view}>{data.jobs.map(job => <article key={job.id}>
        {job.imageUrl ? <Image src={job.imageUrl} alt="Your illustrated loading screen poster" className="aspect-[9/16] w-full object-contain" width={gtaLoadingScreen.width} height={gtaLoadingScreen.height} unoptimized />
          : job.videoUrl ? <video src={job.videoUrl} controls playsInline preload="none" onPlay={event => { document.querySelectorAll("video").forEach(video => { if (video !== event.currentTarget) video.pause(); }); }} /> : <div className="workspace-history__status" data-status={job.status}>{statusLabels[job.status]}</div>}
        <div className="workspace-history__details"><h4>{job.templateId === gtaLoadingScreen.id ? gtaLoadingScreen.title : titles[job.templateId] ?? "AI video"}</h4><p>{statusLabels[job.status]} · <time dateTime={job.createdAt}>{new Date(job.createdAt).toLocaleDateString("en-US")}</time></p><p>{job.durationSeconds ? `${job.durationSeconds}s · ` : ""}{job.resolution} · {job.aspectRatio ?? "Original frame"} · {job.creditsCharged} credits</p>
          {job.creditsRefunded > 0 && <p>{job.creditsRefunded} credits refunded.</p>}
          {job.videoUrl && <a href={job.videoUrl} download>Download MP4</a>}
          {job.imageUrl && <a href={`${job.imageUrl}&download=1`}>Download PNG</a>}
        </div>
      </article>)}</div>}
      {data.total > data.pageSize && <nav className="workspace-pagination" aria-label="History pages"><button type="button" disabled={page <= 1} onClick={() => changePage(page - 1)}>Previous</button><span>Page {page} of {Math.max(1, Math.ceil(data.total / data.pageSize))}</span><button type="button" disabled={page * data.pageSize >= data.total} onClick={() => changePage(page + 1)}>Next</button></nav>}
    </>}
    <p className="workspace-history__links"><Link href="/history">Open full account history</Link><Link href="/one-time/orders">One-Time Pass orders</Link></p>
  </section>;
}
