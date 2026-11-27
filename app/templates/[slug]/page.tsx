import { TemplateHero } from "@/components/templates/TemplateHero";
import { showDisplayUrl } from "@/lib/config/showDisplayUrl";
import { OUTPUT_ASPECT_RATIOS } from "@/lib/config/aspectRatios";
import "./template-detail.css";
import { standardOneTimeSpec } from "@/lib/one-time/policy";
import type { Metadata } from "next";
import { site } from "@/lib/config/site";
import { getDemoDurationSeconds } from "@/lib/config/demoVideoMetadata";
import { getPosterDimensions } from "@/lib/config/posterDimensions";
import { RelatedTemplates } from "@/components/templates/RelatedTemplates";
import { TemplateStructuredData } from "@/components/templates/TemplateStructuredData";
import Link from "next/link";
import { notFound } from "next/navigation";
import { canonicalTemplateRoutes } from "@/lib/config/templateRoutes";
import { TemplateSwitcher } from "@/components/templates/TemplateSwitcher";
import { TemplateWorkspace } from "@/components/templates/TemplateWorkspace";
import { templateCatalog } from "@/lib/config/templateCatalog";
import { getTemplateBySlug } from "@/lib/config/templateCatalog";
import { GalleryHeader } from "@/components/templates/GalleryHeader";
import { Footer } from "@/components/layout/chrome";
import { ArrowLeft } from "lucide-react";
import { resolveTemplateDisplayMedia } from "@/lib/config/templateDisplayMedia";
import { ReferenceVersionGenerator } from "@/components/generator/ReferenceVersionGenerator";
import { GeneratorTool } from "@/components/generator/GeneratorTool";
import { TemplatePreviewVideo } from "@/components/templates/TemplatePreviewVideo";
import { getTemplate as getGenerationTemplate } from "@/lib/config/templates";
import { generationPublicEnabled } from "@/lib/config/features";
import { videoConfigurationReady } from "@/lib/config/video";
import { oneTimeCheckoutReady, oneTimeProduct } from "@/lib/config/oneTime";
import type { ResolutionId } from "@/lib/config/credits";
import { getTemplateResolutionPricing, getTemplateResolutionPricingByDuration, getCreditPackReference } from "@/lib/config/credits";
import { generationTemplates } from "@/lib/config/generationTemplates";
import { templateProviderReady } from "@/lib/providers/providerSelection";
import { getTemplateEditorialContent } from "@/lib/config/templateEditorialContent";
import { TemplateEditorialContent } from "@/components/templates/TemplateEditorialContent";
import { TemplateAnalytics } from "@/components/templates/TemplateAnalytics";
import { BANDIT_PHOTO_ROLES, BANDIT_TEMPLATE_ID } from "@/lib/config/banditPhotoRoles";

const PHOTO_LABELS: Record<string, { first: string; second: string }> = {
  "heaven-hug-ai": { first: "First reunion subject (required)", second: "Second reunion subject (required)" },
  "365-elevator-ai": { first: "Person already waiting (required)", second: "Person walking in (required)" },
  "ice-ice-baby-dance-ai": { first: "Left dancer (optional)", second: "Right dancer" },
  [BANDIT_TEMPLATE_ID]: { first: `${BANDIT_PHOTO_ROLES[0].label} (required)`, second: `${BANDIT_PHOTO_ROLES[1].label} (required)` },
  "waiting-on-my-fries-ai": { first: "Counter dancer (required)", second: "Coworker at the fryer" },
  "pet-taxi-ai": { first: "Passenger", second: "Taxi" },
  "te-he-perdido-ai": { first: "Image 1 · Balcony", second: "Image 2 · Dance floor" },
  "pimpwalk-entrance-ai": { first: "Image 1 · Entering person", second: "Image 2 · Door holder" },
  "gangstas-paradise-ai": { first: "Lead performer", second: "Second performer" },
  "hey-boo-come-slide-with-me-ai": { first: "Left dancer", second: "Right dancer" },
  "christmas-pajama-dance-ai": { first: "Left dancer", second: "Right dancer" },
  "drake-hotline-bling-ai": { first: "Main position", second: "Supporting position" },
  "schooling-seniors-ai": { first: "Lead performer", second: "Opening partner" },
  "can-i-ride-dance-ai": { first: "Image 1 (left dancer)", second: "Image 2 (right dancer)" },
  "i-love-the-smiths-ai": { first: "Image 1 (listener, left)", second: "Image 2 (speaker, right)" },
  "shoulder-carry-ai": { first: "Image 1 (carrier)", second: "Image 2 (rider)" },
  "hop-hop-hop-ai": { first: "Image 1 (near the camera)", second: "Image 2 (farther back)" },
  "58th-floor-ai": { first: "Image 1 (left)", second: "Image 2 (right)" },
  "end-of-watch-ai": { first: "Image 1", second: "Image 2" },
  "coffee-making-ai": { first: "Character A", second: "Character B" },
  "jisoo-addicted-dance-ai": { first: "Dancer 1 (Jisoo) (optional)", second: "Dancer 2 (Rosé)" },
  "first-time-in-a-fancy-cafe-ai": { first: "On the table", second: "Walks in" },
};

