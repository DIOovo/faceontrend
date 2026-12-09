import { NanoBananaVideoLink } from "@/components/content/NanoBananaVideoLink";
import Link from "next/link";
import { templateCatalog } from "@/lib/config/templateCatalog";
import { TEMPLATE_TOPIC_GROUPS } from "@/lib/config/relatedTemplates";
import { getTemplateResolutionPricing } from "@/lib/config/pricing";

const topics = [
  { title: "Dance", description: "Choose a solo performance, a coordinated duet, or a group dance. Check the photo positions on the detail page: the number of subjects and the way each upload maps to a dancer differ by format." },
  { title: "Comedy", description: "Build a playful performance around an uploaded subject. Watch the example before you begin, then choose an image with enough detail to carry the subject through the movement and expressions." },
  { title: "Film characters and cinematic performances", description: "Explore a dramatic entrance, a locker-room scene, or a two-person studio performance. These formats use distinct roles and camera framing, so their detail pages are the best place to check who appears where." },
  { title: "Viral trends and visual memes", description: "Try an awkward cafe moment, a coffee routine, a rooftop float, or a mountain-top celebration. Each format starts with a recognizable visual idea and provides its own settings and photo requirements." },
];

export function HomeGeneratorContent({ oneTimePrice }: { oneTimePrice?: string }) {
  const examplePricing = getTemplateResolutionPricing("halloween-dance-ai", 12)!;
  const bySlug = new Map(templateCatalog.map(template => [template.slug, template]));
  return <article className="home-generator-content" aria-label="About the FaceOnTrend AI video generator">
    <section className="home-guide-section" aria-labelledby="home-maker-title">
      <h2 id="home-maker-title">An AI video generator built around the format you want to make</h2>
      <div className="home-guide-copy">
        <p>FaceOnTrend is an AI video generator that turns your photos into short performances, cinematic scenes, and visual jokes. Start with an example you recognize, then bring your own subject into that format. A photo supplies the appearance; the selected scene supplies the action, camera direction, and timing. You can make a solo clip, assign two subjects to separate roles, or build a group performance where the format supports it. Everything starts in your browser. You do not need to record the dance, film the location, or write a detailed production prompt. Watch the example, check the settings, and choose the version that fits your idea before starting a generation.</p>
        <p>This AI video maker is organized around specific outcomes. The gallery shows what a format is trying to achieve, while its detail page explains the photo positions, output length, and available resolutions. Generated results can vary in appearance and motion, so the example is a guide to the scene rather than a promise of an identical result. Choose a format because its action and composition fit your subject, then review the finished video before sharing it.</p>
      </div>
    </section>

    <section className="home-guide-section" aria-labelledby="home-how-title">
      <h2 id="home-how-title">How to make an AI video from your photos</h2>
      <div className="home-guide-copy">
        <p>The creative steps are simple: prepare your photos, choose a format, and confirm the output settings. On the website, open a format first to find its upload form. The available photo slots are specific to that scene, and the form shows what is required before you can continue.</p>
        <ol className="home-guide-steps">
          <li><h3>Prepare one to five photos</h3><p>Use a clear image for each subject you want to include, within the selected format’s limits. Most scenes need one photo; some require two or three, and Halloween Dance supports up to five. Keep faces or other identifying features visible, use good lighting, and include useful body or clothing context. Group selfies can make role assignment unclear, so separate images are often easier to work with. Upload only material you own or have permission to use, then complete the authorization checks.</p></li>
          <li><h3>Choose a format and match the roles</h3><p>Play the example to see the scene’s movement, setting, and camera view. Read the labels beside the upload positions rather than assuming every format uses the same order. A dance duet may assign a different person to each slot; a comedy scene may distinguish the subject who is already seated from the guest who enters later. Chipmunks Dance has Center, Left, and Right positions, plus an optional background. Choose the scene that fits your photos before purchasing.</p></li>
          <li><h3>Select resolution and duration, then generate</h3><p>Choose the available resolution and, where offered, the output length. Most formats produce vertical 9:16 video for phone screens. End of Watch and 58th Floor follow horizontal 16:9 references instead. Some scenes have a fixed duration, while Jisoo Addicted Dance and Chipmunks Dance offer multiple lengths. Review the selected credit cost or One-Time Pass option, then generate. Processing time is separate from video duration and depends on the provider and queue. When the result is ready, preview it and download your video.</p></li>
        </ol>
      </div>
    </section>

    <NanoBananaVideoLink />

    <section className="home-formats-section" aria-labelledby="home-formats-title">
      <div className="home-formats-heading"><h2 id="home-formats-title">Explore all {templateCatalog.length} trending formats</h2><Link href="/templates">View all {templateCatalog.length} formats →</Link></div>
      <p className="home-guide-lead">Use these topic groups to find a starting point. Each linked name opens a detail page with an example, upload instructions, and the current generation options. The gallery above stays available for visual browsing; this list includes every public format, including entries that no longer appear in the seven-day Latest section.</p>
      <div className="home-format-groups">{topics.map((topic, index) => <section key={topic.title} aria-labelledby={`home-topic-${index}`}>
        <h3 id={`home-topic-${index}`}>{topic.title}</h3><p>{topic.description}</p>
        <ul>{TEMPLATE_TOPIC_GROUPS[index].map(slug => {
          const template = bySlug.get(slug);
          return template ? <li key={slug}><Link href={`/templates/${slug}`}>{template.title}</Link><p>{template.description}</p></li> : null;
        })}</ul>
      </section>)}</div>
    </section>

    <section className="home-guide-section" aria-labelledby="home-specs-title">
      <h2 id="home-specs-title">Output specifications and what a video costs</h2>
      <div className="home-guide-copy">
        <p>The available resolutions are 480P, 720P, and 1080P. Duration belongs to the selected format: the current collection includes outputs from 4 to 23 seconds. A higher resolution or a longer version can require more Credits, so compare the actual quote on the generation form. The size or length of a gallery example does not determine your bill. The output settings you select do.</p>
        <p>For a concrete example, the 12-second Halloween Dance costs the following amounts. These figures come from the same pricing configuration used by the generator. They are a useful reference for that scene, rather than a flat price for every video on FaceOnTrend.</p>
        <div className="home-price-table"><table><caption>12-second Halloween Dance · vertical 9:16 output</caption><thead><tr><th scope="col">Resolution</th><th scope="col">Credits per video</th></tr></thead><tbody>{examplePricing.map(tier => <tr key={tier.id}><th scope="row">{tier.id}</th><td>{tier.credits} Credits</td></tr>)}</tbody></table></div>
        <h3>Credits: one balance across the collection</h3>
        <p>Sign in to use your Credits balance and access videos through your account history. Choose the resolution and supported duration you want, then review the quoted amount before generating. One wallet works across the public formats, so you can try different scenes without managing a separate balance for each one. Read the <Link href="/pricing">credit pack prices</Link> when deciding how much to buy. Credits are a generation balance; the dollar value of a credit depends on the pack you purchase.</p>
        <h3>One-Time Pass: a single video at 720P at the template’s shortest available duration without an account</h3>
        <p>{oneTimePrice ? `The One-Time Pass is ${oneTimePrice} for one video at 720P at the template’s shortest available duration through the available guest purchase flow.` : "The One-Time Pass offers one video at 720P at the template’s shortest available duration through the available guest purchase flow; its current price is shown on the template page."} Pay first, then upload your photos and confirm authorization in that flow. A pass uses its own entitlement and does not also deduct wallet Credits for the same generation. Guest orders are associated with the browser session, so save your finished video before clearing site data. Failed generations can be retried; payment refunds follow the <Link href="/refund">Refund Policy</Link>.</p>
      </div>
    </section>

    <section className="home-guide-section" aria-labelledby="home-creators-title">
      <h2 id="home-creators-title">For creators who want to join a trend with their own subject</h2>
      <div className="home-guide-copy">
        <p>TikTok, Instagram Reels, and YouTube Shorts creators can use the vertical formats as a starting point for short posts. Choose a dance for movement, a comedy scene for a visual punchline, or a cinematic format for a dramatic reveal. If you want to recreate a recognizable meme with yourself, a friend, or a permitted character, the example helps you judge whether the format suits that idea before you generate.</p>
        <p>Think about the post you want to make as well as the effect. A simple opening, a recognizable subject, and a clear reaction can matter more than choosing the highest resolution. Review the finished clip’s features, movement, and framing, then add your own caption or edit in your usual posting workflow. FaceOnTrend generates the video; it does not publish to social accounts for you or guarantee views. Follow each platform’s rules for realistic AI content and make sure you have permission to share every subject and any music or other protected material involved.</p>
      </div>
    </section>

    <section className="home-guide-section home-generator-faq" aria-labelledby="home-faq-title">
      <h2 id="home-faq-title">AI video maker FAQ</h2>
      <div className="home-guide-copy">
        <section><h3>Do I need an account to generate a video?</h3><p>You need to sign in when using wallet Credits. The available One-Time Pass flow lets you purchase a single video at 720P at the template’s shortest available duration without creating an account, then upload photos and generate from that guest order. Keep the browser session and download the finished file somewhere safe. Clearing browser data can make guest orders difficult to recover, whereas signed-in generations are accessible through account history.</p></section>
        <section><h3>What photos should I upload?</h3><p>Choose a sharp, well-lit image with one clear subject and visible identifying features. Some body and clothing context can help with movement, especially for full-body dance scenes. Use the upload labels to assign each person to the intended role. Accepted image types are JPG, PNG, and WEBP. File limits and the required number of photos are displayed in the upload form; the guest flow also has a combined upload limit. You do not need to photograph the subject in the final location.</p></section>
        <section><h3>Will my video have a watermark?</h3><p>Gallery examples may contain source labels or an AI-generated mark. Those examples do not establish a watermark-free guarantee for every generated output. FaceOnTrend does not offer a watermark-removal control. Preview and inspect the actual downloaded video before using it in a post or campaign, and do not assume that text visible in an example will be identical in your result.</p></section>
        <section><h3>Are Credits returned if generation fails?</h3><p>Charged Credits are returned to the wallet when a generation definitively fails. A task that is still queued, processing, or awaiting a confirmed outcome is not yet a confirmed failure. The One-Time Pass follows a separate workflow: failed generations may be retried, while a payment refund is governed by the Refund Policy. If a task needs support, keep its order or job details so the existing request can be checked.</p></section>
        <section><h3>Can I use the generated video commercially?</h3><p>Commercial use depends on the rights to the uploaded photos, depicted likenesses, music, characters, and other material in the video, as well as applicable service terms. Buying Credits or a pass does not grant rights to someone else’s protected work. Use material you own or have permission to use, review the result, and check the <Link href="/terms">Terms</Link> and <Link href="/acceptable-use-policy">Acceptable Use Policy</Link> before publishing. FaceOnTrend does not guarantee third-party commercial permissions.</p></section>
        <section><h3>How is FaceOnTrend different from other AI video tools?</h3><p>FaceOnTrend starts with a specific format and an example you can watch. Photo roles, scene instructions, and supported output settings are prepared for that format, so you can focus on choosing the subject and the result you want. You do not need to build a production prompt from scratch. The format’s fixed scene and available settings also define its limits. Explore the examples first, then choose the one whose action, composition, and timing match your idea.</p></section>
      </div>
    </section>
  </article>;
}
