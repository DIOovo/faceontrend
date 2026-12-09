import { siteProfile } from "../lib/config/siteProfile.ts";

export const content = {
  navHome: "Home",
  navPricing: "Pricing",
  navLanguage: "Language",
  navAccount: "Account",
  navVideos: "My Videos",
  navLogin: "Log in",
  tooltipCreditsAvailable: "Available Credits",
  footerDisclaimer:
    "This site is an independent AI video tool and is not affiliated with, endorsed by, or connected to any person, brand, or creator shown in a reference. Reference videos are used for motion and style guidance only. All uploaded photos must be of yourself or used with permission.",
  // Generator tool
  toolTemplateLabel: "Template",
  toolUploadLabel: "Upload your photo",
  toolUploadHint:
    "JPG, PNG or WEBP, up to 5 MB. Use a clear photo of your subject (person, pet, or character) with full appearance visible. Keep features unobstructed and use good lighting. A face-only close-up may not reliably preserve body appearance.",
  toolUploadButton: "Choose photo",
  toolUploadReplace: "Replace photo",
  toolConsentTitle: "Before you continue",
  toolConsentConfirmAll: "I have read and confirm the statements below.",
  toolConsentReview: "Please review and confirm all four statements to generate with your selected photos.",
  toolConsentAgreeAndGenerate: "Agree and generate",
  toolConsentBack: "Go back",
  toolConsentTerms: "Terms",
  toolConsentPrivacy: "Privacy Policy",
  toolConsentItems: [
    "The photo shows me, my pet, my vehicle, or a character I have rights to use, or I have permission from the relevant rights holder.",
    "I am at least 18 years old.",
    "Using this photo does not violate anyone's likeness or intellectual property rights.",
    "I agree to the content processing rules in the Terms and Privacy Policy.",
  ],
  toolProhibitedTitle: "Prohibited content",
  toolProhibitedNote:
    "Do not upload photos you are not authorized to use. See the full Acceptable Use Policy for details.",
  toolProhibitedAupLink: "View Acceptable Use Policy",
  toolDurationLabel: "Duration",
  toolResolutionLabel: "Resolution",
  toolAspectLabel: "Aspect ratio",
  toolAspectUnsupportedReason:
    "This template is vertical (9:16). 16:9 would require stretching the scene, so it is not offered.",
  toolCostLabel: "This video costs",
  toolPhotosRequired: "Photos required",
  toolOnePass: "1 pass",
  toolQuoteUnavailable: "Price unavailable",
  toolBuyCredits: "Buy credits",
  toolCredits: "credits",
  toolBalance: "Your balance",
  toolDevUnlimited: "Local Test · Unlimited Credits",
  toolGenerate: "Generate video",
  toolGenerating: "Generating…",
  toolComingSoon: "Temporarily unavailable",
  toolComingSoonNote: "Video generation is temporarily unavailable.",
  toolSpecUnavailable:
    "This duration and quality combination is temporarily unavailable. Please choose another option.",
  toolProgressQueued: "Task queued",
  toolProgressUploading: "Checking your photo",
  toolProgressProcessing: "Creating your video…",
  toolProgressFinishing: "Adding the soundtrack and preparing downloads",
  toolProgressDone: "Your video is ready",
  toolPreviewLabel: "Preview",
  toolDownloadAudio: "Download with audio",
  toolDownloadSilent: "Download silent version",
  toolResultNote:
    "Videos are kept in private storage so you can download them anytime. You can request deletion at any time.",
  toolErrorFailed: "Generation failed. Your credits were automatically refunded.",
  toolErrorNoFile: "Please upload a photo first.",
  toolErrorNoConsent: "Please confirm all the statements above.",
  toolErrorInsufficient: "Not enough credits. Top up on the Pricing page.",
  toolErrorAuth: "Your session has expired. Please log in again (top-right), then retry.",
  toolErrorNsfw:
    "This image cannot be used because it may contain inappropriate content. Please upload another image.",
  toolErrorModeration:
    "We couldn't verify your image right now. Please try again in a moment.",
  toolErrorPromptModeration:
    "Content safety verification is temporarily unavailable. Please try again in a moment.",
  toolErrorPrompt:
    "Generation is temporarily unavailable because the content-safety check did not approve this request. Please try again later.",
  toolErrorPromptReview:
    "The content-safety service marked this request for review, so no generation was started and no credits were charged. This site does not automatically re-review the request.",
  toolErrorGeneric: "Something went wrong. Please try again.",
  toolRetry: "Try again",
  toolStartOver: "Start over",
  toolBusy: "Please wait, a generation is already in progress.",
  // Account & login
  acctTitle: "Your account",
  acctSubtitle: "Log in to keep your credits and orders tied to your account.",
  acctGoogle: "Continue with Google",
  acctOrEmail: "or with email",
  acctEmailLabel: "Email address",
  acctOtpSend: "Send sign-in code",
  acctOtpSending: "Sending…",
  acctOtpSent: "Enter the six-digit code sent to",
  acctOtpResend: "Resend code",
  acctUseDifferentEmail: "Use a different email",
  acctSignedIn: "Signed in",
  acctLoginMethod: "Login method",
  acctMethodGoogle: "Google account",
  acctMethodEmail: "Email link",
  acctLastLogin: "Last login",
  acctCredits: "Credit balance",
  acctBuyMore: "Top up credits",
  acctMyVideos: "My Videos",
  acctOrders: "Order history",
  acctOrdersEmpty: "No orders yet.",
  acctColDate: "Date",
  acctColPlan: "Pack",
  acctColAmount: "Amount",
  acctColCredits: "Credits",
  acctColStatus: "Status",
  acctStatusPending: "Pending",
  acctStatusPaid: "Paid",
  acctStatusFailed: "Failed",
  acctLogout: "Log out",
  acctLoggingOut: "Logging out…",
  acctLogoutFailed: "Sign out failed. Please try again.",
  acctErrorAuthUnavailable: "Login is not available right now. Please try again later.",
  acctErrorParam: "We could not sign you in. Please try again.",
  acctErrorOtpSend: "Could not send the sign-in link. Please check the address and try again.",
  acctErrorRateLimit: "Too many attempts. Please wait a moment and try again.",
  acctErrorLinkInvalid: "This sign-in link is invalid or has expired. Please request a new one.",
  acctErrorInvalidEmail: "Please enter a valid email address.",
  acctErrorGeneric: "Something went wrong. Please try again.",
  acctRetry: "Try again",
  acctLoading: "Loading your account…",
  // Purchase & checkout
  buyComingSoon: "Temporarily unavailable",
  buyComingSoonNote: "Credit purchases are temporarily unavailable.",
  buyLoading: "Loading…",
  buyLoginRequired: "Please log in first, then try again.",
  buyLoginCta: "Log in",
  buyNotAllowed: "Purchases are limited right now. Please try again later.",
  buyNotAvailable: "Credit purchases are temporarily unavailable.",
  buyErrorGeneric: "Could not start checkout. Please try again.",
  checkoutReturnProcessing: "Confirming your payment…",
  checkoutReturnSuccess: "Payment received — your credits have been added.",
  checkoutReturnPending:
    "We haven't confirmed your payment yet. If you completed the payment, it will appear in your balance shortly.",
} as const;

