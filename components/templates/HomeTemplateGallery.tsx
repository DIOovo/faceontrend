"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { getPosterDimensions } from "@/lib/config/posterDimensions";
import { templateImageAlt } from "@/lib/seo/templateImageAlt";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play, Search, Volume2, VolumeX } from "lucide-react";
import type { TemplateCatalogItem } from "@/lib/config/templateCatalog";
import { getLatestTemplates, getPopularTemplates } from "@/lib/config/homeCollections";

const filters = ["All templates", "Cinematic", "Comedy", "Dance & music"] as const;
const collections = ["Latest", "Popular picks", "All templates"] as const;

function Preview({ template, muted }: { template: TemplateCatalogItem; muted: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const stop = () => { if (document.hidden) ref.current?.pause(); };
    document.addEventListener("visibilitychange", stop);
    return () => document.removeEventListener("visibilitychange", stop);
  }, []);
  return <>
    <video ref={ref} autoPlay muted={muted} loop playsInline preload="none" poster={template.posterUrl}
      onError={() => setFailed(true)} onPlay={event => { document.querySelectorAll("video").forEach(video => { if (video !== event.currentTarget) video.pause(); }); }} aria-hidden="true">
      <source src={template.demoVideoUrl ?? template.previewVideoUrl} type="video/mp4" />
    </video>
    {failed && <span className="film-wall__error">Preview unavailable. Open the template to explore.</span>}
  </>;
}

