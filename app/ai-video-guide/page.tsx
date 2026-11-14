import type { Metadata } from "next";
import Link from "next/link";
import { PageShell } from "@/components/layout/PageShell";
import { seoMetadata } from "@/lib/seo";
import { templateCatalog } from "@/lib/config/templateCatalog";
import { canonicalTemplateRoutes } from "@/lib/config/templateRoutes";
import { generationTemplates } from "@/lib/config/generationTemplates";
import { TEMPLATE_TOPIC_GROUPS } from "@/lib/config/relatedTemplates";
import { getTemplateResolutionPricing } from "@/lib/config/pricing";
import { oneTimeProduct } from "@/lib/config/oneTime";
import { VIDEO_GUIDE_FAQS } from "@/lib/config/videoGuide";
import { buildFaqPage } from "@/lib/seo/faqStructuredData";
import { serializeJsonLd } from "@/lib/seo/templateStructuredData";

export const metadata: Metadata = seoMetadata("/ai-video-guide");
const topics = ["Dance", "Comedy and playful performances", "Film characters and studio scenes", "Viral trends and visual memes"];

export default function GuidePage() {
  const pricing = getTemplateResolutionPricing("halloween-dance-ai", 12)!;
  const pass = oneTimeProduct();
  const passPrice = pass ? new Intl.NumberFormat("en-US", { style: "currency", currency: pass.currency }).format(pass.amountCents / 100) : undefined;
  const bySlug = new Map(templateCatalog.map(template => [template.slug, template]));
  const configs = new Map(generationTemplates.map(template => [template.id, template]));
  return <PageShell lang="en">
    <script type="application/ld+json" data-guide-faq-schema dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildFaqPage(VIDEO_GUIDE_FAQS)) }} />
    <article className="video-guide" aria-labelledby="video-guide-title">
      <header className="video-guide__header">
        <p className="video-guide__eyebrow">FaceOnTrend · Practical help</p>
        <h1 id="video-guide-title">AI Video Generator Guide</h1>
        <p>Prepare the right photos, assign subjects correctly, compare output settings, and understand what to do when a request does not finish as expected.</p>
      </header>

      <section aria-labelledby="guide-basics">
        <h2 id="guide-basics">What an AI video generator creates, and what an editor changes</h2>
        <p>An AI video generator creates new moving images from inputs and instructions. In FaceOnTrend, your photos identify the subjects, while the chosen format supplies a prepared scene and its supported generation settings. Most formats also follow a motion reference; the 2027 mountain format uses a configured prompt and the uploaded photo. An example shows the intended action, but generation can vary in features, body details, clothing, text, and movement.</p>
        <p>A conventional video editor starts from footage that already exists. It lets you trim a take, rearrange shots, mix sound, or add titles. Generation and editing can be consecutive steps: make the scene here, download the result, then refine the post in your usual editor. Uploading a photo does not give you a timeline, a camera-control panel, or unlimited changes to the prepared scene. Read the format’s available controls before committing to it.</p>
      </section>

      <section aria-labelledby="guide-workflow">
        <h2 id="guide-workflow">A three-step workflow from photos to a completed video</h2>
        <ol className="video-guide__steps">
          <li><h3>Prepare and upload one to five photos</h3><p>Decide which subjects should appear and prepare one clear image for each role. The service supports formats with different photo counts, rather than five uploads on every page. Halloween Dance accepts up to five subject photos; End of Watch requires two; Chipmunks Dance needs three subjects and optionally a background. On the website, open the chosen detail page to reach its upload form, then follow that form’s required slots. In the guest purchase flow, payment comes before the order’s photo-upload step.</p></li>
          <li><h3>Select the format and assign each subject to a role</h3><p>Use the example’s opening frame and the upload labels to determine the order. Jisoo Addicted Dance distinguishes its two dancer roles; uploading to just one optional slot targets that role. Chipmunks positions mean Center, Left, and Right as the viewer sees the first frame, even if the dancers move later. End of Watch assigns Image 1 to the bald character’s actions and Image 2 to the other character. A correct photo in the wrong slot can produce an unwanted result even when the upload is technically valid.</p></li>
          <li><h3>Choose supported settings, review the quote, and generate</h3><p>Select 480P, 720P, or 1080P and an offered duration. A format with only one duration has a fixed length; a multi-length format has a selector. Check the aspect-ratio note, complete the authorization statements, and review the price before submission. After starting, monitor the existing task or guest order. Repeatedly clicking or buying another pass is not a useful way to investigate a pending request. Preview the completed file before downloading and keep a local copy of a guest result.</p></li>
        </ol>
      </section>

      <section className="video-guide__formats" aria-labelledby="guide-formats">
        <h2 id="guide-formats">Choose among all {templateCatalog.length} formats by subject and scene</h2>
        <p>These groups are a browsing aid. The specifications beside each linked name come from the current format configuration. Photo counts alone do not describe role ordering, and a gallery example’s length is not a substitute for the generation selector. Open the detail page before uploading so you can check the scene, positions, and current quote together.</p>
        <div className="video-guide__topic-grid">{topics.map((title, index) => <section key={title} aria-labelledby={`guide-topic-${index}`}>
          <h3 id={`guide-topic-${index}`}>{title}</h3>
          <ul>{TEMPLATE_TOPIC_GROUPS[index].map(slug => {
            const template = bySlug.get(slug);
            const config = configs.get(slug);
            const route = canonicalTemplateRoutes.get(slug);
            if (!template || !config || !route) return null;
            const count = (config.minPhotos ?? 1) === (config.maxPhotos ?? 1) ? `${config.maxPhotos ?? 1} photo${(config.maxPhotos ?? 1) > 1 ? "s" : ""}` : `${config.minPhotos ?? 1}–${config.maxPhotos ?? 1} photos`;
            return <li key={slug}><Link href={route.pathname}>{template.title}</Link><span>{slug === "chipmunks-dance-ai" ? "3 subject photos + optional background" : count} · {config.durationSeconds.join(" or ")} seconds · {config.aspectRatios[0]}</span></li>;
          })}</ul>
        </section>)}</div>
      </section>

      <section aria-labelledby="guide-settings">
        <h2 id="guide-settings">Output specifications, Credits, and the One-Time Pass compared</h2>
        <p>A 12-second, vertical 9:16 Halloween Dance is a useful settings example. Its credit tiers are shown below. They apply to that exact duration and format, not to every scene. Across the current collection, available output lengths range from 4 to 23 seconds. Most formats are portrait; End of Watch and 58th Floor use horizontal 16:9 references. Keep the supported framing rather than assuming a portrait export is available for every scene.</p>
        <div className="video-guide__table"><table><caption>12-second Halloween Dance, 9:16</caption><thead><tr><th scope="col">Output resolution</th><th scope="col">Credits</th><th scope="col">What changes</th></tr></thead><tbody>{pricing.map(tier => <tr key={tier.id}><th scope="row">{tier.id}</th><td>{tier.credits}</td><td>Output resolution; the scene and selected 12-second duration stay the same.</td></tr>)}</tbody></table></div>
        <p>Resolution describes the output tier. It cannot restore detail that was absent from an unclear input photo, and it does not guarantee flawless hands, faces, lettering, or movement. A longer variant also changes its quote. For example, the Jisoo and Chipmunks duration choices have separate prices. Review the final combination in the generator instead of estimating a charge from the number of uploaded images or the demonstration video’s runtime.</p>
        <div className="video-guide__table"><table><caption>Choosing a payment workflow</caption><thead><tr><th scope="col">Question</th><th scope="col">Credits</th><th scope="col">One-Time Pass</th></tr></thead><tbody>
          <tr><th scope="row">Account</th><td>Sign in to use a shared wallet and account history.</td><td>Available guest checkout without an account.</td></tr>
          <tr><th scope="row">Output</th><td>Choose the format’s supported resolution and duration.</td><td>One generation at 720P at the template’s shortest available duration through the pass workflow.</td></tr>
          <tr><th scope="row">Price</th><td>Displayed Credits quote; dollar value depends on the credit pack.</td><td>{passPrice ? `${passPrice} per pass.` : "The current pass price is shown on the format page."}</td></tr>
          <tr><th scope="row">Confirmed failure</th><td>Charged Credits return to the wallet.</td><td>Retry through the available entitlement; payment refunds follow policy.</td></tr>
          <tr><th scope="row">Best fit</th><td>Trying multiple scenes or using account history.</td><td>Making a single video at 720P at the template’s shortest available duration without opening an account.</td></tr>
        </tbody></table></div>
        <p>A pass does not also spend Credits on the same generation. Credits belong to a shared balance that works across formats; the pass has its own order and entitlement. For guest orders, retain access to the browser session and save the completed video before clearing its site data. Compare the <Link href="/pricing">current credit packs</Link> with the pass shown on the detail page, and read the <Link href="/refund">Refund Policy</Link> if you need to distinguish a generation retry from a card-payment refund.</p>
      </section>

      <section aria-labelledby="guide-troubleshooting">
        <h2 id="guide-troubleshooting">Photo requirements and common reasons a request fails</h2>
        <h3>Check file limits before changing the creative settings</h3>
        <p>Use JPG, PNG, or WEBP. The account generation path allows up to 5 MiB per image, described as 5 MB in the form. Guest uploads have a stricter combined limit of 4 MiB across all selected images. A valid image extension does not make an oversized file acceptable. Export a smaller image or reduce compression size while keeping important features clear, then check the selected photo count and required authorization statements.</p>
        <h3>Give the model enough information about the whole subject</h3>
        <p>A tight face-only crop can identify facial features while leaving the model little evidence about clothing, body shape, proportions, or distinctive markings. That matters when a seated subject stands up or a dancer moves through a full-body shot. Prefer a clear front-facing or slightly turned view with useful upper-body or full-body context when available. Use even light, sharp focus, and unobstructed features. Avoid a group photo when a slot expects one subject, or a heavily filtered image that hides the appearance you want carried into the result.</p>
        <h3>Separate role mistakes from generation variation</h3>
        <p>If the wrong person performs an action, recheck the slot labels and opening-frame positions before trying a higher resolution. If appearance or anatomy drifts, choose a clearer image with more relevant body detail. Movement and fine details can still vary even with a good upload. Watch the whole result, including transitions and closing frames. Do not assume that repeating an identical request will produce an identical take or fix a role assignment that was wrong from the start.</p>
        <h3>Understand safety rejections and unresolved service states</h3>
        <p>Uploads and scene instructions pass required content checks. The policy prohibits unauthorized likeness use, non-consensual intimate material, sexual exploitation or endangerment of minors, graphic violence, hateful abuse, and harmful deceptive impersonation, among other restrictions. A technically valid photo may therefore be rejected. Review the <Link href="/acceptable-use-policy">Acceptable Use Policy</Link> and correct the actual issue; do not try to bypass safeguards. Checks reduce risk but do not verify all permissions or guarantee that every prohibited item is automatically detected.</p>
        <p>A processing or safety-service outage is different from a bad photo, and a task with an uncertain provider outcome is different from a confirmed failure. Follow the status or error shown for the existing request. If you ask support for help, keep its job or order details and describe the failed step without sending passwords, API keys, or payment-card information. This makes it possible to investigate the original attempt without creating another generation or charge.</p>
      </section>

      <section className="video-guide__faq" aria-labelledby="guide-faq-title">
        <h2 id="guide-faq-title">AI video generation FAQ</h2>
        {VIDEO_GUIDE_FAQS.map(faq => <article key={faq.question}><h3>{faq.question}</h3><p>{faq.answer}</p></article>)}
      </section>
    </article>
  </PageShell>;
}
