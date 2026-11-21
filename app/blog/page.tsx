import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { blogPosts, formatBlogDate } from "@/lib/config/blog";

const title = "FaceOnTrend Blog";
const description = "Practical guides to making AI images and videos from your photos, with examples from FaceOnTrend templates.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/blog" },
  openGraph: { title, description, url: "/blog", type: "website", images: [{ url: blogPosts[0].cover.src, alt: blogPosts[0].cover.alt }] },
  twitter: { card: "summary_large_image", title, description, images: [blogPosts[0].cover.src] },
};

export default function BlogPage() {
  return <main className="blog-shell blog-index">
    <header className="blog-heading">
      <h1>Blog</h1>
      <p>Guides for making AI images and videos from your photos.</p>
    </header>
    <div className="blog-feed">
      {blogPosts.map(post => (
        <article key={post.path}>
          <Link className="blog-entry" href={post.path}>
            <Image {...post.cover} alt="" className="blog-entry__image" sizes="(max-width: 720px) 100vw, 54vw" />
            <div className="blog-entry__body">
              <time className="blog-date" dateTime={post.publishedAt}>
                {formatBlogDate(post.publishedAt)}
              </time>
              <h2>{post.title}</h2>
              <p>{post.description}</p>
              <span className="blog-entry__more">Read article <ArrowUpRight size={17} aria-hidden="true" /></span>
            </div>
          </Link>
        </article>
      ))}
    </div>
  </main>;
}
