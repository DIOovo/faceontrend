import type { Metadata } from "next";
import Script from "next/script";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { site } from "@/lib/config/site";
const geistSans=Geist({variable:"--font-geist-sans",subsets:["latin"]});
const geistMono=Geist_Mono({variable:"--font-geist-mono",subsets:["latin"]});
export const metadata:Metadata={
  metadataBase:new URL(site.url),
  title:{default:site.brand,template:`%s | ${site.brand}`},
  description:"A curated index of trending AI video templates.",
  icons:{icon:"/logo.svg"},
};
const jsonLd=[
  {"@context":"https://schema.org","@type":"Organization",name:site.brand,url:site.url},
  {"@context":"https://schema.org","@type":"WebSite",name:site.brand,url:site.url},
];
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en" suppressHydrationWarning><head><Script defer src="https://umami.blurb.cam/script.js" data-website-id="9076a288-0e6e-4462-a19e-41f9cc732473" strategy="afterInteractive" /><Script async src="https://analytics.blurb.cam/js/pa-0R40sF-7ha996JGrTe2jq.js" strategy="afterInteractive" /><Script id="plausible-init" strategy="afterInteractive">{`window.plausible=window.plausible||function(){(plausible.q=plausible.q||[]).push(arguments)},plausible.init=plausible.init||function(i){plausible.o=i||{}};plausible.init()`}</Script></head><body className={`${geistSans.variable} ${geistMono.variable} antialiased`}><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(jsonLd)}}/>{children}</body></html>}