export function HomeTemplateGallery({ catalog, initialTime }: { catalog: readonly TemplateCatalogItem[]; initialTime: number }) {
  const [now, setNow] = useState(initialTime);
  const [collection, setCollection] = useState<(typeof collections)[number]>("Latest");
  const [filter, setFilter] = useState<(typeof filters)[number]>("All templates");
  const [query, setQuery] = useState("");
  const [centerSlug, setCenterSlug] = useState(catalog[0]?.slug);
  const [muted, setMuted] = useState(true);
  const [playingSlug, setPlayingSlug] = useState<string | null>(null);
  useEffect(() => {
    const refresh = () => setNow(Date.now());
    const initial = window.setTimeout(refresh, 0);
    const interval = window.setInterval(refresh, 60_000);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(interval);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  const latest = getLatestTemplates(catalog, now);
  const popular = getPopularTemplates(catalog);
  const collectionItems = collection === "Latest" ? latest : collection === "Popular picks" ? popular : catalog;
  const search = query.trim().toLowerCase();
  const templates = collectionItems.filter((item) =>
    (filter === "All templates" || item.collection === filter) &&
    (!search || `${item.title} ${item.slug} ${item.category}`.toLowerCase().includes(search))
  );
  const centerIndex = Math.max(0, templates.findIndex((item) => item.slug === centerSlug));
  const centered = templates[centerIndex];

  function selectCollection(next: (typeof collections)[number]) {
    setCollection(next);
    setFilter("All templates");
    if (next === "All templates") setQuery("");
    setPlayingSlug(null);
    setCenterSlug((next === "Latest" ? latest : next === "Popular picks" ? popular : catalog)[0]?.slug);
  }

  function select(template: TemplateCatalogItem) {
    setMuted(true);
    setCenterSlug(template.slug);
    const hasPreview = Boolean(template.demoVideoUrl ?? template.previewVideoUrl);
    setPlayingSlug((current) => hasPreview && current !== template.slug ? template.slug : null);
  }
  function step(direction: number) {
    if (!templates.length) return;
    select(templates[(centerIndex + direction + templates.length) % templates.length]);
  }

  return <div className="film-wall">
    <div className="section-heading">
      <div className="section-title"><h2 id="gallery-title">The template collection</h2><span>{catalog.length} formats</span></div>
      <span className="gallery-hint">Pick a frame. See it come to life.</span>
    </div>
    <div className="film-wall__collections" role="group" aria-label="Browse template collections">
      {collections.map((item) => (
        <Fragment key={item}>
          <button type="button" aria-pressed={collection === item}
            aria-controls="home-collection-gallery"
            onClick={() => selectCollection(item)}>{item}<span>{item === "Latest" ? latest.length : item === "Popular picks" ? popular.length : catalog.length}</span></button>
          {item === "Latest" && <Link className="film-wall__collection-link" href="/gta">
            GTA AI <ArrowUpRight size={16} aria-hidden="true" />
          </Link>}
        </Fragment>
      ))}
    </div>
    <p className="film-wall__collection-note" aria-live="polite">{collection === "Latest"
      ? "Fresh additions, ready for your first take."
      : collection === "Popular picks"
        ? "A handpicked mix of dance, comedy, and cinematic formats."
        : "Every format. Find the one that feels like you."}</p>
    <div className="gallery-toolbar">
      <div className="gallery-filters" role="group" aria-label="Filter templates">
        {filters.map((item) => <button key={item} type="button"
          aria-pressed={filter === item && (item !== "All templates" || collection === "All templates")}
          onClick={() => {
            if (item === "All templates") selectCollection(item);
            else {
              setFilter(item);
              setPlayingSlug(null);
            }
          }}>{item}</button>)}
      </div>
      <label className="zine-search">
        <Search size={16} aria-hidden="true" />
        <span className="sr-only">Search this collection</span>
        <input type="search" placeholder="Search this collection" value={query}
          onChange={event => { setQuery(event.target.value); setPlayingSlug(null); }} />
      </label>
      <span className="gallery-count">{templates.length} templates</span>
    </div>
    {centered ? <>
    <div className="film-wall__stage" id="home-collection-gallery" role="region" aria-label={`${collection} template gallery`}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault(); step(event.key === "ArrowLeft" ? -1 : 1);
        }
        if (event.key === "Escape") setPlayingSlug(null);
      }}>
      {templates.map((template, index) => {
        let offset = (index - centerIndex + templates.length) % templates.length;
        if (offset > templates.length / 2) offset -= templates.length;
        const column = Math.ceil(Math.abs(offset) / 2);
        const isCenter = offset === 0;
        const hasPreview = Boolean(template.demoVideoUrl ?? template.previewVideoUrl);
        const playing = playingSlug === template.slug;
        const style = {
          "--direction": Math.sign(offset),
          "--column": column,
          "--distance": Math.abs(offset),
          "--row": Math.abs(offset) % 2 === 1 ? -1 : 1,
        } as CSSProperties;
        return <article key={template.slug} className="film-wall__card" style={style}
          data-analytics-template={template.slug} data-center={isCenter} data-playing={playing} data-distant={column > 1}>
          <button type="button" className="film-wall__media" onClick={() => select(template)}
            tabIndex={column > 1 ? -1 : 0} aria-pressed={hasPreview ? playing : isCenter}
            aria-label={`${hasPreview ? (playing ? "Pause" : "Preview") : "Select"} ${template.title}`}>
            {template.posterUrl && <Image src={template.posterUrl} alt={templateImageAlt(template.title)} {...getPosterDimensions(template.posterUrl)}
              sizes="(max-width: 767px) 76vw, (max-width: 1100px) 350px, 440px" preload={index === 0} />}
            {!template.posterUrl && !hasPreview && <span className="film-wall__text-cover" aria-hidden="true">{template.shortTitle}</span>}
            {playing && hasPreview && <Preview template={template} muted={muted} />}
            {hasPreview && <span className="film-wall__play" aria-hidden="true">{playing ? <Pause size={22} /> : <Play size={22} />}</span>}
          </button>
          {playing && (template.demoVideoUrl ?? template.previewVideoUrl) && <button type="button" className="preview-sound" aria-label={`${muted ? "Unmute" : "Mute"} ${template.title} preview`} aria-pressed={!muted} onClick={event => {
            const video = event.currentTarget.closest("article")?.querySelector("video");
            if (video) { video.muted = !muted; setMuted(!muted); void video.play().catch(() => { video.muted = true; setMuted(true); }); }
          }}>{muted ? <VolumeX size={18} /> : <Volume2 size={18} />}</button>}
          <span className="film-wall__caption">{template.title}</span>
        </article>;
      })}
    </div>
    <div className="film-wall__details">
      <div className="film-wall__selection" aria-live="polite">
        {(centered.demoVideoUrl ?? centered.previewVideoUrl) && <span className="film-wall__eyebrow">{playingSlug === centered.slug ? `Now previewing · ${muted ? "Muted" : "Sound on"}` : "Click the frame to preview"}</span>}
        <h3>{centered.title}</h3>
        <p>{centered.supportedDurationSeconds.join(" / ")}s · {centered.creditQuote}</p>
      </div>
      <Link className="film-wall__create" href={`/templates/${centered.slug}`}>Create this video <ArrowUpRight size={18} /></Link>
    </div>
    <div className="film-wall__navigation">
      <button type="button" className="film-wall__arrow" aria-label="Preview previous template" onClick={() => step(-1)}><ChevronLeft size={18} /></button>
      <div className="film-wall__dots" role="group" aria-label="Choose a template">
        {templates.map((template) => <button key={template.slug} type="button" aria-label={`Select ${template.title}`}
          aria-pressed={centered.slug === template.slug} onClick={() => select(template)}><span /></button>)}
      </div>
      <button type="button" className="film-wall__arrow" aria-label="Preview next template" onClick={() => step(1)}><ChevronRight size={18} /></button>
    </div>
    </> : <div className="film-wall__empty" id="home-collection-gallery" role="status">
      <p>{collectionItems.length ? "No templates match your search and filters." : collection === "Latest" ? "No new templates this week." : "No templates in this collection yet."}</p>
      <button type="button" className="film-wall__create" onClick={() => selectCollection("All templates")}>Explore all templates <ArrowUpRight size={18} /></button>
    </div>}
    <p className="gallery-browse-all"><Link href="/templates">Browse all templates <ArrowUpRight size={13} /></Link></p>
  </div>;
}
