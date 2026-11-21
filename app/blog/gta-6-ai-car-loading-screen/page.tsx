import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { gtaAiCarGuide, gtaAiGuide } from "@/lib/config/blog";
import { gtaLoadingScreen, gtaLoadingScreenVehicleDemo } from "@/lib/config/gtaLoadingScreen";
import { BlogArticle, blogPostMetadata } from "../BlogArticle";

export const metadata = blogPostMetadata(gtaAiCarGuide);

export default function GtaAiCarGuidePage() {
  return <BlogArticle post={gtaAiCarGuide} intro="Keep the car recognizable while changing the world around it. This guide shows how a gray BMW 5 Series goes from a rainy waterfront photo to illustrated loading-screen fan art.">
    <section>
      <h2>Give the AI a clear view of your car</h2>
      <p>Use one photo you have permission to upload. Stand at a front corner so the grille, headlights, side profile and both visible wheels are in the same frame. Leave space around the bumpers and mirrors. Soft daylight is helpful, but an evening photo works when the body lines and wheel design are still clear. Blur the plate before uploading or sharing the original.</p>
      <p>The BMW example already has wet pavement and a clear front-corner angle. Those reflections give the finished illustration a natural place to carry the warm and cool colors from the new sky.</p>
    </section>

    <section>
      <h2>Repaint the car and the setting together</h2>
      <p>A screenshot-inspired edit leans on realistic lighting, reflections and depth. A loading-screen poster uses bolder contours and flatter blocks of color. If the background looks like a comic panel while the car still looks photographic, ask for the same illustrated treatment across the body, glass and wheels. Keep the silhouette, paint and distinctive front end recognizable. <a href="https://promptowy.com/en/gta-6/car-gta-6-ai-style/">Read Promptowy’s guide to screenshot and loading-screen treatments.</a></p>
      <p>For an image editor that accepts prompts, start with this brief.</p>
      <blockquote>Draw this car as a vertical loading-screen poster on a rain-slick waterfront at sunset. Keep the body shape, gray paint, grille and wheels recognizable. Use bold outlines and cel shading on both the car and the scenery. Leave room around the bumpers and remove readable plate text.</blockquote>
    </section>

    <section>
      <h2>BMW 5 Series before and after</h2>
      <div className="blog-comparison">
        <figure>
          <Image {...gtaAiCarGuide.cover} alt={gtaAiCarGuide.cover.alt} sizes="(max-width: 600px) 46vw, 320px" />
          <figcaption>Original waterfront photo</figcaption>
        </figure>
        <figure>
          <Image src={gtaLoadingScreenVehicleDemo.result} alt="Illustrated gray BMW sedan on a rain-slick waterfront at sunset"
            width={gtaLoadingScreen.width} height={gtaLoadingScreen.height} sizes="(max-width: 600px) 46vw, 320px" />
          <figcaption>GTA-inspired loading-screen poster</figcaption>
        </figure>
      </div>
      <p>Compare the wheels, window line and headlights before you save. Small trim details can vary. A vertical poster also needs more room above and below the car than the original wide photo. The whole vehicle should still fit inside the frame.</p>
    </section>

    <section>
      <h2>Make a poster or put your car in motion</h2>
      <p>In <Link href={gtaLoadingScreen.href}>GTA 6 Loading Screen</Link>, choose <strong>Vehicle</strong> to watch the example reveal. Upload your own photo for a vertical PNG. For a moving edit, <Link href="/templates/dropped-truck-gta-6-ai">Dropped Truck GTA 6 AI</Link> puts the uploaded vehicle in a 10-second downtown video. See <Link href={gtaAiGuide.path}>the GTA AI image and video guide</Link> for the full set of templates.</p>
    </section>

    <Link className="blog-cta" href={gtaLoadingScreen.href}>Make a GTA car poster <ArrowUpRight size={18} aria-hidden="true" /></Link>
  </BlogArticle>;
}