const NANOAPI_MODEL_LABEL = "Genjutsu 1.0";

/** Upload-order constraints that the registry itself does not express as text. */
const PHOTO_ORDER_NOTES: Record<string, string> = {
  "pet-taxi-ai": "Use a clear photo of the rider for Passenger and a separate photo of the pet or character that gives the ride for Taxi.",
  "gta-5-goodbye-ai": "Upload one photo for the person on the far right in the opening group shot. The other three GTA 5 characters keep their roles.",
  "lil-yachty-walkout-ai": "Upload one photo for the foreground white-clad lead, not the black-clad person behind. The supplied reference is approximately 23.93 seconds; pricing uses the 24-second tier.",
  "te-he-perdido-ai": "Both photos are required: Image 1 is the person behind the balcony railing; Image 2 is the featured person on the dance floor. Roles stay fixed across all cuts. The approximately 14.93-second portrait reference uses the 15-second tier.",
  "never-let-her-pay-ai": "Upload one photo for the seated diner in the white jacket. The waiter and date are not upload targets. The 11.25-second 9:16 reference uses the 11-second pricing tier. Your subject stays in this role through the sponge reveal and kitchen scene.",
  "dancing-with-santa-ai": "Upload one photo for the red-and-white-shirt dancer on the viewer’s right. Santa remains unchanged on the left. The reference is approximately 15.28 seconds in a 576×1026 portrait frame, using the 15-second pricing tier.",
  "king-jin-ai": "Upload one clear photo of the foreground star. Preserve the night-street entrance, lollipop gesture, blue corridor and skyline sequence. The supplied reference is about 10.04 seconds in a 16:9 container; pricing uses the 10-second tier. The three shows are examples, not duration options.",
  "pretend-drive-ai": "Upload one clear photo for the only performer. The subject mimes driving while crouching and gliding down the road, without a visible vehicle. The supplied reference is exactly 15 seconds in a 16:9 file with portrait content and sidebars. Display examples are cropped for viewing; the generation reference is unchanged.",
  "pimpwalk-entrance-ai": "Both photos are required. Image 1 replaces the entrant in blue stripes; Image 2 replaces the door holder in pink. The approximately 13.6-second 9:16 reference uses the 14-second pricing tier. Both shows are display examples of the same generation format.",
  "shut-up-stormzy-ai": "Upload one clear photo of the foreground lead. The reference is approximately 26.08 seconds in a 9:16 container with horizontal content and letterboxing; generation uses the 26-second tier. Background performers are new fictional AI extras. The three shows are display examples, not selectable durations.",
  "careless-whisper-car-ai": "Upload three photos in role order: Image 1 is the driver, Image 2 is the front passenger, and Image 3 is the back-seat passenger. All three are required. The source is approximately 14.87 seconds in 9:16; pricing uses the 15-second tier.",
  "schooling-seniors-ai": "Image 1 is the lead who approaches the camera. Image 2 is the optional opening partner. Without Image 2, that role is a new fictional AI extra. The reference is approximately 9.47 seconds, preformatted to 16:9 with side padding; pricing uses the 10-second tier.",
  "manchester-united-locker-room-ai": "Upload all three photos: Image 1 is the seated person, Image 2 is the person already standing, and Image 3 is the person who enters through the door. Roles remain fixed throughout. The reference is approximately 9.1 seconds in 9:16; pricing uses the 10-second tier.",

  "can-i-ride-dance-ai": "Both photos are required. Image 1 follows the dancer on the viewer’s left in the opening frame; Image 2 follows the dancer on the right. Roles stay consistent throughout the routine. The reference is approximately 9.94 seconds in 9:16; pricing uses the 10-second tier. The three examples are previews, not separate generation options.",
  "i-love-the-smiths-ai": "Both photos are required. Image 1 follows the listener on the viewer’s left wearing headphones. Image 2 follows the speaker on the right. Roles stay consistent throughout the scene. The reference is approximately 18.76 seconds in 16:9; pricing uses the 19-second tier. All three examples are previews, not separate generation options.",
  "shoulder-carry-ai": "Both photos are required. Image 1 is the carrier standing underneath; Image 2 is the rider sitting on their shoulders. Roles stay consistent through the flip. Generation follows the 8.64-second vertical reference; pricing uses the 9-second tier. The three examples are previews, not separate generation options.",
  "burning-bridges-ai": "One photo follows the foreground lead’s choreography; the rest of the cast is AI-generated. With multiple photos, positions are not fixed. AI-created extras keep the ensemble close to the reference size. Original reference characters are excluded. The reference is approximately 28.83 seconds; pricing uses the 29-second tier.",
  "vossi-bop-ai": "Your photo defines the solo performer. Generation follows the 21-second, 16:9 reference. The three display examples have different lengths and framing; they are previews, not selectable output-duration options.",
  "fish-cutting-meme-ai": "Upload one clear photo of the single cook. The reference is 6.56 seconds in a 16:9 container with portrait content and side bars; pricing uses the 7-second tier. The additional videos are display examples, not separate generation references.",
  "tiny-desk-ai": "Lead is required. Keys, Sax, Back left and Back right are optional fixed band seats. Left and right are from the viewer’s perspective in the band shot. Empty seats use new fictional AI musicians, not the original performers.",
  "dame-hombro-ai": "Upload Image 1 for the lead; Image 2 and Image 3 are optional additional performers. Only uploaded subjects appear. Unuploaded reference performers are omitted, not filled with AI extras.",
  "wassup-in-a-minute-ai": "Choose an illustrated solo version or the new outdoor trio. The trio supports 1–3 optional role photos: Left, Center and Right. Upload at least one; unfilled roles and all original source people are absent. Illustrated versions use the 4-second tier; the approximately 15-second trio uses the 15-second tier.",
  "toc-toc-dance-ai": "Upload 1–4 photos in cast order. Each photo identifies one dancer. Only the uploaded subjects are requested in the output; unuploaded reference performers are omitted.",
  "money-flex-ai": "Upload one photo for the main performer. A waist-up or fuller view provides useful body and clothing context for the cash-bundle gestures.",
  "first-time-at-a-fancy-restaurant-ai": "Upload one photo for the guest trying to use the hanging tap. The mirror reflection is the same subject; a second photo is not needed.",
  "hop-hop-hop-ai": "Upload two separate photos. Image 1 follows the performer nearest the camera in the opening frame. Image 2 follows the performer farther back. Each photo stays assigned to the same performer when they exchange positions.",
  "58th-floor-ai": "Upload two photos. Image 1 follows the performer on the left in the opening frame; Image 2 follows the performer on the right, as seen by the viewer. Roles stay assigned through camera cuts. The 15-second reference has a vertical scene inside a 16:9 frame with side bars.",
  "chipmunks-dance-ai": "Upload Center, Left and Right photos in that order. Positions refer to the first frame as you see it, not the dancers' own left and right. Background is optional; without it, the reference setting is used.",
  "end-of-watch-ai": "Image 1 follows the bald character's actions. Image 2 is the other character. Match each photo to the role preview beside its upload label.",
  "coffee-making-ai": "Image 1 defines Character A on the left, and Image 2 defines Character B on the right.",
  "gemini-rain-couple-ai": "Image 1 and Image 2 identify the two central subjects.",
  "halloween-dance-ai": "Photos keep the order you upload them in, so select your files in the left-to-right cast order you want on screen.",
  "jisoo-addicted-dance-ai": "Dancer 1 (Jisoo) is the black-haired role. Dancer 2 (Rosé) is the blonde-haired role. Upload either one or both.",
  "first-time-in-a-fancy-cafe-ai": "Image 1 starts on the table. Image 2 is optional and is the guest who walks in and sits on the bench.",
};

