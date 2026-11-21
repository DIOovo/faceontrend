import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { formatBlogDate, type BlogPost } from "@/lib/config/blog";
import { site } from "@/lib/config/site";
import { serializeJsonLd } from "@/lib/seo/templateStructuredData";

export function blogPostMetadata({ path, title, seoTitle, description, publishedAt, cover }: BlogPost): Metadata {
  const images = [{ url: cover.src, alt: cover.alt, width: cover.width, height: cover.height }];
  return {
    title: { absolute: seoTitle },
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, type: "article", publishedTime: publishedAt, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export function BlogArticle({ post, intro, children }: { post: BlogPost; intro: string; children: ReactNode }) {
  const { path, title, description, publishedAt, cover } = post;
  const url = new URL(path, site.url).href;
  const publisher = { "@type": "Organization", name: site.brand, url: site.url };
  const article = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description,
    url,
    mainEntityOfPage: url,
    image: new URL(cover.src, site.url).href,
    datePublished: publishedAt,
    author: publisher,
    publisher,
  };

  return <main className="blog-shell">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(article) }} />
    <article className="blog-article">
      <header className="blog-heading">
        <Link className="blog-back" href="/blog"><ArrowLeft size={16} aria-hidden="true" /> All articles</Link>
        <h1>{title}</h1>
        <p>{intro}</p>
        <time className="blog-date" dateTime={publishedAt}>{formatBlogDate(publishedAt)}</time>
      </header>
      <Image {...cover} alt={cover.alt} className="blog-article__cover" preload sizes="(max-width: 720px) 100vw, 1080px" />
      <div className="blog-prose">{children}</div>
    </article>
  </main>;
}
