"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { getPosterDimensions } from "@/lib/config/posterDimensions";
import { templateImageAlt } from "@/lib/seo/templateImageAlt";
import { ArrowUpRight, ChevronLeft, ChevronRight, Play, VolumeX } from "lucide-react";
import { type TemplateCatalogItem } from "@/lib/config/templateCatalog";
import { calculateCreditsRequired } from "@/lib/config/creditPolicy";

const filters = ["All templates", "Cinematic", "Comedy", "Dance & music"] as const;
type Filter = (typeof filters)[number];
const SCROLL_EDGE_PX = 2;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function TemplateCard({ template, active, eager, onActiveChange }: {
  template: TemplateCatalogItem;
  active: boolean;
  eager: boolean;
  onActiveChange: (slug: string | null) => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoReady, setVideoReady] = useState(false);
  const [previewRequested, setPreviewRequested] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (active) {
      void video.play().catch(() => undefined);
    } else {
      video.pause();
      video.currentTime = 0;
    }
  }, [active, previewRequested]);

  useEffect(() => {
    if (!active) return;
    const stopWhenHidden = () => { if (document.hidden) onActiveChange(null); };
    document.addEventListener("visibilitychange", stopWhenHidden);
    return () => document.removeEventListener("visibilitychange", stopWhenHidden);
  }, [active, onActiveChange]);

  const startPreview = () => {
    if (prefersReducedMotion()) return;
    if (template.previewVideoUrl) setPreviewRequested(true);
    onActiveChange(template.slug);
  };
  const duration = template.supportedDurationSeconds[0];

  return (
    <Link className="template-card"
      data-analytics-template={template.slug} data-active={active} href={`/templates/${template.slug}`}
      onMouseEnter={startPreview} onMouseLeave={() => onActiveChange(null)}
      onFocus={startPreview} onBlur={() => onActiveChange(null)}
      aria-label={`Open ${template.title} template`}>
      {template.posterUrl ? (
        <Image className="template-card__poster" src={template.posterUrl} alt={templateImageAlt(template.title)} {...getPosterDimensions(template.posterUrl)}
          sizes="(max-width: 767px) 82vw, (max-width: 1100px) 44vw, 220px"
          preload={eager} />
      ) : (
        <div className="template-card__placeholder" aria-hidden="true"><span>{template.shortTitle}</span></div>
      )}
      {previewRequested && template.previewVideoUrl ? (
        <video ref={videoRef} className="template-card__video" data-visible={active && videoReady} data-sidebars={template.previewHasSidebars}
          muted loop playsInline preload="none" onCanPlay={() => setVideoReady(true)}>
          <source src={template.previewVideoUrl} type="video/mp4" />
        </video>
      ) : null}
      <div className="template-card__shade" aria-hidden="true" />
      <div className="template-card__top">
        <span className="card-category">{template.category}</span>
        {template.previewVideoUrl && <span className="card-preview"><VolumeX size={13} /><span>{active && videoReady ? "Previewing" : "Hover to preview"}</span></span>}
      </div>
      <div className="template-card__content">
        <h3>{template.title}</h3>
        <div className="template-card__meta">
          <span>{duration ? <>{duration}s <span className="meta-dot">·</span> {template.creditQuote ?? `${calculateCreditsRequired(duration)} Credits`}</> : "Duration pending"}</span>
          <span className="template-card__arrow" aria-hidden="true"><ArrowUpRight size={19} /></span>
        </div>
      </div>
    </Link>
  );
}

export function TemplateGallery({ catalog }: { catalog: readonly TemplateCatalogItem[] }) {
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("All templates");
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const templates = catalog.filter(t => filter === "All templates" || t.collection === filter);
  const templateKey = templates.map((template) => template.slug).join("|");

  useLayoutEffect(() => {
    const element = scrollerRef.current;
    if (!element) return;
    element.scrollLeft = 0;
    const update = () => {
      const max = element.scrollWidth - element.clientWidth;
      setCanScrollLeft(element.scrollLeft > SCROLL_EDGE_PX);
      setCanScrollRight(max - element.scrollLeft > SCROLL_EDGE_PX);
    };
    update();
    element.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(element);
    for (const child of element.children) observer.observe(child);
    return () => {
      element.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, [templateKey]);

  const slide = (direction: -1 | 1) => {
    const element = scrollerRef.current;
    if (!element) return;
    const card = element.querySelector<HTMLElement>(".template-card");
    const styles = getComputedStyle(element);
    const gap = Number.parseFloat(styles.columnGap || styles.gap) || 16;
    const distance = (card?.offsetWidth ?? Math.round(element.clientWidth * 0.8)) + gap;
    element.scrollBy({ left: direction * distance, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  return (
    <>
      <div className="section-heading">
        <div className="section-title"><h2 id="gallery-title">The template collection</h2><span>{catalog.length} formats</span></div>
        <span className="gallery-hint"><Play size={12} /> A little inspiration. A whole new video.</span>
      </div>
      <div className="gallery-toolbar">
        <div className="gallery-filters" role="group" aria-label="Filter templates">
          {filters.map(item => <button key={item} type="button" aria-pressed={filter === item}
            onClick={() => { setFilter(item); setActiveSlug(null); }}>{item}</button>)}
        </div>
        <span className="gallery-count" aria-live="polite">{templates.length} templates</span>
      </div>
      <div className="gallery-rail">
        <button className="gallery-arrow gallery-arrow--prev" type="button"
          aria-label="Show earlier templates" aria-controls="template-gallery-scroller"
          data-disabled={!canScrollLeft} onClick={() => { if (canScrollLeft) slide(-1); }}>
          <ChevronLeft size={20} />
        </button>
        <div className="template-gallery" id="template-gallery-scroller" ref={scrollerRef}
          role="region" aria-label="Template gallery">
          {templates.map((template, index) => <TemplateCard key={template.slug} template={template}
            eager={index === 0}
            active={activeSlug === template.slug} onActiveChange={setActiveSlug} />)}
        </div>
        <button className="gallery-arrow gallery-arrow--next" type="button"
          aria-label="Show later templates" aria-controls="template-gallery-scroller"
          data-disabled={!canScrollRight} onClick={() => { if (canScrollRight) slide(1); }}>
          <ChevronRight size={20} />
        </button>
      </div>
      <p className="gallery-footnote"><span className="gallery-footnote__desktop">Use the arrows to slide. Hover to expand and preview. Click to open a template.</span><span className="gallery-footnote__touch">Swipe to explore. Tap a card to open its template.</span></p>
      <p className="gallery-browse-all"><Link href="/templates">Browse all templates<ArrowUpRight size={13} /></Link></p>
    </>
  );
}