function templateUploadGuidance(template: (typeof generationTemplates)[number]): string {
  if (template.id === "heaven-hug-ai") return "Add two photos, one subject per photo. Cast two people, a person and a pet, two pets, or characters. Both subjects approach each other on the staircase.";
  if (template.id === "kung-fu-turkey-ai") return "Add one clear photo of the person, pet or character at the table. The scene supplies the roast turkey, which springs up for a playful back-and-forth fight.";
  if (template.id === "365-elevator-ai") return "Upload two photos, one per person. The first casts the person already waiting on the right. The second casts the person who walks in and stands on the left. Both photos are required.";
  if (template.id === "ice-ice-baby-dance-ai") return "Upload a photo for the left dancer, the right dancer, or both. A new fictional dancer fills an empty position. Use a clear photo with one subject per slot.";
  if (template.id === "waiting-on-my-fries-ai") return "Upload one photo of the counter dancer in the white shirt. Add a second photo to cast the coworker in the dark shirt, or leave that slot empty for a fictional coworker. The reference runs about 22 seconds in 9:16.";
  if (template.id === "the-box-ai") return "Upload one photo for the same lead in the parking-lot dance and at the press podium. The reference runs about 19 seconds in widescreen.";
  if (template.id === "eight-legends-ai") return "Upload 1–3 photos in portrait order: opening, middle, then closing. Unfilled portraits use fictional people. The silent vertical reference runs about 13 seconds.";
  if (template.id === BANDIT_TEMPLATE_ID) return "Upload one photo for each role. The night and blue studio role replaces the dark-haired performer in plaid. The golden grass role replaces the blonde performer in stripes. Both photos are required.";
  if (template.id === "dropped-truck-gta-6-ai") return "Upload one photo of your vehicle to replace the black pickup. Use a well-lit front three-quarter view with the whole vehicle and its wheels visible.";
  if (template.id === "riding-lion-ai") return "Upload one clear photo for the person who walks beside the lion and climbs onto its back. A knees-up or full-body photo gives the ride more detail. The lion stays in its original role.";
  if (template.id === "oh-my-carne-asada-ai") return "Upload one clear, front-facing photo of your pet or yourself. The photo supplies the singer and setting. Choose 480P, 720P or 1080P for the roughly 13-second vertical clip.";
  if (template.id === "la-mujer-del-pelotero-ai") return "Upload one clear photo. Generate the 11-second 9:16 scene at 480P / 720P / 1080P. Review the quote before generation.";
  if (template.id === "bigxthaplug-give-it-all-ai") return "Upload one photo for the lead singer at the hanging microphone. A new fictional crowd is styled to fit your subject. Choose 10, 20 or 30 seconds in 16:9 at 480P / 720P / 1080P.";
  if (template.id === "dog-grooming-time-ai") return "Upload one clear photo. Generate the 10-second 9:16 scene at 480P / 720P / 1080P. Review the quote before generation.";
  if (template.id === "misanthropy-meme-ai") return "Upload one clear photo. Create a 2D anime-style side-eye reaction using the eight-second 9:16 tier at 480P / 720P / 1080P. The original drawing is preserved with padding.";
  if (template.id === "gangstas-paradise-ai") return "Upload one lead photo and an optional second performer. The photos inspire the scene and a matching fictional choir around 24 seconds. The result uses the 30-second 16:9 format at 480P / 720P / 1080P.";
  if (template.id === "husband-emporium-ai") return "Upload 1–6 photos in any of the six optional role positions. Empty roles become new fictional AI characters. The reference is approximately 22.4 seconds in 16:9, using the 22-second tier at 480P / 720P / 1080P.";
  if (template.id === "hey-boo-come-slide-with-me-ai") return "Upload two photos. Image 1 is the left dancer and Image 2 the right dancer in the opening frame. Both are required. Generate the 28-second 9:16 dance at 480P / 720P / 1080P.";
  if (template.id === "celebrity-red-carpet-ai") return "Upload one photo of a person or pet. This subject is the star exiting the car and the subject of the fan-held portraits. The result uses the 10-second 9:16 format at 480P / 720P / 1080P.";
  if (template.id === "dancing-dog-pool-party-ai") return "Upload one clear photo of the main pet. The watching puppies and guests are new fictional AI extras. The reference is approximately 13.4 seconds in 9:16; pricing uses the 13-second tier at 480P / 720P / 1080P.";
  if (template.id === "christmas-pajama-dance-ai") return "Upload two photos. Image 1 is the left dancer and Image 2 is the right dancer, viewed from the opening frame. Both are required. The reference is 15 seconds in 9:16; choose 480P / 720P / 1080P. The prompt adds matching festive pajamas.";
  if (template.id === "drake-hotline-bling-ai") return "Upload two photos: Main position for the opening performer, Supporting position for the alternate performer. Roles stay consistent through the reference cuts. The approximately 18.04-second reference uses an 18-second, 16:9 tier at 480P / 720P / 1080P.";
  if (template.id === "no-scrubs-ai") return "Upload three photos in group-shot role order: Center, Left, Right. Keep each performer assigned to the same role across close-ups and group shots. The approximately 21.9-second reference uses the 22-second tier at 480P / 720P / 1080P.";
  if (template.id === "aint-you-my-gangsta-b-ai") return "Upload exactly two photos. Image 1 is the asker and Image 2 is the answerer. Choose Yes or No; each uses its own approximately 10.2-second reference. Output uses the 10-second tier at 480P / 720P / 1080P in 9:16.";
  if (template.id === "jingle-bell-brazil-dance-ai") return "Upload 1–3 photos in the optional Left, Center and Right positions. At least one is required. Empty positions become new fictional AI dancers; no source people or duplicated uploaded subjects should appear. The approximately 15.07-second portrait reference uses the 15-second pricing tier.";
  if (template.id === "babydoll-dance-ai") return "Choose Duo for 1–2 photos or Group for 1–6 photos, then 10, 20 or 30 seconds at 480P / 720P / 1080P. Unfilled dancer positions become new fictional AI people; no original reference identities are retained.";
  if (template.id === "dito-ang-tingin-ai") return "Upload exactly two photos. Image 1 is the seated foreground lead; Image 2 is the partner who leans in behind them after the hand-cover reveal. The reference is approximately 14.19 seconds; generation uses the 14-second tier at 480P / 720P / 1080P in 9:16.";
  const min = template.minPhotos ?? 1;
  const max = template.maxPhotos ?? 1;
  const photoCount = template.id === "chipmunks-dance-ai" ? "Upload three dancer photos and, optionally, one background image." : min === max
    ? (min === 1 ? "Upload one photo." : min === 2 ? "Upload exactly two photos." : `Upload exactly ${min} photos.`)
    : max > 2
      ? `Upload one to ${max} photos, and each photo becomes one member of the cast.`
      : `Upload ${min} or ${max} photos.`;
  const orderNote = PHOTO_ORDER_NOTES[template.id];
  const outputSpec = template.id === "dame-hombro-ai" ? "The reference is approximately 15.04 seconds in its original 560×752 portrait frame. Choose 480P / 720P / 1080P; pricing uses the 15-second tier. Motion-control output follows the reference framing."
    : template.id === "my-ride-is-here-ai"
    ? "Choose Crash for 6 seconds or Car / Traffic Stop for 12 seconds. Choose the output aspect ratio below at 480P / 720P / 1080P. Generation uses your photo and the selected prompt, without a reference video."
    : template.id === "wassup-in-a-minute-ai"
    ? "Choose one of four illustrated solo clips (4-second tier, 16:9) or the outdoor trio (about 15 seconds, 15-second tier, 9:16). The trio supports any 1–3 role photos; empty roles do not appear."
    : template.referenceVersions?.length
    ? `The references are short clips around 3.5 seconds in their original ${template.aspectRatios[0]} frame. Choose ${template.resolutions.join(" / ")}; pricing uses a 4-second minimum.`
    : `The result is a ${template.durationSeconds.join(" / ")}-second ${template.resolutions.join(" / ")} video. ${template.aspectRatios.length > 1 ? `Choose ${template.aspectRatios.join(" / ")} below; the default is ${template.aspectRatios[0]}.` : `Output frame: ${template.aspectRatios[0]}.`}`;
  return [photoCount, orderNote, outputSpec].filter(Boolean).join(" ");
}