export const pages = {
  home: { title: siteProfile.homeTitle, intro: siteProfile.productDescription, howTitle: 'How it works', howBody: 'Your image is moderated before any credits are reserved. Successful videos are stored privately and remain available in My Videos.' },
  keyword: { title: 'Create an AI video from your photo', intro: 'Your image is moderated before any credits are reserved. Successful videos are stored privately and remain available in My Videos.' },
  about: { title: "About", body: `[SITE_NAME] creates private AI videos from an authorized photo and reference template. ${siteProfile.productDescription} Completed results are delivered through access-controlled downloads.` },
  legal: {
    terms: {
      title: "Terms of Service",
      body: 'Only upload images and reference material you are authorized to use.',
      supplemental: [
        {
          title: "Service scope and eligibility",
          paragraphs: [
            "[SITE_NAME] provides tools for creating AI-generated images and videos from content submitted by users. You must be at least 18 years old, or the age of legal majority where you live, and legally able to accept these terms.",
          ],
        },
        {
          title: "Uploaded content, likeness rights and permissions",
          paragraphs: [
            "You must own the necessary rights to each image, video, prompt or other item you submit, or have permission from the relevant rights holder. If a real person is depicted, you must also have that person's authorization for the requested AI processing and use of their likeness.",
            "You retain any rights you hold in submitted content. You grant [SITE_NAME] a limited license to receive, process, transmit and store that content only as reasonably necessary to provide, secure and support the requested service.",
          ],
        },
        {
          title: "AI-generated content disclaimer",
          paragraphs: [
            "Images and videos are generated by AI models. Results may be inaccurate, incomplete or defective and may include visual artifacts, altered identity features, body or facial distortion, inconsistent motion, or other unnatural output. A result is not guaranteed to match a reference image or your expectations.",
            "You must review generated content before relying on, publishing or sharing it. You are responsible for deciding whether the result is lawful and suitable for your intended use.",
          ],
        },
        {
          title: "Generation availability and third-party services",
          paragraphs: [
            "AI generation may fail, be delayed or be interrupted. The service uses Wan and Seedance for video generation, GPT Image through NanoAPI and Nano Banana 3 through Replicate for image generation, fal.ai imageutils/nsfw for image safety checks, Waffo Pancake and Dodo Payments for hosted checkout, Neon for authentication and business records, and Cloudflare R2 for private customer storage and public reference media. Their availability and processing may affect the service and its output.",
            "No particular model, price, duration, resolution, processing time or result is promised unless it is expressly shown as available when you submit a request.",
          ],
        },
        {
          title: "Credits and purchases",
          paragraphs: [
            "Credits are limited service units used for eligible generation requests; they are not cash and cannot be withdrawn or transferred unless required by law or expressly stated by the configured service. Current credit costs and purchase options are the ones shown on the Pricing page at the time of use.",
            "When a generation request starts, the required credits may be reserved. Under the current generation flow, a failed request returns the reserved credits to the user's service balance. A credit return is not a refund to the original payment method. Payment refund eligibility is described separately in the Refund Policy.",
            "Credit Packs and One-Time Passes are one-time purchases and do not automatically renew. The service does not offer a recurring subscription unless a recurring plan is expressly identified at checkout with its billing interval and cancellation terms.",
          ],
        },
        {
          title: "Intellectual property and use of results",
          paragraphs: [
            "You must not submit or use content in a way that infringes copyright, trademark, privacy, publicity, likeness or other rights. You are responsible for the claims, permissions, notices and licenses required for your use of generated content.",
            "Rights holders may send a copyright, trademark, privacy or likeness complaint to [SUPPORT_EMAIL] with identification of the protected work or person, the disputed material, contact information and a good-faith explanation. The operator may restrict access to or remove retrievable material while reviewing a sufficiently detailed complaint and may request additional verification.",
          ],
        },
        {
          title: "Account restriction and termination",
          paragraphs: [
            "You may stop using the service at any time and may request account or personal-data deletion through [SUPPORT_EMAIL]. The operator may restrict or terminate access for material or repeated violations, fraud, security abuse or legal requirements. Payment, accounting, dispute and security records may still be retained where required by law or reasonably necessary.",
          ],
        },
        {
          title: "Acceptable use",
          paragraphs: [
            "You must not use the service in ways that violate the Acceptable Use Policy, including but not limited to: pornography or non-consensual sexual content; violence, gore or glorification of real-world violence; hate speech or discrimination based on protected characteristics; child sexual abuse material or exploitation of minors; unauthorized deepfakes or impersonation; and copyright or trademark infringement. Violations may result in content removal, account restriction or termination, and reporting to authorities where required by law.",
          ],
        },
        {
          title: "Service interruption and limitation of liability",
          paragraphs: [
            "The service is provided on an “as is” and “as available” basis, except where applicable law requires otherwise. To the maximum extent permitted by law, [SITE_NAME] does not guarantee uninterrupted availability or any particular output and is not responsible for indirect, incidental or consequential loss arising from use of the service.",
            "Nothing in these terms excludes or limits liability or consumer rights that cannot lawfully be excluded or limited.",
          ],
        },
        {
          title: "Support and disputes",
          paragraphs: [
            "The service is operated by Gao Heyang (Individual / Sole Trader), based in the People's Republic of China. These terms are governed by the laws of the People's Republic of China, without limiting any mandatory consumer rights that apply where you live.",
            "Questions, billing concerns, rights complaints and disputes may be sent to [SUPPORT_EMAIL]. We will first try to resolve disputes through good-faith negotiation; unresolved disputes may be submitted to a court of competent jurisdiction under applicable law.",
          ],
        },
        {
          title: "One-Time Pass and account credits",
          paragraphs: [
            "When enabled, a One-Time Pass is a separate, single-use entitlement linked to a verified paid order and a secure anonymous browser session. It does not create an account or add credits to a wallet. Credit Packs instead require an authenticated account and add credits only after a verified payment webhook is fulfilled.",
            "A One-Time Pass is reserved for one generation task at a time and consumed only after successful generation. A failed task may restore the entitlement for a deliberate retry or support resolution; it does not by itself mean that the original payment has been refunded.",
          ],
        },
      ],
    },
    privacy: {
      title: "Privacy Policy",
      body: "This policy explains how account, uploaded image, generated media, moderation and order data are handled to provide and secure the service.",
      supplemental: [
        {
          title: "Data controller",
          paragraphs: [
            "The data controller for [SITE_NAME] is Gao Heyang, Individual / Sole Trader, based in the People's Republic of China. Privacy questions and verified data requests may be sent to [SUPPORT_EMAIL].",
          ],
        },
        {
          title: "Information handled by the service",
          paragraphs: [
            "Depending on the enabled features, [SITE_NAME] may handle account identifiers and email addresses; authentication and session data; uploaded images, reference material and prompts; generated images and videos and related task records; credit balances and credit movements; order and transaction metadata; support communications; IP addresses; and ordinary server and security logs.",
          ],
        },
        {
          title: "Why this information is processed",
          paragraphs: [
            "This information is used to authenticate users, operate generation requests, apply configured content checks, reserve or return credits, process purchases, store and deliver private results, prevent abuse, troubleshoot failures, respond to support requests and comply with legal obligations.",
          ],
        },
        {
          title: "Third-party processing",
          paragraphs: [
            "Uploaded content and generation parameters may be transmitted to Wan and Seedance for video generation, NanoAPI for image generation with GPT Image, Replicate for image generation with Nano Banana 3, and fal.ai imageutils/nsfw for image safety checks. Replicate receives the prompt, the output settings, and a time-limited URL for the optional reference photo. These providers process data under their own terms and privacy practices; [SITE_NAME] does not claim zero retention or exclusion from model improvement unless the applicable provider has expressly confirmed it.",
            "Waffo Pancake processes new purchases through its hosted checkout. Existing Dodo Payments orders continue to be handled by Dodo Payments. The payment provider handles payment credentials. [SITE_NAME] keeps only the order and transaction metadata needed for fulfillment, support, accounting, fraud prevention and disputes.",
          ],
        },
        {
          title: "Private storage and access",
          paragraphs: [
            "Uploaded files and generated results are kept in a private Cloudflare R2 bucket without a public domain. Access is authorized by the application through time-limited signed links. Public reference and demonstration videos are stored separately and contain no customer uploads.",
          ],
        },
        {
          title: "Retention and deletion",
          paragraphs: [
            "For image safety checks, the service encodes an in-memory moderation payload for fal.ai and does not create a separate temporary Cloudflare R2 moderation copy. Generation inputs are removed after a job succeeds or definitively fails; unpaid One-Time checkout uploads expire after 24 hours. Generated images and videos remain privately available until they are deleted for operational, legal or support reasons, or after a verified deletion request; no fixed automatic deletion deadline is promised. Third-party providers may apply their own processing and retention rules.",
            "Account, order, transaction, task and security records are retained for service operation, fraud prevention, accounting, legal compliance and dispute resolution for as long as reasonably necessary or legally required.",
            "You may contact [SUPPORT_EMAIL] to request access to or deletion of personal data. Requests may require identity verification and remain subject to applicable legal, security, accounting and dispute-retention obligations. This contact process is not a claim that an automated self-service deletion workflow exists.",
          ],
        },
        {
          title: "Cookies and local access",
          paragraphs: [
            "The service uses cookies or equivalent storage needed for authentication, secure anonymous One-Time order access, sessions and fraud prevention. Clearing browser data may remove access to anonymous order history.",
          ],
        },
        {
          title: "Your requests and contact",
          paragraphs: [
            "Subject to applicable law, you may have rights to request access, correction or deletion of personal data, or to object to or restrict certain processing. Send privacy questions and verified requests to [SUPPORT_EMAIL].",
          ],
        },
        {
          title: "One-time browser delivery",
          paragraphs: [
            "For an enabled One-Time Pass, the anonymous order is associated with a secure browser session. After the payment provider confirms the order, that session starts generation and authorizes the private preview and download. New One-Time orders do not require a site delivery email.",
            "The same browser can reopen its Guest orders while the secure session remains available. If browser data is cleared, the order ID alone cannot restore access; support may require payment-receipt verification. Download and save completed videos promptly.",
          ],
        },
      ],
    },
    aup: {
      title: "Acceptable Use Policy",
      body: 'Only upload images and reference material you are authorized to use.',
      supplemental: [
        {
          title: "Prohibited uses",
          paragraphs: [
            "You may use [SITE_NAME] only for lawful purposes and content you are authorized to process. You must not use the service to create, upload, request, share or facilitate:",
          ],
          bullets: [
            "Content or conduct that violates applicable law or assists unlawful activity.",
            "Use of another person's image, voice, identity or likeness without the authorization required for the requested processing.",
            "Material that infringes copyright, trademark, privacy, publicity, likeness or other intellectual property or personal rights.",
            "Non-consensual intimate imagery, unlawful sexual content, or sexual content involving a person who has not consented.",
            "Any sexualization, exploitation or endangerment of a minor, including child sexual abuse material or simulated depictions.",
            "Content depicting graphic violence, extreme gore, mutilation, torture, dismemberment, severe bodily injury, or other excessively bloody or disturbing imagery. Content that glorifies, encourages, or promotes real-world violence is strictly prohibited.",
            "Hateful, discriminatory, or degrading content targeting individuals or groups based on race, ethnicity, nationality, religion, disability, sex, gender, gender identity, sexual orientation, or other protected characteristics. This includes hateful slurs, dehumanizing portrayals, harassment, incitement to hatred, and advocacy of discrimination or violence.",
            "Fraud, scams, phishing, deceptive impersonation, harassment, defamation, targeted abuse or misleading content intended to cause harm.",
            "Attempts to bypass safeguards, misuse access credentials, overload the service, evade restrictions or access the service without authorization.",
          ],
        },
        {
          title: "Enforcement",
          paragraphs: [
            "We may reject generation requests, block or remove prohibited content, restrict access to our services, or suspend or terminate accounts when violations of this Policy are identified. We may investigate reported violations and take appropriate action based on the severity and circumstances of each case.",
          ],
        },
        {
          title: "Reporting violations",
          paragraphs: [
            "If you encounter content or activity that may violate this Policy, please contact us using the support email listed on our website. Include relevant details so we can review the report and take appropriate action.",
          ],
        },
        {
          title: "Responsibility and enforcement boundary",
          paragraphs: [
            "Content checks, if configured, reduce but do not eliminate risk and do not verify every legal right or permission. You remain responsible for your submissions and results. This policy does not claim that every prohibited item is automatically detected or that any particular manual review system exists.",
            "The service may refuse a request before generation, restrict access to retrievable content, suspend an account, preserve evidence or report conduct when required by law. Generated output is not automatically guaranteed to receive a separate post-generation human review; reports sent to [SUPPORT_EMAIL] are reviewed as reasonably practicable.",
          ],
        },
      ],
    },
    refund: {
      title: "Refund Policy",
      body: "This policy distinguishes refunds to the original payment method from automatic returns of service credits or restoration of a One-Time Pass entitlement.",
      supplemental: [
        {
          title: "Payment refund",
          paragraphs: [
            "An approved payment refund is returned to the original payment method through the provider that processed the order (Waffo or Dodo, as applicable). A refund is not created merely because credits are returned to a service balance or a One-Time Pass is restored.",
          ],
        },
        {
          title: "Credit purchases and unused credits",
          paragraphs: [
            "You may request a refund for a wholly unused Credit Pack within 7 days of purchase. Partially used packs are reviewed case by case and any approved amount may reflect credits already consumed and non-refundable processing costs. Fully consumed packs are generally not refundable, except where mandatory law requires otherwise.",
          ],
        },
        {
          title: "Failed generation and credit return",
          paragraphs: [
            "Under the current generation flow, credits reserved for a request that fails before successful completion are returned to the user's service balance. This is a credit return, not a payment refund, and does not send money to the original payment method.",
          ],
        },
        {
          title: "Duplicate charge",
          paragraphs: [
            "If you believe you were charged more than once for the same purchase, contact [SUPPORT_EMAIL] with the relevant order information. The operator will verify the transaction records before determining the appropriate correction or refund; this template does not promise an automatic outcome or fixed processing time.",
          ],
        },
        {
          title: "Refund request",
          paragraphs: [
            "Send payment refund and billing requests to [SUPPORT_EMAIL] with the email address used for the account and the relevant order or transaction details. Do not send full payment-card information. Submitting a request does not guarantee approval, and nothing in this policy limits rights that cannot be waived under applicable law.",
          ],
        },
        {
          title: "One-Time Pass generation failure",
          paragraphs: [
            "An unused One-Time Pass may be submitted for a refund request within 7 days of purchase. A failed generation restores or preserves the entitlement for retry; you may instead contact support for refund review. After one video is successfully generated, the pass is consumed and generally not refundable, except where mandatory law requires otherwise.",
          ],
        },
      ],
    },
  },
} as const;
