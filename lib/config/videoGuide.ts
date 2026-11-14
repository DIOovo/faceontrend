import type { VisibleFaq } from "../seo/faqStructuredData.ts";

export const VIDEO_GUIDE_FAQS: readonly VisibleFaq[] = [
  {
    question: "Do I need an account, and where will I find my video?",
    answer: "Sign in to generate with wallet Credits and access videos through your account history. The available One-Time Pass checkout supports a single generation at 720P at the template’s shortest available duration without an account. After payment, follow that guest order's upload and authorization steps. Guest access depends on the browser session: download the completed video and keep a local copy before clearing site data. An order number alone is not a substitute for the browser's access credentials.",
  },
  {
    question: "What happens to Credits or my One-Time Pass if generation fails?",
    answer: "A confirmed failed Credits generation returns the charged Credits to the wallet. Queued, processing, or uncertain requests are not confirmed failures, so avoid submitting the same task again while its outcome is unresolved. A failed One-Time Pass generation can be retried through its entitlement workflow; a card-payment refund follows the Refund Policy. Keep the existing order or job details when asking support to investigate instead of repeatedly buying or starting another request.",
  },
  {
    question: "Does FaceOnTrend guarantee a video without a watermark?",
    answer: "No universal watermark-free guarantee is offered for every format and provider output. Examples can contain source branding or an AI-generated label, and FaceOnTrend does not provide a watermark-removal setting. Inspect the downloaded result, including its corners and the closing frames, before using it in a public post or a campaign. The labeling visible in a demonstration is not proof that every newly generated file will carry exactly the same markings.",
  },
  {
    question: "Can I use the video for a business or paid campaign?",
    answer: "Check the rights to every photo, depicted likeness, character, recording, and other protected material involved, along with the applicable service terms. Paying for generation does not supply third-party licenses or guarantee that a recognizable trend is cleared for advertising. Review the Terms and Acceptable Use Policy and use authorized material. If you cannot establish the permissions needed for a commercial use, choose different inputs or resolve those permissions before publishing.",
  },
  {
    question: "How long should I wait for a result?",
    answer: "The duration selector describes the finished video's length, not the time needed to generate it. Processing depends on the provider, queue, input checks, and task status, so there is no fixed completion-time promise. Watch the existing task or order rather than creating duplicate requests because it has not finished immediately. If it remains unresolved or asks for support, retain its job or order details so the same request can be checked.",
  },
  {
    question: "Which languages does the site and generated video support?",
    answer: "The public website currently offers English. This does not mean every output has English speech: sound and any spoken instructions are part of the selected format's configuration. The generator does not provide a general language, subtitle, or voice-over selector, and uploading a photo does not translate a scene. Check the example and detail-page description for the format you plan to use, then add or edit captions in your normal publishing workflow if needed.",
  },
  {
    question: "How does this workflow differ from a general AI video tool or editor?",
    answer: "The format prepares a particular scene, subject roles, and supported settings before you upload. You choose a recognizable outcome and supply the photos that identify its subjects, without assembling the production prompt yourself. A conventional editor works with footage you already have and is useful for cutting, captions, sound adjustments, and combining clips after generation. A format's prepared scene also limits what you can change; inspect its example and controls before purchasing.",
  },
  {
    question: "Why can a photo upload or generation request be rejected?",
    answer: "First check the image type, file size, total guest-upload size, required photo count, and role labels. A supported file can still be rejected by required safety checks or because the inputs or scene conflict with the Acceptable Use Policy. Generation also depends on available processing and safety services. A failed service or an uncertain task outcome is different from an unsuitable photo. Read the displayed error and correct the stated issue rather than trying to bypass checks.",
  },
];