export const instant = false;

export function generateStaticParams() {
  return [...canonicalTemplateRoutes.keys()].map(slug => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const template = getTemplateBySlug(slug);
  const canonical = canonicalTemplateRoutes.get(slug);
  if (!template || !canonical) return {};
  return {
    title: { absolute: template.seoTitle },
    description: template.seoDescription,
    openGraph: {
      title: template.seoTitle,
      description: template.seoDescription,
      url: canonical.pathname,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: template.seoTitle,
      description: template.seoDescription,
    },
    alternates: { canonical: canonical.pathname },
  };
}

export default async function TemplatePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const configuredTemplate = getTemplateBySlug(slug);
  if (!configuredTemplate || !canonicalTemplateRoutes.has(slug)) notFound();
  const template = resolveTemplateDisplayMedia(configuredTemplate);
  const generationTemplate = getGenerationTemplate(template.slug);
  const registeredTemplate = generationTemplates.find((item) => item.id === template.slug);
  if (!registeredTemplate) notFound();
  const supportedDurations = generationTemplate?.supportedDurationSeconds ?? registeredTemplate.durationSeconds;
  const supportedResolutions = generationTemplate?.supportedResolutions ?? registeredTemplate.resolutions;
  const resolutionPricing = getTemplateResolutionPricing(template.slug, supportedDurations[0]);
  const resolutionPricingByDuration = getTemplateResolutionPricingByDuration(template.slug);
  const initialResolution = (
    registeredTemplate.display.defaultResolution ??
      (resolutionPricing?.some((item) => item.id === "720P") ? "720P" : supportedResolutions[0])
  ) as ResolutionId;
  const minPhotos = generationTemplate?.minPhotos ?? registeredTemplate.minPhotos ?? 1;
  const maxPhotos = generationTemplate?.maxPhotos ?? registeredTemplate.maxPhotos ?? 1;
  const aspectRatio = registeredTemplate.aspectRatios[0];
  const modelLabel = generationTemplate?.providerOverride === "nanoapi" || registeredTemplate.provider === "nanoapi"
    ? (registeredTemplate.nanoApiModel === "seedance-2.5" ? "Seedance 2.5" : NANOAPI_MODEL_LABEL)
    : registeredTemplate.model.replace("wan3.0-video", "Wan 3.0 Video");
  const generationAvailable = Boolean(
    generationTemplate && generationPublicEnabled &&
    videoConfigurationReady(template.slug) &&
    templateProviderReady(generationTemplate.providerOverride)
  );
  const editorialContent = getTemplateEditorialContent(template.slug);
  const previewVideo = template.demoVideoUrl ?? template.previewVideoUrl;
  const demoDurationSeconds = getDemoDurationSeconds(previewVideo);
  const uploadGuidance = templateUploadGuidance(registeredTemplate);
  const oneTime = oneTimeProduct();
  const heroFrame = (registeredTemplate.referenceVersions?.length || ["dog-grooming-time-ai", "epic-dunk-ai", "burning-bridges-ai", "shoulder-carry-ai"].includes(registeredTemplate.id) || aspectRatio === "16:9" || aspectRatio === "4:3") ? "landscape" : "portrait";
  const examplePoster = template.posterUrl ? getPosterDimensions(template.posterUrl) : undefined;
  const exampleFrame = examplePoster ? (examplePoster.height > examplePoster.width ? "portrait" : "landscape") : heroFrame;

  const guideSteps = [
    { title: registeredTemplate.referenceVersions?.length ? "Choose your version and add your photos" : "Add your character photos", description: uploadGuidance },
    { title: "Review the output and price", description: `For ${template.title}, choose from the duration and resolution options shown in the generator. Review the exact credit cost or One-Time Pass price, then confirm the required photo permissions.${previewVideo ? " Examples show the format; your result uses your uploaded subjects." : ""}` },
    { title: "Generate, review and download", description: "Choose Credits to generate with your account balance, or purchase a One-Time Pass. Account videos appear in My history here; One-Time Pass videos are available through One-Time Pass orders. Review the finished video before downloading the MP4. Failed credit generations are refunded automatically." },
  ];

  const examplePreview = previewVideo ? (
    <section className="generator-preview" aria-labelledby="template-example-title">
      <h3 id="template-example-title">Example video</h3>
      <div className="template-detail__video-wrap" data-frame={exampleFrame} data-template-video="hero" data-duration={demoDurationSeconds}>
        <TemplatePreviewVideo src={previewVideo} poster={template.posterUrl ?? ""} />
      </div>
    </section>
  ) : undefined;

  const generatorProps = {
    lang: "en" as const,
    generationEnabled: generationAvailable,
    oneTimePurchaseAvailable: Boolean(generationTemplate && oneTimeCheckoutReady(template.slug)),
    templateId: template.slug,
    duration: supportedDurations[0],
    resolution: initialResolution,
    aspectRatio,
    supportedDurations,
    supportedAspectRatios: OUTPUT_ASPECT_RATIOS,
    nativeAspectRatios: registeredTemplate.aspectRatios,
    supportedResolutions: supportedResolutions as readonly ResolutionId[],
    minPhotos, maxPhotos, modelLabel,
    photoLabels: template.slug === "babydoll-dance-ai" ? { first: "Image 1 · Suit-and-cap dancer", second: "Image 2 · Partner" } : template.slug === "dito-ang-tingin-ai" ? { first: "Image 1 · Foreground lead", second: "Image 2 · Partner behind" } : template.slug === "aint-you-my-gangsta-b-ai" ? { first: "Image 1 · Asker", second: "Image 2 · Answerer" } : PHOTO_LABELS[template.slug],
    photoRolePreviews: template.slug === "end-of-watch-ai" ? {
      first: { src: "/posters/end-of-watch-role-1.webp", description: "Bald character" },
      second: { src: "/posters/end-of-watch-role-2.webp", description: "Other character" },
    } : undefined,
    resolutionPricing: resolutionPricing ?? undefined,
    resolutionPricingByDuration: resolutionPricingByDuration ?? undefined,
    oneTimeDuration: standardOneTimeSpec(template.slug).duration,
    oneTimePrice: oneTime ? { amountCents: oneTime.amountCents, currency: oneTime.currency } : undefined,
    creditPackReference: getCreditPackReference(),
    uploadGuide: (
      <section className="generator-guide" aria-labelledby="template-guide-title">
        <h3 id="template-guide-title">How it works</h3>
        <ol>
          {guideSteps.map(({ title, description }) => (
            <li key={title}>
              <h4>{title}</h4>
              <p>{description}</p>
            </li>
          ))}
        </ol>
      </section>
    ),
  };
  return (
    <>
    <TemplateStructuredData template={template} editorialContent={editorialContent} siteUrl={site.url} demoDurationSeconds={demoDurationSeconds} />
    {["jisoo-addicted-dance-ai", "first-time-in-a-fancy-cafe-ai"].includes(template.slug) && <TemplateAnalytics templateId={template.slug} />}
    <GalleryHeader />
    <main className="template-detail template-detail--cinematic">
      <div className="template-creation">
      <nav className="template-detail__nav" aria-label="Template page navigation">
        <Link className="back-link" href="/templates">
          <ArrowLeft size={15} /> All AI video templates
        </Link>
        <TemplateSwitcher currentSlug={template.slug} templates={templateCatalog.map(({ slug, title, collection, posterUrl }) => ({ slug, title, collection, posterUrl }))} />
      </nav>
      <TemplateHero key={template.slug} src={previewVideo} poster={template.posterUrl} title={template.title} description={template.description} frame={heroFrame}>
        <span>{minPhotos === maxPhotos ? `${minPhotos} ${minPhotos === 1 ? "photo" : "photos"}` : `${minPhotos}–${maxPhotos} photos`}</span>
            <span>{modelLabel}</span>
            <span>{registeredTemplate.id === "aint-you-my-gangsta-b-ai" ? "Yes / No · 10s output" : registeredTemplate.id === "my-ride-is-here-ai" ? "6s Crash / 12s Car output" : registeredTemplate.id === "babydoll-dance-ai" ? "10 / 20 / 30s · Duo / Group" : registeredTemplate.referenceVersions?.length ? "4s solo / 15s trio" : `${registeredTemplate.durationSeconds.join(" / ")}s output`}</span>
            <span>{resolutionPricing
              ? `${resolutionPricing[0].id}–${resolutionPricing[resolutionPricing.length - 1].id} · From ${Math.min(...resolutionPricing.map((item) => item.credits))} Credits`
              : "Server-priced output tier"}</span>
      </TemplateHero>
      <section className={previewVideo ? "template-generator" : "template-generator template-generator--without-preview"} aria-labelledby="template-generator-title">
        {registeredTemplate.generationPaused ? <div className="template-generator__intro">
          <h2 id="template-generator-title">Generation temporarily paused</h2>
          <p className="template-generator__guidance">You can still watch the example video below.</p>
          {examplePreview}
        </div> : <>
        <div className={`template-generator__intro${template.slug === "jisoo-addicted-dance-ai" ? " template-generator__intro--with-demo" : ""}`}>
          <h2 id="template-generator-title">Create with this template</h2>
          <p className="template-generator__guidance">{uploadGuidance}</p>

        </div>
        {registeredTemplate.referenceVersions?.length ? <ReferenceVersionGenerator {...generatorProps} versions={registeredTemplate.referenceVersions.map(version => ({ id: version.id, label: version.label, src: showDisplayUrl(version.showFile), poster: version.posterUrl, duration: version.duration, supportedDurations: version.supportedDurations, measuredSeconds: version.measuredSeconds, minPhotos: version.minPhotos, maxPhotos: version.maxPhotos, aspectRatio: version.aspectRatio, examples: version.examples }))}/> : <GeneratorTool key={template.slug} {...generatorProps} examplePreview={examplePreview}/>}
        </>}
      </section>
        <TemplateWorkspace key={template.slug} templateSlug={template.slug}
          titles={Object.fromEntries(generationTemplates.flatMap(item => [[item.id, item.display.title], ...(item.referenceVersions ?? []).map(version => [version.id, `${item.display.title} · ${version.label}`])]))} />
      </div>
      {editorialContent ? <TemplateEditorialContent content={editorialContent} currentSlug={template.slug} /> : null}
      <RelatedTemplates slug={template.slug} />
    </main>
    <Footer lang="en" />
    </>
  );
}
