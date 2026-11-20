import { PvuvIdentity } from "@/components/analytics/PvuvIdentity";
import { Suspense } from "react";
import { SiteAnalytics } from "@/components/analytics/SiteAnalytics";
import type { Metadata } from "next";
import Script from "next/script";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "./site-zine.css";
import { site } from "@/lib/config/site";
import { HOME_SEO_TITLE, HOME_SEO_DESCRIPTION } from "@/lib/config/homeSeo";
import { FilmNoise } from "@/components/FilmNoise";
const geistSans=Geist({variable:"--font-geist-sans",subsets:["latin"]});
const geistMono=Geist_Mono({variable:"--font-geist-mono",subsets:["latin"]});
export const metadata:Metadata={
  metadataBase:new URL(site.url),
  title:{default:site.brand,template:`%s | ${site.brand}`},
  description:"A curated index of trending AI video templates.",
  icons:{icon:"/logo.svg"},
  openGraph:{
    title:HOME_SEO_TITLE,
    description:HOME_SEO_DESCRIPTION,
    url:site.url,
    type:"website",
  },
  twitter:{
    card:"summary_large_image",
    title:HOME_SEO_TITLE,
    description:HOME_SEO_DESCRIPTION,
  },
};
const jsonLd=[
  {"@context":"https://schema.org","@type":"Organization",name:site.brand,url:site.url},
  {"@context":"https://schema.org","@type":"WebSite",name:site.brand,url:site.url},
];
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning><head><Suspense fallback={null}><PvuvIdentity release={process.env.VERCEL_GIT_COMMIT_SHA} /></Suspense><Script defer src="https://umami.blurb.cam/script.js" data-website-id="93afac97-e825-4ac4-bb8a-3c807ea3435b" strategy="afterInteractive" /><Script async src="https://analytics.blurb.cam/js/pa-Mmln39vRj7twtq21UB9Sc.js" strategy="afterInteractive" /><Script id="plausible-init" strategy="afterInteractive">{`window.plausible=window.plausible||function(){(plausible.q=plausible.q||[]).push(arguments)},plausible.init=plausible.init||function(i){plausible.o=i||{}};plausible.init()`}</Script><Script async src="https://www.googletagmanager.com/gtag/js?id=G-9HKCX7R9XJ" strategy="afterInteractive" /><Script id="gtag-init" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-9HKCX7R9XJ');`}</Script></head><body className={`${geistSans.variable} ${geistMono.variable} antialiased`}><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(jsonLd)}}/><FilmNoise /><Suspense fallback={null}><SiteAnalytics /></Suspense>{children}</body></html>}
