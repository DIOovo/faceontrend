import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { LoadingScreenGenerator } from "@/components/generator/LoadingScreenGenerator";
import { GalleryHeader } from "@/components/templates/GalleryHeader";
import { Footer } from "@/components/layout/chrome";
import { RelatedTemplates } from "@/components/templates/RelatedTemplates";
import { gtaLoadingScreen } from "@/lib/config/gtaLoadingScreen";
import { gtaAiCarGuide } from "@/lib/config/blog";
import { GTA_LOADING_SCREEN_CREDITS } from "@/lib/config/pricing";
import { loadingScreenGenerationReady } from "@/lib/jobs/service";
import { serializeJsonLd } from "@/lib/seo/templateStructuredData";
import "../../gta/gta.css";
import "./loading-screen.css";

const title = "GTA 6 Loading Screen AI Filter | FaceOnTrend";
const description = "Use the GTA 6 loading screen AI filter to turn one photo into an original illustrated poster with neon sunsets, palm trees, and bold comic-book shading.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: gtaLoadingScreen.href },
  openGraph: { type: "website", title, description, url: gtaLoadingScreen.href, images: [gtaLoadingScreen.artwork] },
  twitter: { card: "summary_large_image", title, description, images: [gtaLoadingScreen.artwork] },
};

const steps = [
  ["Choose a photo", "Use a well-lit waist-up shot for people or a clear photo of your pet. For a vehicle, show the whole body and wheels from a front corner."],
  ["Generate your poster", "The filter uses recognizable features from your photo and illustrates them in an original waterfront scene with bold outlines and sunset colors."],
  ["Watch the reveal and save", "Replay the slide-up reveal on the page. Download the portrait PNG for your lock screen, avatar, or social post."],
] as const;

const faq = [
  { question: "What is the GTA 6 loading screen AI filter?", answer: "It turns one photo into original loading-screen-inspired fan art. The illustration uses comic-book shading, tropical streets and a neon sunset." },
  { question: "What do I download?", answer: `One 1K portrait PNG at ${gtaLoadingScreen.width} × ${gtaLoadingScreen.height} pixels. The reveal animation plays on this page.` },
  { question: "Can I use a couple photo or a pet photo?", answer: "Yes. Upload one photo with both people clearly visible, or a clear photo of your pet. Use images you have permission to upload." },
  { question: "Can I make a GTA loading screen with my car?", answer: "Yes. Upload one photo of your vehicle. The filter illustrates the car itself and the background in the same style, then saves a vertical PNG." },
  { question: "Does the poster use official GTA artwork?", answer: "FaceOnTrend generates original artwork from your photo. This independent template is unaffiliated with Rockstar Games and Take-Two Interactive." },
  { question: "How many credits does it cost?", answer: `Each poster costs ${GTA_LOADING_SCREEN_CREDITS} credits. Credits are returned if the generation fails.` },
] as const;

const related = [
  { slug: "gta-5-goodbye-ai", title: "GTA 5 Goodbye" },
  { slug: "dropped-truck-gta-6-ai", title: "Dropped Truck GTA 6" },
  { slug: "bad-times-ai", title: "Bad Times" },
  { slug: "end-of-watch-ai", title: "End of Watch" },
  { slug: "need-for-speed-ai", title: "Need for Speed" },
];

export default function LoadingScreenPage() {
  return <div className="gta-collection loading-screen">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd({
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: title,
      description,
      url: `https://faceontrend.com${gtaLoadingScreen.href}`,
      primaryImageOfPage: `https://faceontrend.com${gtaLoadingScreen.artwork}`,
    }) }} />
    <GalleryHeader />
    <main className="loading-shell">
      <Link className="gta-back-link" href="/gta"><ArrowLeft size={16} aria-hidden="true" /> GTA AI</Link>
      <header className="loading-heading">
        <h1>GTA 6 <span>Loading Screen</span></h1>
        <p>{gtaLoadingScreen.description}</p>
      </header>
      <LoadingScreenGenerator enabled={loadingScreenGenerationReady()} credits={GTA_LOADING_SCREEN_CREDITS} />
      <section className="loading-article" aria-labelledby="loading-how">
        <h2 id="loading-how">From photo to street poster</h2>
        <ol className="loading-steps">
          {steps.map(([heading, copy], index) => <li key={heading}>
            <span aria-hidden="true">{index + 1}</span><h3>{heading}</h3><p>{copy}</p>
          </li>)}
        </ol>
      </section>
      <section className="loading-article loading-faq" aria-labelledby="loading-faq">
        <h2 id="loading-faq">GTA loading screen FAQ</h2>
        {faq.map(({ question, answer }) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}
      </section>
      <Link className="gta-card-link loading-related" href="/templates/gta-5-goodbye-ai">
        Explore the GTA 5 Goodbye video template <ArrowUpRight size={18} aria-hidden="true" />
      </Link>
      <Link className="gta-card-link" href={gtaAiCarGuide.path}>
        {gtaAiCarGuide.title} <ArrowUpRight size={18} aria-hidden="true" />
      </Link>
      <RelatedTemplates slug={gtaLoadingScreen.id} related={related} heading="Choose your next template" />
    </main>
    <Footer lang="en" />
  </div>;
}
