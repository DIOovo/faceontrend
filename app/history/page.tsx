import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { HistoryAutoRefresh } from "@/components/history/HistoryAutoRefresh";
import { getVerifiedAuthUser } from "@/lib/auth";
import { listOwnedRealJobs } from "@/lib/jobs/service";
import { site } from "@/lib/config/site";
import { gtaLoadingScreen } from "@/lib/config/gtaLoadingScreen";
import { getImageTemplate } from "@/lib/config/nanoBanana";
import { jobImageUrl } from "@/lib/jobs/history";

export const instant = false;
export const metadata: Metadata = {
  title: `My Creations — ${site.brand}`,
  description: "Your private AI video and image generation history.",
  robots: { index: false, follow: false },
};

const PAGE_SIZE = 6;

function pageNumber(value: string | string[] | undefined): number {
  const parsed = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}

function statusLabel(status: string) {
  if (status === "succeeded") return "Ready";
  if (status === "failed") return "Failed";
  if (status === "processing") return "Generating";
  return "Queued";
}

export default async function HistoryPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  const user = await getVerifiedAuthUser();
  if (!user) redirect("/account?next=%2Fhistory");

  const requestedPage = pageNumber((await searchParams).page);
  const first = await listOwnedRealJobs(user.id, requestedPage, PAGE_SIZE);
  const totalPages = Math.max(1, Math.ceil(first.total / PAGE_SIZE));
  const page = Math.min(requestedPage, totalPages);
  const result = page === requestedPage ? first : await listOwnedRealJobs(user.id, page, PAGE_SIZE);
  const hasActive = result.jobs.some(
    (job) => job.status === "queued" || job.status === "processing"
  );

  return (
    <PageShell lang="en">
      <HistoryAutoRefresh enabled={hasActive} />
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black tracking-tight">My Creations</h1>
            <p className="mt-2 text-sm text-zinc-400">
              Generation continues in the background, even after you close the browser.
            </p>
          </div>
          <Link href="/" className="text-sm font-semibold text-lime-400 hover:text-lime-300">
            Create another video
          </Link>
        </div>

        {result.jobs.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-8 text-center">
            <p className="text-sm text-zinc-400">You have no real generation records yet.</p>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {result.jobs.map((job) => {
              const imageTemplate = getImageTemplate(job.templateId);
              const isLoadingScreen = job.templateId === gtaLoadingScreen.id;
              const imageUrl = jobImageUrl(job);
              const ready = job.status === "succeeded" && Boolean(job.resultAudioRef);
              const statusClass =
                job.status === "succeeded"
                  ? "text-lime-400"
                  : job.status === "failed"
                    ? "text-red-400"
                    : "text-amber-300";
              return (
                <article
                  key={job.id}
                  className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/60"
                >
                  {imageUrl ? (
                    <Image className="aspect-[9/16] w-full bg-black object-contain" src={imageUrl}
                      alt={isLoadingScreen ? "Your illustrated loading screen poster" : "Your generated image"}
                      width={isLoadingScreen ? gtaLoadingScreen.width : 1024}
                      height={isLoadingScreen ? gtaLoadingScreen.height : 1024} unoptimized />
                  ) : ready ? (
                    <video
                      className="aspect-[9/16] w-full bg-black object-cover"
                      src={`/api/download/${job.id}?v=audio`}
                      controls
                      playsInline
                      preload="metadata"
                    />
                  ) : (
                    <div className="flex aspect-[9/16] items-center justify-center bg-zinc-950 px-6 text-center">
                      <p className={`text-sm font-bold ${statusClass}`}>{statusLabel(job.status)}</p>
                    </div>
                  )}
                  <div className="space-y-3 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className={`text-xs font-bold uppercase tracking-wide ${statusClass}`}>
                        {statusLabel(job.status)}
                      </span>
                      <time className="text-xs text-zinc-500" dateTime={job.createdAt}>
                        {new Date(job.createdAt).toLocaleDateString("en-US")}
                      </time>
                    </div>
                    <p className="text-xs text-zinc-400">
                      {imageTemplate ? `${imageTemplate.title} · PNG` : `${job.durationSeconds ?? 15}s`} · {job.quality} · {job.aspectRatio ?? "9:16"} ·{" "}
                      {job.creditsCharged} credits
                    </p>
                    {job.status === "failed" && job.creditsRefunded > 0 && (
                      <p className="text-xs text-zinc-400">Credits refunded automatically.</p>
                    )}
                    {imageUrl && (
                      <a href={`${imageUrl}&download=1`} className="block rounded-xl bg-lime-400 px-4 py-2 text-center text-sm font-bold text-zinc-950">Download PNG</a>
                    )}
                    {ready && (
                      <a
                        href={`/api/download/${job.id}?v=audio`}
                        className="block rounded-xl bg-lime-400 px-4 py-2 text-center text-sm font-bold text-zinc-950 hover:bg-lime-300"
                      >
                        Download MP4
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {totalPages > 1 && (
          <nav className="mt-8 flex items-center justify-center gap-4" aria-label="Video history pages">
            {page > 1 ? (
              <Link href={`/history?page=${page - 1}`} className="text-sm text-lime-400 hover:text-lime-300">
                Previous
              </Link>
            ) : (
              <span className="text-sm text-zinc-700">Previous</span>
            )}
            <span className="text-xs text-zinc-500">
              Page {page} of {totalPages}
            </span>
            {page < totalPages ? (
              <Link href={`/history?page=${page + 1}`} className="text-sm text-lime-400 hover:text-lime-300">
                Next
              </Link>
            ) : (
              <span className="text-sm text-zinc-700">Next</span>
            )}
          </nav>
        )}
      </div>
    </PageShell>
  );
}
