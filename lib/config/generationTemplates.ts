import { OUTPUT_ASPECT_RATIOS } from "./aspectRatios.ts";
import { WASSUP_REFERENCE_IDS } from "./referenceVersionIds.ts";
// Exact model and Prompt snapshots from the seven original projects. No accounts, prices or credentials.
import type { VideoTemplate } from "./video";

export type TemplateDisplayDefinition = {
  order: number;
  title: string;
  pageTitle: string;
  seoTitle: string;
  seoDescription: string;
  heroDescription?: string;
  shortTitle: string;
  category: string;
  description: string;
  destinationUrl?: string;
  posterUrl?: string;
  /** Set to false to hide the page and reject new generation requests. Defaults to available. */
  publicPage?: boolean;
  /** Fixed first-publication time. Latest expires seven days after this timestamp. */
  publishedAt: string;
  /** Last public-copy revision, ISO 8601 with a numeric offset. Sitemap lastmod reads this and does not use the build clock. */
  updatedAt: string;
  collection: "Cinematic" | "Comedy" | "Dance & music";
  tone: "lime" | "blue" | "rose" | "amber" | "violet" | "slate" | "cyan";
  previewVideoUrl?: string;
  previewHasSidebars?: boolean;
  legacySlugs?: readonly string[];
  localDemo?: { sourceFile: string; posterSeconds: number };
  showFile?: string;
  defaultResolution?: VideoTemplate["resolutions"][number];
};

export type ReferenceVersion = { id: string; label: string; reference?: string; prompt?: string; showFile: string; posterUrl: string; duration: number; supportedDurations?: readonly number[]; referenceByDuration?: Readonly<Partial<Record<number, string>>>; measuredSeconds: number; minPhotos?: number; maxPhotos?: number; aspectRatio?: "9:16" | "16:9"; examples?: readonly { showFile: string; posterUrl: string }[] };
export type RegisteredVideoTemplate = VideoTemplate & { display: TemplateDisplayDefinition; referenceVersions?: readonly ReferenceVersion[] };

export const generationTemplates: readonly RegisteredVideoTemplate[] = [
  {
    "id": "damon-salvatore-ai",
    "display": { "order": 1, "publishedAt": "2026-11-02T20:37:54+08:00", "updatedAt": "2026-11-02T12:50:00+08:00", "title": "Damon Salvatore AI", "pageTitle": "Damon Salvatore AI Video Generator", "seoTitle": "Damon Salvatore AI Video Generator | FaceOnTrend", "seoDescription": "Step into the Damon Salvatore church entrance with one photo. Make a 10- or 15-second vertical AI video in 480P, 720P or 1080P.", "shortTitle": "DS", "category": "Cinematic entrance", "description": "A dramatic church entrance format built around a single portrait.", "posterUrl": "/posters/damon-salvatore-show.webp", "collection": "Cinematic", "tone": "slate", "previewVideoUrl": "https://assets.vidoro.io/DamonSalvatore/DamonSalvatoredemo-1.mp4", "previewHasSidebars": true, "localDemo": { "sourceFile": "damonsalvatoreai.mp4", "posterSeconds": 1 }, "showFile": "damonsalvatoreai.mp4" },
    "title": {
      "en": "Church Entrance",
      "es": "Church Entrance",
      "de": "Church Entrance",
      "it": "Church Entrance"
    },
    "model": "wan3.0-video",
    "prompt": "The uploaded reference image does not have to depict a human.\n\nThe main subject may be a real person, pet, animal, cartoon character, anime character, game character, toy, fictional character, or another recognizable subject.\n\nUse the uploaded subject as the main character of the generated video.\n\nPreserve the subject's original identity, species, facial features, body shape, proportions, fur, markings, colors, clothing, accessories, and visual style whenever applicable.\n\nDo not automatically transform animals, pets, toys, or fictional characters into realistic humans.\n\nAdapt the scene, actions, gestures, and movements naturally to the uploaded subject's anatomy, physical characteristics, and visual style.\n\nFor actions that cannot naturally be performed by the subject, use playful, stylized, or animated interpretations while preserving the subject's recognizable appearance.\n\nThe uploaded subject must remain visually consistent throughout the video.\n\nDo not replace the uploaded subject with an unrelated human or another character.\n\nUse the selected reference video as the primary guide for the church environment, character movements, camera angles, and scene timing. Replace only the main character wearing a black blazer and open white shirt with the subject from the uploaded image. Preserve the uploaded subject's facial identity (or equivalent distinguishing features for non-human subjects), hairstyle (or fur/markings/design), skin tone (or colors/textures), and recognizable appearance consistently throughout the video. **CHURCH SEQUENCE — FIRST 10 SECONDS** 0:00–0:03 — Church Entrance The main character confidently walks through the church's double wooden doors. Preserve the same church interior, architecture, doorway, lighting, camera perspective, framing, and surrounding guests as the reference video. Guests turn their heads to watch the character enter. 0:03–0:08 — Holy Water and Prayer Gesture The main character dips their fingers (or paw/appendage) into the holy water font and performs the same sign-of-the-cross prayer gesture shown in the reference video. Reproduce the hand (or paw/appendage) movements, gesture sequence, body posture, and timing as closely as possible. The prayer gesture is essential and must be clearly visible. Do not omit or replace it with a different action. The character continues walking forward with calm confidence. 0:08–0:10 — Facial Close-Up Transition to a cinematic close-up of the main character's face (or head/face-equivalent). The character looks toward the camera and gives a subtle, confident expression. The expression should feel natural, charismatic, restrained, and slightly playful, never an exaggerated grin. Preserve the uploaded subject's facial identity (or equivalent distinguishing features) throughout the close-up. **15-SECOND VERSION — ADDITIONAL CINEMATIC MONTAGE** For 15-second generation, preserve the complete church sequence during the first 10 seconds. From 0:10 to 0:15, transition into a fast cinematic montage featuring the same main character: - Glancing backward from the driver's seat of a vintage convertible under bright sunlight (or equivalent pose suitable for the subject). - Standing or turning on a tree-lined street with warm natural lighting. - A brief warm indoor over-the-shoulder glance, only if consistent with the reference footage. Maintain the uploaded subject's identity consistently across all scenes, outfits, camera angles, and lighting conditions. Use dramatic cinematic pacing and faster cuts during the montage. Do not include romantic interaction or introduce new relationship scenes. **OTHER CHARACTERS AND ENVIRONMENT** Preserve all other people in the church as closely as possible, including their faces, hairstyles, clothing, positions, expressions, and movements. Do not replace or modify any non-target character with the uploaded subject's identity. Keep the church environment, architecture, background, lighting, original camera movements, and scene composition consistent with the reference video. **VISUAL STYLE** Live-action cinematic realism, warm naturalistic lighting, soft highlights, shallow depth of field, subtle film grain, realistic movement, accurate anatomy (species-appropriate), and natural expressions. Mood: confident, charismatic, elegant, and dramatic. Pacing: slow and atmospheric during the church entrance, transitioning into faster cinematic cuts for the 15-second montage. **IMPORTANT CONSTRAINTS** Prioritize the uploaded subject's identity, preservation of the reference church scene, accurate reproduction of the prayer gesture, and the facial close-up with a subtle confident expression. Do not add unrelated scenes, unnecessary camera movements, additional characters, exaggerated facial expressions, or unexpected actions. Avoid identity drift, distorted features, extra limbs, unrealistic gestures, flickering, blurry details, cartoon styling (unless the subject is originally cartoon), and artificial-looking movements. Vertical 9:16 output. No text overlays, logos, or watermarks.",
    "durationSeconds": [
      10,
      15
    ],
    "resolutions": [
      "480P",
      "720P",
      "1080P"
    ],
    "aspectRatios": [
      "9:16"
    ],
    "audio": true,
    "promptExtend": false,
    "referenceByDuration": {
      "10": "https://assets.vidoro.io/DamonSalvatore/DamonSalvatore-reference-10s.mp4",
      "15": "https://assets.vidoro.io/DamonSalvatore/DamonSalvatore-reference-15s.mp4"
    },
    "provider": "nanoapi",
    "generationMode": "reference-edit",
    "maxPhotos": 1,
    "trustedReferenceUrlPrefixes": [
      "https://assets.vidoro.io/DamonSalvatore/"
    ]
  },
  {
    "id": "window-peeper-ai",
    "display": { "order": 2, "publishedAt": "2026-11-02T20:37:54+08:00", "updatedAt": "2026-11-02T12:50:00+08:00", "title": "WindowPeeper", "pageTitle": "Window Peeper AI Video Generator", "seoTitle": "Window Peeper AI Video Generator | FaceOnTrend", "seoDescription": "Turn one photo into a 14-second Window Peeper comedy scene in 480P, 720P, or 1080P and 9:16, with a late-night window reveal and an awkward look to camera.", "shortTitle": "WP", "category": "Comedy scene", "description": "A late-night window scene with an awkward look straight to camera.", "posterUrl": "/posters/window-peeper-show.webp", "collection": "Comedy", "tone": "amber", "previewVideoUrl": "https://assets.vidoro.io/windowpeeper/windowpeeperdemo-1.mp4", "legacySlugs": ["windowpeeper"], "localDemo": { "sourceFile": "windowpeeper.mp4", "posterSeconds": 1 }, "showFile": "windowpeeper.mp4" },
    "title": {
      "en": "Window Peeper AI Video",
      "es": "Window Peeper AI Video",
      "de": "Window Peeper AI Video",
      "it": "Window Peeper AI Video"
    },
    "model": "wan3.0-video",
    "prompt": "Create a completely new, playful Window Peeper-inspired cinematic video in a vertical 9:16 format, using the user-uploaded image as the sole visual reference for the main subject.\n\nSUBJECT IDENTITY:\nThe main subject must be the same recognizable subject shown in the uploaded image. The subject may be a person, dog, cat, other animal, pet, toy, illustrated character, or another identifiable subject.\n\nPreserve the subject's defining appearance, including its face or shape, species, colors, markings, proportions, textures, and distinctive accessories when applicable.\n\nDo not replace the uploaded subject with an unrelated character. Do not transform an animal into a human. Do not add a different main character.\n\nSCENE:\nCreate a completely new nighttime scene viewed from outside an apartment building.\n\nA large window reveals a warmly illuminated room. Inside the room, the subject from the uploaded image is positioned at a table, eating a large burger.\n\nThe burger must be clearly visible. The subject must be visibly interacting with the burger while positioned at the table.\n\nAdapt the eating pose naturally to the subject's anatomy and appearance. A dog should remain a dog, a cat should remain a cat, and a toy or illustrated character should retain its original visual identity. Stylized or fictional eating actions are acceptable when appropriate.\n\nCAMERA AND ACTION:\nThe camera begins outside the apartment building and slowly approaches the illuminated window.\n\nThrough the window, the subject is clearly visible at the table, enjoying the burger.\n\nWhile eating, the subject suddenly notices the camera watching from outside.\n\nThe subject pauses mid-bite and looks toward the camera with a surprised, awkward, or comically confused expression.\n\nHold this funny moment of eye contact briefly.\n\nAfter this moment, the subject gets up, walks toward the curtains, and pulls them closed. This curtain-closing action should be clearly shown as the ending action of the video. For non-human subjects, adapt the movement and curtain-closing motion naturally to the subject's anatomy and abilities.\n\nVISUAL STYLE:\nWarm, cozy interior lighting contrasts with the cool, dark nighttime exterior.\n\nUse gentle cinematic camera movement, clear framing, natural subject motion, believable spatial composition, and a playful, humorous atmosphere.\n\nKeep the uploaded subject visually consistent throughout the entire video.\n\nGENERATION PRIORITIES:\n1. Preserve the recognizable identity and species or type of the uploaded subject.\n2. Clearly show the subject at a table eating a burger.\n3. Show the nighttime apartment window from an outside camera perspective.\n4. Include the subject noticing the camera and reacting humorously.\n5. Maintain coherent motion and visual consistency throughout the video.\n\nREFERENCE VIDEO:\nUse Video 1 only as a guide for the camera approach, window composition, lighting contrast, and scene timing. Every visible subject and visual detail must come from the uploaded image; do not copy Video 1's characters or footage.\n\nGenerate the entire scene, composition, background, and motion anew from this prompt.\n\nDo not reproduce any existing reference video's original frames, characters, or footage.\n\nDo not prioritize complex movement over subject identity preservation. Keep the action simple enough to fit naturally within a 14-second video.",
    "durationSeconds": [
      14
    ],
    "resolutions": [
      "480P",
      "720P",
      "1080P"
    ],
    "aspectRatios": [
      "9:16"
    ],
    "audio": true,
    "promptExtend": false,
    "referenceByDuration": {
      "14": "https://assets.vidoro.io/windowpeeper/windowpeeperreference.mp4"
    },
    "provider": "nanoapi",
    "generationMode": "reference-edit",
    "maxPhotos": 1,
    "trustedReferenceUrlPrefixes": [
      "https://assets.vidoro.io/windowpeeper/"
    ]
  },
  {
    "id": "jme-ai-video",
    "display": { "order": 3, "publishedAt": "2026-11-02T20:37:54+08:00", "updatedAt": "2026-11-09T10:11:34+08:00", "title": "JME AI Video", "pageTitle": "JME AI Video Generator", "seoTitle": "JME AI Video Generator | FaceOnTrend", "seoDescription": "Create a JME Freestyle AI video from one photo. Explore the Check One Check Two trend in a 14-second 9:16 clip at 480P, 720P or 1080P.", "shortTitle": "JM", "category": "Music portrait", "description": "A portrait-led AI video format inspired by the JME trend.", "posterUrl": "/posters/jme-ai-show.webp", "collection": "Dance & music", "tone": "cyan", "previewVideoUrl": "https://assets.vidoro.io/jme/jmedemo-1.mp4", "localDemo": { "sourceFile": "jme-ai-video.mp4", "posterSeconds": 1 }, "showFile": "jme-ai-video.mp4" },
    "title": {
      "en": "JME Freestyle",
      "es": "JME Freestyle",
      "de": "JME Freestyle",
      "it": "JME Freestyle"
    },
    "model": "wan3.0-video",
    "prompt": "Create a 14-second vertical, photorealistic UK grime freestyle performance video.\n\nMAIN SUBJECT:\n\nUse Image 1 as the sole visual reference for the main subject.\n\nThe main subject is whatever person, pet, or animal appears as the primary subject in the uploaded image.\n\nPreserve the subject's original identity, appearance, species, facial features, hairstyle, fur, clothing, body proportions, and other distinctive visual characteristics as applicable.\n\nThe subject from Image 1 must remain the sole main performer throughout the video.\n\nDo not replace an animal with a human performer. Do not alter the subject's species or fundamental appearance.\n\nPERFORMANCE:\n\nUse Video 1 strictly as a reference for performance rhythm, timing, energy, head movements, facial expressions, and body movements.\n\nAdapt the reference performance to the anatomy and natural movement abilities of the subject from Image 1.\n\nFor human subjects, reproduce energetic grime-style performance gestures, expressive facial movements, and rhythmic head movements.\n\nFor animal subjects, create a playful grime freestyle performance using expressive head movements, natural body movements, and subtle mouth movements where physically appropriate.\n\nAnimals must retain their natural anatomy. Do not give animals human hands, human facial structures, or unnatural body proportions.\n\nAUDIO AND RAP PERFORMANCE:\n\nGenerate a fresh, original 14-second UK grime freestyle rap performance with native synchronized audio.\n\nORIGINAL LYRICS:\n\nImprovise a brand-new English rap verse specifically for this generation.\n\nCreate approximately 20–30 words of original lyrics that fit naturally within the 14-second performance.\n\nThe lyrics must feature:\n- Fast-paced UK grime freestyle delivery.\n- Playful British street slang and natural UK English expressions.\n- Clever wordplay, punchlines, and rhythmic rhymes.\n- Cheeky confidence, humorous attitude, and energetic delivery.\n- Short, punchy lines with a strong rhythmic flow.\n- A spontaneous, improvised freestyle feeling.\n\nVary the wording, rhyme patterns, punchlines, and lyrical themes from one generation to another.\n\nWhen appropriate, creatively draw inspiration from the uploaded subject's visible appearance, clothing, personality conveyed by their expression, or animal species to make the freestyle feel distinctive.\n\nDo not rely on any predefined or fixed lyrics.\n\nDo not repeat a stock verse or default set of lines.\n\nThe rap must contain intelligible English words rather than meaningless vocal sounds.\n\nMUSIC AND INSTRUMENTAL:\n\nGenerate an original high-energy UK grime instrumental featuring:\n- A punchy 140 BPM grime rhythm.\n- Heavy sub-bass and deep bass movement.\n- Crisp snare hits and sharp percussion.\n- Dark, gritty British underground music energy.\n- A driving rhythmic groove that supports fast rap vocals.\n\nKeep the vocals prominent and the instrumental balanced.\n\nVOCAL DELIVERY:\n\nPerform the original lyrics with rapid-fire British English grime rap vocals.\n\nUse confident, expressive, rhythmic delivery with tight timing, dynamic emphasis, and a playful confrontational attitude.\n\nMaintain a fast freestyle flow while prioritizing intelligible pronunciation.\n\nFit the complete vocal performance into the 14-second video.\n\nThe lyrics should start promptly without a long instrumental introduction.\n\nSUBJECT ADAPTATION:\n\nThe main performer must always be the subject from Image 1.\n\nFor human subjects, generate expressive rap performance movements and aim for natural synchronization between the generated vocals and mouth movements.\n\nFor pets and other animals, create a playful stylized rap performance with rhythmic head movements, expressive body language, and subtle mouth movements where anatomically appropriate.\n\nPreserve the animal's original species, facial appearance, fur, and natural anatomy.\n\nDo not transform animals into humans or give them unnatural human facial features.\n\nUse the generated rap vocals as part of the animal's stylized performance without sacrificing visual realism.\n\nREFERENCE VIDEO:\n\nUse Video 1 as a reference for performance timing, movement rhythm, energy, and overall grime atmosphere.\n\nCreate entirely new lyrics, music, and vocals for the final video.\n\nDo not reproduce the reference video's original soundtrack, melody, lyrics, recorded vocals, or any identifiable artist's voice.\n\nDo not imitate JME's distinctive voice or vocal identity.\n\nFINAL REQUIREMENTS:\n\nThe finished video must feature the subject from Image 1 performing to newly generated original UK grime rap music.\n\nPrioritize rhythmic synchronization, consistent subject identity, original lyrics, and natural movement.\n\nDo not display lyrics, subtitles, captions, typography, or other text overlays.\n\nDo not introduce additional performers.\n\nVISUAL STYLE:\n\nMaintain a photorealistic, gritty British grime music video aesthetic.\n\nPreserve a close-up portrait composition, stable framing, realistic lighting, and consistent subject identity.\n\nMaintain natural movement and temporal consistency throughout the video.\n\nREFERENCE RESTRICTIONS:\n\nUse Video 1 only for motion, timing, rhythm, and performance energy.\n\nDo not copy the identity, face, clothing, or appearance of anyone from Video 1.\n\nIgnore all subtitles, captions, lyrics, graphics, typography, logos, watermarks, and other visual overlays in Video 1.\n\nThe final video must contain no visible text, subtitles, captions, graphic overlays, or watermarks.\n\nDo not introduce extra people, extra animals, distorted facial features, unnatural limbs, or unexpected changes in the subject's appearance.",
    "durationSeconds": [
      14
    ],
    "resolutions": [
      "480P",
      "720P",
      "1080P"
    ],
    "aspectRatios": [
      "9:16"
    ],
    "audio": true,
    "promptExtend": false,
    "referenceByDuration": {
      "14": "https://assets.vidoro.io/jme/jmereference.mp4"
    },
    "provider": "nanoapi",
    "generationMode": "reference-edit",
    "maxPhotos": 1,
    "trustedReferenceUrlPrefixes": [
      "https://assets.vidoro.io/jme/"
    ]
  },
  {
    "id": "halloween-dance-ai",
    "display": { "order": 4, "publishedAt": "2026-11-02T20:37:54+08:00", "updatedAt": "2026-11-02T12:50:00+08:00", "title": "Halloween Dance", "pageTitle": "Halloween Dance AI Video Generator", "seoTitle": "Halloween Dance AI Video Generator | FaceOnTrend", "seoDescription": "Upload 1 to 5 photos to create a 12-second Halloween group dance in 480P, 720P, or 1080P and 9:16, with spooky ensemble choreography built around each subject.", "shortTitle": "HD", "category": "Seasonal dance", "description": "Turn one to five portraits into a vertical Halloween group dance.", "posterUrl": "/posters/halloween-dance-show.webp", "collection": "Dance & music", "tone": "violet", "previewVideoUrl": "https://assets.vidoro.io/halloween-keeponsteppin/halloweenreferencedemo-1.mp4", "legacySlugs": ["halloween-dance"], "localDemo": { "sourceFile": "halloween-keeponsteppin.mp4", "posterSeconds": 1 }, "showFile": "halloween-keeponsteppin.mp4" },
    "title": {
      "en": "Halloween Keep On Steppin AI Dance",
      "es": "Baile de IA Keep On Steppin de Halloween",
      "de": "Halloween Keep On Steppin KI-Tanz",
      "it": "Ballo IA di Halloween Keep On Steppin"
    },
    "model": "wan3.0-video",
    "prompt": "The uploaded reference image does not have to depict a human.\n\nThe main subject may be a real person, pet, animal, cartoon character, anime character, game character, toy, fictional character, or another recognizable subject.\n\nUse the uploaded subject as the main character of the generated video.\n\nPreserve the subject's original identity, species, facial features, body shape, proportions, fur, markings, colors, clothing, accessories, and visual style whenever applicable.\n\nDo not automatically transform animals, pets, toys, or fictional characters into realistic humans.\n\nAdapt the scene, actions, gestures, and movements naturally to the uploaded subject's anatomy, physical characteristics, and visual style.\n\nFor actions that cannot naturally be performed by the subject, use playful, stylized, or animated interpretations while preserving the subject's recognizable appearance.\n\nThe uploaded subject must remain visually consistent throughout the video.\n\nDo not replace the uploaded subject with an unrelated human or another character.\n\nNatural motion with stable faces (or equivalent distinguishing features), hands (or paws/appendages), clothing (or costumes/accessories), and body proportions. Preserve the existing spooky-but-playful Halloween scene and all original visual details that are not explicitly assigned for replacement. Adapt all dance movements to fit the subject's species and anatomy while maintaining the Halloween atmosphere.",
    "durationSeconds": [
      12
    ],
    "resolutions": [
      "480P",
      "720P",
      "1080P"
    ],
    "aspectRatios": [
      "9:16"
    ],
    "audio": true,
    "promptExtend": false,
    "referenceByDuration": {
      "12": "https://assets.vidoro.io/halloween-keeponsteppin/halloweenreference.mp4"
    },
    "provider": "nanoapi",
    "generationMode": "dance-edit",
    "maxPhotos": 5,
    "trustedReferenceUrlPrefixes": [
      "https://assets.vidoro.io/halloween-keeponsteppin/"
    ]
  },
  {
    "id": "millionaire-ai",
    "display": { "order": 5, "publishedAt": "2026-11-02T20:37:54+08:00", "updatedAt": "2026-11-02T12:50:00+08:00", "title": "Millionaire AI", "pageTitle": "Millionaire AI Video Generator", "seoTitle": "Millionaire AI Video Generator | FaceOnTrend", "seoDescription": "Turn one photo into a 13-second Millionaire AI phone skit. Ask how to get rich, get told to get a job, and react on camera in a vertical clip.", "shortTitle": "MA", "category": "Comedy skit", "description": "A short, reaction-driven millionaire advice comedy format.", "posterUrl": "/posters/millionaire-ai.webp", "collection": "Comedy", "tone": "lime", "previewVideoUrl": "https://assets.vidoro.io/millionaire/milliondemo-1.mp4" },
    "title": {
      "en": "How I Become a Millionaire skit",
      "es": "How I Become a Millionaire skit",
      "de": "How I Become a Millionaire skit",
      "it": "How I Become a Millionaire skit"
    },
    "model": "wan3.0-video",
    "prompt": "The uploaded reference image does not have to depict a human.\n\nThe main subject may be a real person, pet, animal, cartoon character, anime character, game character, toy, fictional character, or another recognizable subject.\n\nUse the uploaded subject as the main character of the generated video.\n\nPreserve the subject's original identity, species, facial features, body shape, proportions, fur, markings, colors, clothing, accessories, and visual style whenever applicable.\n\nDo not automatically transform animals, pets, toys, or fictional characters into realistic humans.\n\nAdapt the scene, actions, gestures, and movements naturally to the uploaded subject's anatomy, physical characteristics, and visual style.\n\nFor actions that cannot naturally be performed by the subject, use playful, stylized, or animated interpretations while preserving the subject's recognizable appearance.\n\nThe uploaded subject must remain visually consistent throughout the video.\n\nDo not replace the uploaded subject with an unrelated human or another character.\n\nCreate a 13-second vertical 9:16 comedy skit using the uploaded image as the main character and the provided reference video as the guide for motion, framing, action sequence, and timing.\n\nPreserve the uploaded character's recognizable appearance, facial features (or equivalent distinguishing features), hairstyle (or fur/markings/design), and identity consistently throughout the video.\n\nFollow the reference video's comedic sequence as closely as possible: the character raises a phone (or holds an object) toward their mouth (or face-equivalent) as if asking ChatGPT how to become a millionaire in 30 days, pauses to listen to a blunt response of \"Get a job,\" then reacts with offended confusion and begins typing angrily. Adapt these actions naturally to the subject's anatomy.\n\nKeep the reference video's camera viewpoint, framing, shot composition, action rhythm, and background consistent. Avoid unnecessary camera movement, zooming, reframing, identity changes, facial distortion, extra characters, and additional scenes.\n\nMaintain a natural, humorous, social-media-style performance. Do not add captions, logos, or watermarks.",
    "durationSeconds": [
      13
    ],
    "resolutions": [
      "480P",
      "720P",
      "1080P"
    ],
    "aspectRatios": [
      "9:16"
    ],
    "audio": true,
    "promptExtend": false,
    "referenceByDuration": {
      "13": "https://assets.vidoro.io/millionaire/millionreference.mp4"
    },
    "provider": "nanoapi",
    "generationMode": "reference-edit",
    "maxPhotos": 1,
    "trustedReferenceUrlPrefixes": [
      "https://assets.vidoro.io/millionaire/"
    ]
  },
  {
    "id": "bulin-47-ai",
    "display": { "order": 7, "publishedAt": "2026-11-02T20:37:54+08:00", "updatedAt": "2026-11-02T12:50:00+08:00", "title": "Bulin 47", "pageTitle": "Bulin 47 AI Video Generator", "seoTitle": "Bulin 47 AI Video Generator | FaceOnTrend", "seoDescription": "Upload one photo to create a 15-second Bulin 47 freestyle street performance in 480P, 720P, or 1080P and 9:16, with rhythmic gestures and vertical-video energy.", "shortTitle": "B47", "category": "Freestyle video", "description": "A freestyle performance template built for vertical video.", "posterUrl": "/posters/bulin-47-show.webp", "collection": "Dance & music", "tone": "blue", "legacySlugs": ["bulin-47"], "localDemo": { "sourceFile": "bulin47.mp4", "posterSeconds": 1 }, "showFile": "bulin47.mp4" },
    "title": {
      "en": "Bulin 47 Freestyle",
      "es": "Freestyle callejero",
      "de": "Bulin 47 Freestyle",
      "it": "Bulin 47 Freestyle"
    },
    "model": "wan3.0-video",
    "prompt": "Create a completely new performance video inspired by Video 1, featuring the authorized subject shown in Image 1 as the central performer.\n\nThe subject may be a real person, pet, animal, cartoon character, anime character, game character, toy, fictional character, or another recognizable subject.\n\nPreserve the subject's defining appearance, species, facial features or equivalent identifying details, body shape, proportions, fur, markings, colors, clothing, accessories, and original visual style whenever applicable. Do not turn a non-human subject into a realistic human.\n\nUse Video 1 only as a creative guide for the central performer's position, shoulder bounces, arm or appendage gestures, head turns, posture, movement timing, scene sequence, camera viewpoint, framing, camera movement, lighting, and performance energy. Re-stage those actions in newly generated footage with the subject from Image 1.\n\nAdapt every movement naturally to the subject's anatomy and physical characteristics. When an action cannot be performed naturally, use a playful, stylized, or animated interpretation while keeping the subject recognizable.\n\nKeep the subject fully visible from the first frame and visually consistent during turns, occlusions, scene cuts, and re-entry. Preserve the surrounding ensemble, environment, composition, and action timing without copying the featured performer's appearance from Video 1.\n\nMaintain natural species-appropriate anatomy, realistic lighting, and coherent interaction with the surrounding performers. Preserve the original audio if supported.\n\nNo transformation sequence, no unrelated main character, no identity drift, no duplicated subject, no distorted anatomy, no narration, no subtitles, no logos, and no watermark.",
    "durationSeconds": [
      15
    ],
    "resolutions": [
      "480P",
      "720P",
      "1080P"
    ],
    "aspectRatios": [
      "9:16"
    ],
    "audio": true,
    "promptExtend": false,
    "referenceByDuration": {
      "15": "street-freestyle/v1/motion-original-15s.mp4"
    },
    "provider": "nanoapi",
    "generationMode": "reference-edit",
    "maxPhotos": 1,
    "trustedReferenceUrlPrefixes": []
  },
  {
    "id": "bad-times-ai",
    "display": { "order": 6, "publishedAt": "2026-11-02T20:37:54+08:00", "updatedAt": "2026-11-02T12:50:00+08:00", "title": "BadTimes AI", "pageTitle": "Bad Times AI Dance Video Generator", "seoTitle": "Bad Times AI Video Generator | FaceOnTrend", "seoDescription": "Recreate the Bad Times choreography from one photo in a 15-second vertical AI dance video. Choose 480P, 720P or 1080P and watch the template preview.", "shortTitle": "BT", "category": "AI video template", "description": "Turn one photo into a 15-second Bad Times dance remake with the original choreography.", "posterUrl": "/posters/bad-times-show.webp", "collection": "Cinematic", "tone": "rose", "legacySlugs": ["badtimes-ai"], "localDemo": { "sourceFile": "BadTimes.mp4", "posterSeconds": 1 }, "showFile": "BadTimes.mp4" },
    "title": {
      "en": "BadTimes AI",
      "es": "BadTimes AI",
      "de": "BadTimes AI",
      "it": "BadTimes AI"
    },
    "model": "wan3.0-video",
    "prompt": "The uploaded reference image does not have to depict a human.\n\nThe main subject may be a real person, pet, animal, cartoon character, anime character, game character, toy, fictional character, or another recognizable subject.\n\nUse the uploaded subject as the main character of the generated video.\n\nPreserve the subject's original identity, species, facial features, body shape, proportions, fur, markings, colors, clothing, accessories, and visual style whenever applicable.\n\nDo not automatically transform animals, pets, toys, or fictional characters into realistic humans.\n\nAdapt the scene, actions, gestures, and movements naturally to the uploaded subject's anatomy, physical characteristics, and visual style.\n\nFor actions that cannot naturally be performed by the subject, use playful, stylized, or animated interpretations while preserving the subject's recognizable appearance.\n\nThe uploaded subject must remain visually consistent throughout the video.\n\nDo not replace the uploaded subject with an unrelated human or another character.\n\nCreate a new, continuous vertical dance performance featuring the subject in the reference image.\n\nUse the reference video only as choreography, timing, body motion, framing, and camera guidance.\n\nRecreate the dance movement sequence and rhythm as closely as possible while preserving the uploaded subject's recognizable facial features (or equivalent distinguishing features), hairstyle (or fur/markings/design), body proportions, clothing (or costume), and overall appearance.\n\nKeep one consistent performer throughout the complete video. Maintain natural anatomy (species-appropriate), stable hands (or paws/appendages), coherent clothing, realistic lighting, and smooth motion.\n\nDo not paste a face onto the reference performer, do not show a transformation, and do not reuse the reference performer's identity.\n\nKeep the result as one uninterrupted dance performance. Do not add text, subtitles, logos, watermarks, narration, or unrelated people.",
    "durationSeconds": [
      15
    ],
    "resolutions": [
      "480P",
      "720P",
      "1080P"
    ],
    "aspectRatios": [
      "9:16"
    ],
    "audio": true,
    "promptExtend": false,
    "referenceByDuration": {
      "15": "badtimes/original-15s.mp4"
    },
    "provider": "nanoapi",
    "generationMode": "reference-edit",
    "maxPhotos": 1,
    "trustedReferenceUrlPrefixes": []
  },
  {
    "id": "ai-arrest-ai",
    "display": {
      "order": 8,
      "publishedAt": "2026-11-02T20:37:54+08:00",
      "updatedAt": "2026-11-02T12:50:00+08:00",
      "title": "AI Arrest",
      "pageTitle": "AI Arrest Prank Video Generator",
      "seoTitle": "AI Arrest Video Generator | FaceOnTrend",
      "seoDescription": "Turn one photo into an 8-second AI arrest prank video in 480P, 720P, or 1080P and 9:16. Star in a cinematic dusk-lit police arrest scene. Preview first.",
      "shortTitle": "AA",
      "category": "Arrest prank",
      "description": "A photo-to-video arrest prank remake with the subject walked toward the camera at dusk.",
      "posterUrl": "/posters/ai-arrest-ai.webp",
      "collection": "Comedy",
      "tone": "amber",
      "publicPage": true,
      "showFile": "AIArrest.mp4"
    },
    "title": { "en": "AI Arrest", "es": "AI Arrest", "de": "AI Arrest", "it": "AI Arrest" },
    "model": "wan3.0-video",
    "prompt": "Create a new cinematic, fictional police arrest scene inspired by Video 1.\n\nThe main subject is the recognizable character or creature shown in Image 1. The subject may be a human, pet, animal, cartoon character, game character, animated figure, toy, or other fictional character.\n\nMake the subject from Image 1 the clear central character throughout the entire video.\n\nUse Video 1 as the creative reference for the overall arrest scenario, staging, pacing, dramatic atmosphere, body movements, reactions, camera angles, and cinematic style.\n\nPreserve the subject's original appearance, species, anatomy, proportions, facial features, fur, markings, colors, clothing, accessories, and visual style whenever applicable.\n\nDo not transform pets, animals, or fictional characters into realistic humans. Adapt the actions naturally to the uploaded subject's anatomy and movement style.\n\nThis is a fictional, staged, non-violent police scene with authorized adult-style performance only. The video must show a complete arrest-to-police-car sequence.\n\nMANDATORY 8-SECOND ACTION FLOW:\n\n0:00–0:02 — The Arrest\nTwo police officers approach and detain the main subject in a clearly staged fictional arrest scene at dusk. The police car should already be visible nearby. Keep the uploaded subject clearly recognizable.\n\n0:02–0:05 — Escort to the Police Car\nThe officers guide the main subject toward the rear passenger door of the police car. Show clear forward movement toward the car, matching the dramatic energy and visual rhythm inspired by Video 1.\n\n0:05–0:06 — Entering the Police Car\nOne officer opens or holds the rear passenger door. The main subject visibly steps, climbs, hops, or moves into the rear seat of the police car in a way that fits the subject's body type and anatomy.\n\n0:06–0:08 — Inside the Police Car\nThe final moments must clearly show the subject inside the rear passenger area of the police vehicle, with the arrest sequence visibly completed.\n\nPRIORITIES:\n1. The uploaded subject must remain the central and recognizable main character.\n2. The police car must be clearly visible.\n3. The full sequence must include arrest, escort, and entering the police car.\n4. The subject must visibly end up inside the police car before the video finished.\n5. Preserve cinematic continuity, dusk lighting, and dramatic camera style.\n\nFor pets and animals, create a gentle, playful, harmless fictional arrest scene with no distress. For animated or fictional characters, preserve their original character design and visual style.\n\nNo physical harm, no blood, no weapons, no sexual content, no humiliation, no unnecessary background characters, no identity drift, no distorted anatomy, no text, no subtitles, and no watermark.",
    "durationSeconds": [8],
    "resolutions": ["480P", "720P", "1080P"],
    "aspectRatios": ["9:16"],
    "audio": true,
    "promptExtend": false,
    "referenceByDuration": { "8": "AIArrest/AIArrest-8s.mp4" },
    "trustedReferenceUrlPrefixes": [],
    "provider": "nanoapi",
    "generationMode": "reference-edit",
    "maxPhotos": 1
  },
  {
    "id": "dime-dime-baby-ai",
    "display": {
      "order": 9,
      "publishedAt": "2026-11-02T20:37:54+08:00",
      "updatedAt": "2026-11-02T12:50:00+08:00",
      "title": "Dime Dime Baby",
      "pageTitle": "Dime Dime Baby AI Video Generator",
      "seoTitle": "Dime Dime Baby AI Video Generator | FaceOnTrend",
      "seoDescription": "Turn one front-facing photo into a 9-second Dime Dime Baby dance walk. Preview the performance and create a vertical video in 480P, 720P or 1080P.",
      "shortTitle": "DDB",
      "category": "Photo-to-dance",
      "description": "A vertical remake of the Dime Dime Baby walk from one front-facing adult photo.",
      "posterUrl": "/posters/dime-dime-baby-ai-v2.webp",
      "collection": "Dance & music",
      "tone": "amber",
      "publicPage": true,
      "showFile": "dime.mp4"
    },
    "title": { "en": "Dime Dime Baby", "es": "Dime Dime Baby", "de": "Dime Dime Baby", "it": "Dime Dime Baby" },
    "model": "wan3.0-video",
    "prompt": "Create a new energetic dance performance inspired by Video 1.\n\nThe main dancer is the recognizable subject shown in Image 1. The subject may be a human, pet, animal, cartoon character, game character, animated figure, toy, or other fictional character.\n\nMake the subject from Image 1 the central dancing performer throughout the generated video.\n\nUse Video 1 as the creative reference for the dance choreography, rhythm, gestures, movement timing, camera angles, pacing, and performance atmosphere.\n\nRecreate the recognizable dance style and energy while adapting the choreography naturally to the uploaded subject's anatomy and physical abilities.\n\nIf the subject is a dog, cat, or another animal, create playful, expressive movements suitable for that animal. If the subject is an animated character or toy, preserve its original character design and allow natural animated movement.\n\nPreserve the subject's defining appearance, species, facial features, fur patterns, colors, body proportions, outfit, and distinctive accessories when applicable.\n\nKeep the same recognizable subject throughout the entire dance performance.\n\nSmooth rhythmic movement, expressive performance, dynamic camera work, and consistent visual style.\n\nNo additional dancers, no unrelated characters, no unwanted species transformation, no distorted anatomy, no text, no subtitles, and no watermark.",
    "durationSeconds": [9],
    "resolutions": ["480P", "720P", "1080P"],
    "aspectRatios": ["9:16"],
    "audio": true,
    "promptExtend": false,
    "referenceByDuration": { "9": "dime-dime-baby/reference-9s.mp4" },
    "provider": "nanoapi",
    "generationMode": "reference-edit",
    "maxPhotos": 1,
    "trustedReferenceUrlPrefixes": []
  },
  {
    "id": "gemini-rain-couple-ai",
    "display": {
      "order": 10,
      "publishedAt": "2026-11-02T20:37:54+08:00",
      "updatedAt": "2026-11-02T12:50:00+08:00",
      "title": "Gemini Rain Couple",
      "pageTitle": "Gemini Rain Couple AI Video Generator",
      "seoTitle": "Gemini Rain Couple AI Video Generator | FaceOnTrend",
      "seoDescription": "Upload two authorized photos for a 5-second cinematic rain-night interaction in 480P, 720P, or 1080P and 9:16. Non-human subjects receive a friendly companionship scene.",
      "shortTitle": "GRC",
      "category": "Romantic rain",
      "description": "Two consented adult photos become a vertical night-rain run and embrace remake.",
      "posterUrl": "/posters/gemini-rain-couple-ai.webp",
      "collection": "Cinematic",
      "tone": "cyan",
      "publicPage": false,
      "showFile": "couple.mp4"
    },
    "title": { "en": "Gemini Rain Couple", "es": "Gemini Rain Couple", "de": "Gemini Rain Couple", "it": "Gemini Rain Couple" },
    "model": "wan3.0-video",
    "prompt": "Create a beautiful cinematic rainy-night scene featuring the two authorized subjects shown in Image 1 and Image 2.\n\nUse Video 1 exclusively as a guide for the scene layout, camera movement, lighting, pacing, and the 5-second sequence timing. The visual appearance of both subjects must come only from Image 1 and Image 2; do not copy Video 1's characters or footage.\n\nEach uploaded subject may be a human, pet, animal, cartoon character, game character, animated figure, or fictional character. The subjects from Image 1 and Image 2 must remain the two central characters throughout the generated video.\n\nIf both subjects are consenting adult humans, portray them as a romantic couple sharing a gentle embrace, affectionate glances, and a natural emotional moment.\n\nIf either subject is not human, create a warm, friendly, family-safe companionship scene instead. Show the two subjects walking together, sitting side by side, enjoying the rainfall, or sheltering together, with actions adapted naturally to their anatomy and visual style.\n\nSet the scene on a beautiful city street at night under realistic falling rain. Use deep blue and cyan lighting, warm golden streetlights, reflective wet surfaces, realistic raindrops, and soft cinematic background bokeh.\n\nPreserve each subject's recognizable appearance, species, facial features or equivalent identifying details, fur patterns, body proportions, colors, clothing, and distinctive features when applicable. Do not transform a non-human subject into a realistic human.\n\nMaintain exactly two central subjects with consistent appearances throughout the video. Use smooth cinematic camera movement, natural interactions, expressive emotion, and coherent visual continuity.\n\nNo additional characters, no unsafe or inappropriate interaction, no unwanted species transformation, no identity mixing, no distorted anatomy, no text, no subtitles, and no watermark.",
    "durationSeconds": [5],
    "resolutions": ["480P", "720P", "1080P"],
    "aspectRatios": ["9:16"],
    "audio": true,
    "promptExtend": false,
    "referenceByDuration": { "5": "GeminiRainCouple/couple.mp4" },
    "trustedReferenceUrlPrefixes": [],
    "provider": "nanoapi",
    "generationMode": "reference-edit",
    "minPhotos": 2,
    "maxPhotos": 2
  },
  {
    "id": "coffee-making-ai",
    "display": {
      "order": 11,
      "publishedAt": "2026-11-02T20:37:54+08:00",
      "updatedAt": "2026-11-01T22:31:07+08:00",
      "title": "Coffee Making AI",
      "pageTitle": "Coffee Making AI Video Generator",
      "seoTitle": "Coffee Making AI Video Generator | FaceOnTrend",
      "seoDescription": "Create a 15-second Coffee Making AI video from two photos. Recreate the kitchen meme with your characters in 480P, 720P, or 1080P. No signup for One-Time Pass.",
      "shortTitle": "CM",
      "category": "Coffee-making meme",
      "description": "Two photos become Character A and Character B in a vertical kitchen coffee-making meme.",
      "collection": "Comedy",
      "tone": "amber",
      "publicPage": true,
      "posterUrl": "/posters/coffee-making-ai.webp",
      "showFile": "CoffeeMakingAI.mp4"
    },
    "title": { "en": "Coffee Making AI", "es": "Coffee Making AI", "de": "Coffee Making AI", "it": "Coffee Making AI" },
    "model": "wan3.0-video",
    "prompt": "Create a brand-new vertical 9:16 coffee-making meme video featuring exactly two characters from the uploaded reference images.\n\nCHARACTER ASSIGNMENTS\n\nImage 1 defines Character A, positioned on the LEFT.\n\nImage 2 defines Character B, positioned on the RIGHT.\n\nThe final video must feature exactly these two characters throughout the entire sequence.\n\nAll character appearances must be derived exclusively from Image 1 and Image 2.\n\nPreserve each character's recognizable facial features, hairstyle, skin tone, body proportions, clothing, colors, and distinctive visual details.\n\nMaintain consistent appearances from beginning to end.\n\nCharacter A and Character B must remain distinct, recognizable, and correctly assigned to their respective positions.\n\nREFERENCE VIDEO — ACTION AND SCENE GUIDANCE\n\nUse Video 1 exclusively as a guide for:\n\n- Kitchen layout and atmosphere\n- Camera position and framing\n- Character positions and movements\n- Coffee-making choreography\n- Action sequence and timing\n- Coffee tools and their placement\n- Natural comedic rhythm\n\nCreate a fresh performance featuring the two uploaded characters.\n\nThe visual appearances of all characters must come exclusively from the uploaded images, not from Video 1.\n\nVideo 1 provides environmental and movement guidance only.\n\nEvery visible character in the completed video must correspond to Character A or Character B.\n\nSCENE AND ACTIONS\n\nThe scene takes place in a warm residential kitchen with wooden cabinets, natural indoor lighting, and a light stone countertop.\n\nBoth characters stand side by side behind the counter.\n\nA bright red rounded coffee mug is prominently positioned on the countertop.\n\nCharacter A — LEFT\n\nCharacter A holds a stainless-steel electric kettle and carefully pours water into the red mug.\n\nThe movement is deliberate, slightly awkward, and naturally humorous.\n\nCharacter B — RIGHT\n\nCharacter B holds a small glass coffee container and a metal spoon.\n\nCharacter B scoops dark coffee powder and carefully adds it toward the mug while Character A handles the kettle.\n\nBoth characters remain focused on preparing coffee, creating the serious-but-funny atmosphere of the original meme format.\n\nFollow the action order and timing demonstrated in Video 1 as closely as possible.\n\nSUPPORT FOR DIFFERENT SUBJECTS\n\nThe uploaded characters may be consenting adults, pets, animals, illustrated characters, animated figures, toys, or fictional characters that the user is authorized to use.\n\nPreserve each subject's original species, anatomy, markings, clothing, proportions, and visual style.\n\nAdapt the coffee-making gestures naturally to each subject's physical characteristics.\n\nA dog remains a dog. A cat remains a cat. An animated character retains its original visual style.\n\nCAMERA AND VISUAL STYLE\n\nVertical 9:16 composition.\n\nMostly stationary camera with subtle natural handheld movement.\n\nMedium framing showing both characters and the countertop.\n\nRealistic kitchen lighting and materials.\n\nNatural, recognizable character appearances.\n\nConsistent character placement throughout the scene.\n\nSimple, continuous action with minimal camera movement.\n\nLighthearted, slightly awkward comedic timing.\n\nVISUAL CONSISTENCY\n\nMaintain exactly two main characters from beginning to end.\n\nKeep Character A on the left and Character B on the right.\n\nMaintain stable appearances, body proportions, clothing, and distinguishing features.\n\nKeep the red mug, kettle, glass container, and spoon consistent.\n\nEnsure natural movement, coherent interactions, and smooth visual continuity.\n\nAll visible participants must correspond to the two uploaded reference images.\n\nNo additional characters, background participants, or unrelated figures.\n\nNo unexpected changes in character appearance or environment.\n\nNo duplicated characters or disappearing objects.\n\nNo text, subtitles, logos, or watermarks.\n\nUse natural kitchen ambience without background music.",
    "durationSeconds": [15],
    "resolutions": ["480P", "720P", "1080P"],
    "aspectRatios": ["9:16"],
    "audio": false,
    "promptExtend": false,
    "referenceByDuration": { "15": "CoffeeMakingAI/CoffeeMakingAIreference.mp4" },
    "trustedReferenceUrlPrefixes": [],
    "provider": "nanoapi",
    "generationMode": "reference-edit",
    "minPhotos": 2,
    "maxPhotos": 2
  },
  // Genjutsu motion_control keeps `prompt` empty. Poster still optional.
  // Show + reference wired from R2 (note filename spelling `refence`).
  // Generation becomes available when the provider and media readiness checks pass.
  {
    "id": "jisoo-addicted-dance-ai",
    "display": {
      "order": 12,
      "publishedAt": "2026-11-03T22:58:23+08:00",
      "updatedAt": "2026-11-03T22:00:00+08:00",
      "title": "Jisoo Addicted Dance",
      "pageTitle": "Jisoo Addicted Dance AI Video Generator",
      "seoTitle": "Jisoo Addicted Dance AI Video Generator | FaceOnTrend",
      "seoDescription": "Create the viral Jisoo Addicted Dance AI video from your photos. Upload your photos and recreate the Jisoo and Rosé ADDICTED dance in a few clicks.",
      "heroDescription": "Upload your photos and recreate the viral Jisoo Addicted Dance. Turn yourself and, if you choose, a friend into the dancers from the ADDICTED trend.",
      "shortTitle": "JA",
      "category": "Hallway dance",
      "description": "One or two photos become a 15- or 23-second vertical hallway dance duet.",
      "collection": "Dance & music",
      "tone": "rose",
      "publicPage": true,
      "posterUrl": "/posters/jisoo-addicted-dance-7822c2bc.webp",
      "showFile": "JisooAddictedDance.mp4"
    },
    "title": {
      "en": "Jisoo Addicted Dance",
      "es": "Jisoo Addicted Dance",
      "de": "Jisoo Addicted Dance",
      "it": "Jisoo Addicted Dance"
    },
    "model": "wan3.0-video",
    "prompt": "The subject in @Image1 is Dancer 1, the black-haired female character in @Video1. The subject in @Image2 is Dancer 2, the blonde-haired female character in @Video1.",
    "durationSeconds": [15, 23],
    "resolutions": ["480P", "720P", "1080P"],
    "aspectRatios": ["9:16"],
    "audio": true,
    "promptExtend": false,
    "referenceByDuration": {
      "15": "JisooAddictedDance/JisooAddictedDancerefence.mp4",
      "23": "JisooAddictedDance/JisooAddictedDancerefence23s.mp4"
    },
    "trustedReferenceUrlPrefixes": [],
    "provider": "nanoapi",
    "generationMode": "reference-edit",
    "minPhotos": 1,
    "maxPhotos": 2
  },
  // Genjutsu motion_control uses a short prompt to map the two uploaded
  // subjects to their corresponding roles in the reference video.
  // Show + reference wired from R2 (note filename spelling `refence`).
  // Generation becomes available when the provider and media readiness checks pass.
  {
    "id": "first-time-in-a-fancy-cafe-ai",
    "display": {
      "order": 13,
      "publishedAt": "2026-11-03T22:58:23+08:00",
      "updatedAt": "2026-11-03T21:15:00+08:00",
      "title": "Fancy Cafe",
      "pageTitle": "First Time in a Fancy Cafe AI Video Generator",
      "seoTitle": "First Time in a Fancy Cafe AI Video Generator | FaceOnTrend",
      "seoDescription": "Create the viral First Time in a Fancy Cafe AI video. Upload one or two photos to recreate the popular cafe trend—no prompt or video editing required.",
      "shortTitle": "FC",
      "category": "Cafe comedy",
      "description": "One or two photos become a 21-second fancy-cafe seating mix-up.",
      "collection": "Comedy",
      "tone": "amber",
      "publicPage": true,
      "posterUrl": "/posters/first-time-in-a-fancy-cafe-ai.webp",
      "showFile": "FirstTimeinaFancyCafe.mp4"
    },
    "title": {
      "en": "First Time in a Fancy Cafe",
      "es": "First Time in a Fancy Cafe",
      "de": "First Time in a Fancy Cafe",
      "it": "First Time in a Fancy Cafe"
    },
    "model": "wan3.0-video",
    "prompt": "The subject in @Image1 is the character on the table in @Video1. The subject in @Image2 is the character who walks into the scene in @Video1.",
    "durationSeconds": [21],
    "resolutions": ["480P", "720P", "1080P"],
    "aspectRatios": ["9:16"],
    "audio": true,
    "promptExtend": false,
    "referenceByDuration": {
      "21": "FirstTimeinaFancyCafe/FirstTimeinaFancyCaferefence.mp4"
    },
    "trustedReferenceUrlPrefixes": [],
    "provider": "nanoapi",
    "generationMode": "reference-edit",
    "minPhotos": 1,
    "maxPhotos": 2
  },
  {
    id: "end-of-watch-ai",
    display: {
      order: 14,
      publishedAt: "2026-11-04T17:35:00+08:00",
      updatedAt: "2026-11-04T17:35:00+08:00",
      title: "End of Watch AI",
      pageTitle: "End of Watch AI Video Generator",
      seoTitle: "End of Watch AI Video Generator | FaceOnTrend",
      seoDescription: "Create an End of Watch AI locker room video from two photos. Follow the reference scene with a 9-second output in 480P, 720P, or 1080P on FaceOnTrend.",
      shortTitle: "EW",
      category: "Locker room scene",
      description: "Two photos bring your subjects into the End of Watch locker room scene.",
      collection: "Cinematic",
      tone: "slate",
      posterUrl: "/posters/end-of-watch-ai.webp",
      showFile: "endofwatch.mp4",
      legacySlugs: ["endofwatch"],
    },
    title: { en: "End of Watch", es: "End of Watch", de: "End of Watch", it: "End of Watch" },
    model: "wan3.0-video",
    provider: "nanoapi",
    prompt: "The subject in @Image1 performs the actions of the bald character in @Video1. The subject in @Image2 is the other character in @Video1. Follow the reference video's actions, camera movement, and scene timing.",
    durationSeconds: [9],
    resolutions: ["480P", "720P", "1080P"],
    aspectRatios: ["16:9"],
    audio: true,
    promptExtend: false,
    referenceByDuration: { 9: "endofwatch/endofwatchreference.mp4" },
    trustedReferenceUrlPrefixes: [],
    generationMode: "reference-edit",
    minPhotos: 2,
    maxPhotos: 2,
  },
  {
    id: "chipmunks-dance-ai",
    display: {
      order: 15,
      publishedAt: "2026-11-04T21:03:00+08:00",
      updatedAt: "2026-11-04T21:03:00+08:00",
      title: "Chipmunks Dance AI",
      pageTitle: "Chipmunks Dance AI Video Generator",
      seoTitle: "Chipmunks Dance AI Video Generator | FaceOnTrend",
      seoDescription: "Create a Chipmunks Dance AI video from three photos. Assign Center, Left and Right, add an optional background, and choose a 10- or 20-second dance.",
      shortTitle: "CD",
      category: "Trio dance",
      description: "Your three subjects perform the Chipmunks Dance, with an optional background of your choice.",
      collection: "Dance & music",
      tone: "rose",
      posterUrl: "/posters/chipmunks-dance-ai.webp",
      showFile: "ChipmunksDance.mp4",
    },
    title: { en: "Chipmunks Dance", es: "Chipmunks Dance", de: "Chipmunks Dance", it: "Chipmunks Dance" },
    model: "wan3.0-video",
    provider: "nanoapi",
    prompt: "Create a new dance video with the subjects from the uploaded photos. @Image1 is the dancer at the center in the first frame of @Video1. @Image2 is the dancer on the left in the first frame, as seen by the viewer. @Image3 is the dancer on the right in the first frame, as seen by the viewer. Each subject performs the corresponding reference dancer's choreography, turns, footwork, and movements throughout the video. Keep each subject's recognizable appearance and outfit consistent as the dancers move and change positions. Follow the reference video's timing and camera framing. Exactly three dancers perform; the starting position determines each role, even when their positions change later.",
    durationSeconds: [10, 20],
    resolutions: ["480P", "720P", "1080P"],
    aspectRatios: ["9:16"],
    audio: true,
    promptExtend: false,
    referenceByDuration: {
      10: "ChipmunksDance/ChipmunksDancerefence10s.mp4",
      20: "ChipmunksDance/ChipmunksDancerefence20s.mp4",
    },
    trustedReferenceUrlPrefixes: [],
    generationMode: "reference-edit",
    minPhotos: 3,
    maxPhotos: 4,
  },
  {
    id: "flamingo-float-ai",
    display: {
      order: 16,
      publishedAt: "2026-11-04T22:06:00+08:00",
      updatedAt: "2026-11-04T22:06:00+08:00",
      title: "Flamingo Float AI",
      pageTitle: "Flamingo Float AI Trend Video Generator",
      seoTitle: "Flamingo Float AI Video Generator | FaceOnTrend",
      seoDescription: "Create the Flamingo Float AI trend from one photo. Generate an 8-second pink flamingo infinity-pool video in 480P, 720P, or 1080P—no prompt needed.",
      shortTitle: "FF",
      category: "Rooftop pool scene",
      description: "Create your take on the pink flamingo infinity-pool trend from one photo.",
      collection: "Cinematic",
      tone: "rose",
      posterUrl: "/posters/flamingo-float-ai.webp",
      showFile: "FlamingoFloat.mp4",
    },
    title: { en: "Flamingo Float", es: "Flamingo Float", de: "Flamingo Float", it: "Flamingo Float" },
    model: "wan3.0-video",
    provider: "nanoapi",
    prompt: "Create a new cinematic video featuring the subject from @Image1 relaxing on the pink flamingo pool float. Follow @Video1 for the rooftop infinity-pool setting, city skyline, pose, movement, camera framing, and timing. Preserve the subject's recognizable appearance, outfit or markings, species, anatomy, and visual style. A pet, animal, or illustrated character keeps its own form. Keep one main subject and maintain consistent appearances throughout.",
    durationSeconds: [8],
    resolutions: ["480P", "720P", "1080P"],
    aspectRatios: ["9:16"],
    audio: true,
    promptExtend: false,
    referenceByDuration: { 8: "FlamingoFloat/FlamingoFloatrefence.mp4" },
    trustedReferenceUrlPrefixes: [],
    generationMode: "reference-edit",
    minPhotos: 1,
    maxPhotos: 1,
  },
  {
    id: "58th-floor-ai",
    display: {
      order: 17,
      publishedAt: "2026-11-05T12:00:00+08:00",
      updatedAt: "2026-11-05T12:00:00+08:00",
      title: "58th Floor AI",
      pageTitle: "58th Floor AI Video Generator",
      seoTitle: "58th Floor AI Video Generator | FaceOnTrend",
      seoDescription: "Create a 58th Floor AI video from two photos. Bring your duo into the teal studio with a hanging mic for a 15-second clip in 480P, 720P, or 1080P.",
      shortTitle: "58",
      category: "Studio rap duo",
      description: "Two photos, a teal studio and one hanging mic: create your 58th Floor duo performance.",
      collection: "Dance & music",
      tone: "slate",
      posterUrl: "/posters/58th-floor-ai.webp",
      showFile: "58floor.mp4",
    },
    title: { en: "58th Floor", es: "58th Floor", de: "58th Floor", it: "58th Floor" },
    model: "wan3.0-video",
    provider: "nanoapi",
    prompt: "Create a new studio performance video with the subjects from the uploaded photos. @Image1 performs the role on the left in the opening frame of @Video1. @Image2 performs the role on the right in the opening frame. Positions are as seen by the viewer. Keep these roles consistent through all camera cuts and close-ups. Follow the reference video's performance, gestures, teal studio, hanging microphone, camera framing, and timing. Preserve each subject's recognizable appearance, outfit or markings, species, and anatomy. A pet, animal, or illustrated character keeps its own form.",
    durationSeconds: [15],
    resolutions: ["480P", "720P", "1080P"],
    aspectRatios: ["16:9"],
    audio: true,
    promptExtend: false,
    referenceByDuration: { 15: "58floor/58floorrefence.mp4" },
    trustedReferenceUrlPrefixes: [],
    generationMode: "reference-edit",
    minPhotos: 2,
    maxPhotos: 2,
  },
  {
    id: "2027-new-year-ai-trend",
    display: {
      order: 18,
      publishedAt: "2026-11-05T16:20:15+08:00",
      updatedAt: "2026-11-05T16:20:15+08:00",
      title: "2027 New Year AI",
      pageTitle: "2027 New Year AI Trend Video Generator",
      seoTitle: "2027 New Year AI Video Generator | FaceOnTrend",
      seoDescription: "Create the 2027 New Year AI trend from one photo. Climb giant 2027 numbers on a mountain at sunset in a 4-second vertical video with Seedance 2.5.",
      shortTitle: "2027",
      category: "Mountain celebration",
      description: "Your photo becomes a mountain-top celebration on giant 2027 numbers at sunset.",
      collection: "Cinematic",
      tone: "amber",
      posterUrl: "/posters/2027-new-year-ai-trend.webp",
      showFile: "epicmountain2027.mp4",
    },
    title: { en: "2027 New Year", es: "2027 New Year", de: "2027 New Year", it: "2027 New Year" },
    model: "wan3.0-video",
    provider: "nanoapi",
    nanoApiModel: "seedance-2.5",
    prompt: `Use the subject from @Image1 as the single main subject performing the mountain actions throughout both shots, retaining their recognizable appearance. The following is the configured scene script:

Creating the 2027 Mountain Trend
The video showcases a viral visual effect of people standing atop giant 3D '2027' typography on a mountain peak

Format: 9:16,4s
Look: Live action combined with 3D CGI typography in natural mountain landscape, transitioning into top-down screencast footage.
Lighting: Golden hour sunlight in the visual effect shots, soft neutral interior lighting in the phone tutorial.
Camera: Dramatic dynamic pull-out zoom shots followed by an overhead static phone framing.
Mood: Triumphant, celebratory, instructive.
Audio: Catchy mid-tempo electronic pop beat. / French female voiceover providing step-by-step tutorial instructions. / Digital stylus tap sounds.

Master prompt (Any model):
A celebratory cinematic sequence begins with a young woman in a white hooded puffer jacket climbing over the ledge of massive 3D text. The camera rapidly zooms out to reveal her standing triumphantly with outstretched arms atop giant white '2027' numerals situated on a rugged mountain peak during sunset.

Shot by shot:
1. 0:00 to 0:02, close-up: Close-up of a young woman with long brown hair wearing a white winter jacket with faux fur trim and beige gloves, struggling and pulling herself up onto the edge of a giant white block letter, golden hour sky behind her.
2. 0:02 to 0:04, extreme wide shot: Extreme wide shot pulling back fast, a young woman in white winter clothes standing triumphant with arms outstretched on top of massive white 3D '2027' numbers resting on a rocky mountain summit, sunset horizon and distant peaks, photorealistic CGI blending.


Negative prompt: blurry, low resolution, warped hands, distorted text, glitchy transition, shaky handheld, oversaturated.`,
    durationSeconds: [4],
    resolutions: ["480P", "720P", "1080P"],
    aspectRatios: OUTPUT_ASPECT_RATIOS,
    audio: true,
    promptExtend: false,
    referenceByDuration: {},
    trustedReferenceUrlPrefixes: [],
    generationMode: "image-scene",
    minPhotos: 1,
    maxPhotos: 1,
  },
  {
    id: "hop-hop-hop-ai",
    display: {
      order: 19,
      publishedAt: "2026-11-06T12:35:05+08:00",
      updatedAt: "2026-11-06T12:35:05+08:00",
      title: "Hop Hop Hop AI",
      pageTitle: "Hop Hop Hop AI Video Generator",
      seoTitle: "Hop Hop Hop AI Video Generator | FaceOnTrend",
      seoDescription: "Create a Hop Hop Hop AI video from two photos. Recreate the hops, playful palm squish and role swap in an 8-second clip at 480P, 720P or 1080P.",
      heroDescription: "Turn two photos into the Hop Hop Hop dance: playful hops, a palm squish and a role swap. Create your duo video directly in the browser.",
      shortTitle: "HHH",
      category: "Duo dance trend",
      description: "Two photos, playful hops and a palm squish: take turns in the Hop Hop Hop duo dance.",
      collection: "Dance & music",
      tone: "violet",
      posterUrl: "/posters/hop-hop-hop-ai.webp",
      showFile: "hophophop.mp4",
    },
    title: { en: "Hop Hop Hop", es: "Hop Hop Hop", de: "Hop Hop Hop", it: "Hop Hop Hop" },
    model: "wan3.0-video",
    provider: "nanoapi",
    prompt: "Create a new playful duo dance video with the subjects from the uploaded photos. @Image1 follows the performer nearest the camera in the opening frame of @Video1. @Image2 follows the performer farther back in the opening frame. Keep these photo-to-role assignments consistent when the performers exchange positions. Follow @Video1 for the hops, flat-palm gesture, playful crouching illusion, position exchange, room setting, camera framing and timing. Preserve each subject's recognizable appearance, outfit or markings, species and anatomy. A pet, animal or illustrated character keeps its own form. The palm gesture is a playful forced-perspective illusion without physical injury.",
    durationSeconds: [8],
    resolutions: ["480P", "720P", "1080P"],
    aspectRatios: ["9:16"],
    audio: true,
    promptExtend: false,
    referenceByDuration: { 8: "hophophop/hophophopreference.mp4" },
    trustedReferenceUrlPrefixes: [],
    generationMode: "reference-edit",
    minPhotos: 2,
    maxPhotos: 2,
  },
  {
    id: "first-time-at-a-fancy-restaurant-ai",
    display: {
      order: 20,
      publishedAt: "2026-11-06T15:37:09+08:00",
      updatedAt: "2026-11-06T15:37:09+08:00",
      title: "Fancy Restaurant",
      pageTitle: "First Time at a Fancy Restaurant AI Video Generator",
      seoTitle: "First Time at a Fancy Restaurant AI Video | FaceOnTrend",
      seoDescription: "Create the First Time at a Fancy Restaurant AI video from one photo. Recreate the hanging-tap mix-up in a 13-second clip at 480P, 720P or 1080P.",
      heroDescription: "Create the First Time at a Fancy Restaurant AI video. Upload one photo to recreate the awkward hanging-tap moment—no prompt or video editing required.",
      shortTitle: "FR",
      category: "Restaurant comedy",
      description: "One photo becomes an awkward first encounter with a fancy restaurant's hanging tap.",
      collection: "Comedy",
      tone: "amber",
      posterUrl: "/posters/first-time-at-a-fancy-restaurant-ai.webp",
      showFile: "FirstTimeataFancyRestaurant.mp4",
    },
    title: { en: "First Time at a Fancy Restaurant", es: "First Time at a Fancy Restaurant", de: "First Time at a Fancy Restaurant", it: "First Time at a Fancy Restaurant" },
    model: "wan3.0-video",
    provider: "nanoapi",
    prompt: "Create a new restaurant comedy video with the subject from @Image1 as the main guest in @Video1. Follow the reference guest's attempts to operate the hanging tap and wash their hands at the stone basin, including the hand gestures, posture, puzzled reactions and scene timing. Keep the restaurant washroom, hanging fixtures, lighting, camera framing and movement consistent with the reference. The mirror reflection belongs to the same uploaded subject, not a second character. Preserve the subject's recognizable appearance, outfit or markings, species and anatomy. A pet, animal or illustrated character keeps its own form.",
    durationSeconds: [13],
    resolutions: ["480P", "720P", "1080P"],
    aspectRatios: ["9:16"],
    audio: true,
    promptExtend: false,
    referenceByDuration: { 13: "FirstTimeataFancyRestaurant/FirstTimeataFancyRestaurantreference.mp4" },
    trustedReferenceUrlPrefixes: [],
    generationMode: "reference-edit",
    minPhotos: 1,
    maxPhotos: 1,
  },
  {
    id: "money-flex-ai",
    display: {
      order: 21,
      publishedAt: "2026-11-06T16:12:17+08:00",
      updatedAt: "2026-11-06T16:12:17+08:00",
      title: "Money Flex AI",
      pageTitle: "Money Flex AI Video Generator",
      seoTitle: "Money Flex AI Video Generator | FaceOnTrend",
      seoDescription: "Create a Money Flex AI video with a Wealth Cash look from one photo. Recreate the cash-chain toss and banknote fan in a 15-second vertical clip.",
      heroDescription: "Turn one photo into the Money Flex trend: a chain of cash bundles, a playful toss and a fan of bills. Create your 15-second video in the browser.",
      shortTitle: "MF",
      category: "Cash flex meme",
      description: "One photo becomes a playful cash-chain toss and banknote-fan video.",
      collection: "Comedy",
      tone: "amber",
      posterUrl: "/posters/money-flex-ai.webp",
      showFile: "MoneyFlex.mp4",
    },
    title: { en: "Money Flex", es: "Money Flex", de: "Money Flex", it: "Money Flex" },
    model: "wan3.0-video",
    provider: "nanoapi",
    prompt: "Create a new playful Money Flex video featuring the subject from @Image1 as the single main performer in @Video1. Follow the reference sequence: hold and display the long chain of cash bundles, bring it toward the camera, toss it forward, open a bundle and spread the bills into a wide fan near the face. Follow the reference room, low fixed-camera perspective, gestures, framing and timing. Preserve the uploaded subject's recognizable appearance, outfit or markings, species and anatomy consistently throughout. A pet, animal or illustrated character keeps its own form, with the movements adapted naturally to its anatomy. Keep the cash display as a playful visual effect.",
    durationSeconds: [15],
    resolutions: ["480P", "720P", "1080P"],
    aspectRatios: ["9:16"],
    audio: true,
    promptExtend: false,
    referenceByDuration: { 15: "MoneyFlex/MoneyFlexreference.mp4" },
    trustedReferenceUrlPrefixes: [],
    generationMode: "reference-edit",
    minPhotos: 1,
    maxPhotos: 1,
  },
{
  "id": "bicep-heart-ai",
  "display": {
    "order": 22,
    "publishedAt": "2026-11-07T14:27:51+08:00",
    "updatedAt": "2026-11-07T14:27:51+08:00",
    "title": "Bicep Heart AI",
    "pageTitle": "Bicep Heart AI Video Generator",
    "seoTitle": "Bicep Heart AI Video Generator | FaceOnTrend",
    "seoDescription": "Create a Bicep Heart AI video from one photo. Follow the flex-and-heart pose in a 7-second vertical clip, with 480P, 720P and 1080P options.",
    "heroDescription": "Turn one photo into the Bicep Heart trend. Let your subject flex an arm and form a heart in a short vertical video—no filming or prompt writing needed.",
    "shortTitle": "BH",
    "category": "Flex and heart trend",
    "description": "One photo, a playful arm flex and a heart-shaped gesture beside the shoulder.",
    "collection": "Comedy",
    "tone": "rose",
    "posterUrl": "/posters/bicep-heart-ai.webp",
    "showFile": "BicepHeartAI.mp4"
  },
  "title": {
    "en": "Bicep Heart",
    "es": "Bicep Heart",
    "de": "Bicep Heart",
    "it": "Bicep Heart"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create a new Bicep Heart video featuring the subject from @Image1 as the single main performer in @Video1. Follow the reference sequence: face the camera, bring one hand toward the opposite shoulder, raise and bend the other arm into a flex, then curve the free hand toward the bent wrist so the arm and hand form a small heart beside the shoulder. Hold the heart pose and give a relaxed, playful look toward the camera. Follow the reference room, camera framing, gesture order and timing. Keep the uploaded subject's recognizable appearance, outfit or markings and anatomy consistent throughout. For an animal, pet or illustrated character, preserve its species and adapt the gesture naturally to its own limbs without turning it into a human. Do not introduce extra performers, unrelated scenes or additional text overlays.",
  "durationSeconds": [
    7
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "9:16"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "7": "BicepHeartAI/BicepHeartAIreference.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 1,
  "maxPhotos": 1
},
  {
    "id": "closing-door-prank-ai",
    "display": {
      "order": 23,
      "publishedAt": "2026-11-07T14:36:32+08:00",
      "updatedAt": "2026-11-07T14:36:32+08:00",
      "title": "Closing Door Prank AI",
      "pageTitle": "Closing Door Prank AI Video Generator",
      "seoTitle": "Closing Door Prank AI Video Generator | FaceOnTrend",
      "seoDescription": "Create a Closing Door Prank AI video from one photo. Follow the hallway run and family reaction in a 20-second clip at 480P, 720P or 1080P.",
      "heroDescription": "Turn one photo into a Closing Door Prank video. Follow the hallway run, last-second doorway surprise and family reactions without filming the prank yourself.",
      "shortTitle": "CD",
      "category": "Doorway prank",
      "description": "A hallway run, a closing-door surprise and a playful family reaction from one photo.",
      "collection": "Comedy",
      "tone": "amber",
      "posterUrl": "/posters/closing-door-prank-ai.webp",
      "showFile": "Closingdoorprank.mp4"
    },
    "title": {
      "en": "Closing Door Prank",
      "es": "Closing Door Prank",
      "de": "Closing Door Prank",
      "it": "Closing Door Prank"
    },
    "model": "wan3.0-video",
    "provider": "nanoapi",
    "prompt": "Create a new playful Closing Door Prank video with the subject from @Image1 as the runner in @Video1. Follow the uploaded reference's complete sequence: the main subject starts down the hallway, moves toward the open door as the door holder begins closing it, comes through to the camera side, and reacts with the family. Continue through the reference's later reaction and close-up shots with the same main subject. The door holder and other supporting people keep their own reference roles and appearances. Follow the reference room, camera changes, movement order and timing. Keep the uploaded subject's recognizable appearance, clothing or markings and body proportions consistent across all shots. For a pet, animal or illustrated character, preserve its species and adapt the movement to its natural anatomy rather than giving it human limbs. Keep the scene playful, with no door impact, injury or added dangerous actions. Do not add extra people, unrelated scenes or new text overlays.",
    "durationSeconds": [
      20
    ],
    "resolutions": [
      "480P",
      "720P",
      "1080P"
    ],
    "aspectRatios": [
      "9:16"
    ],
    "audio": true,
    "promptExtend": false,
    "referenceByDuration": {
      "20": "Closingdoorprank/Closingdoorprankreference.mp4"
    },
    "trustedReferenceUrlPrefixes": [],
    "generationMode": "reference-edit",
    "minPhotos": 1,
    "maxPhotos": 1
  },
  {
    "id": "toc-toc-dance-ai",
    "display": {
      "order": 24,
      "publishedAt": "2026-11-07T15:03:17+08:00",
      "updatedAt": "2026-11-07T15:03:17+08:00",
      "title": "Toc Toc Dance AI",
      "pageTitle": "Toc Toc Dance AI Video Generator",
      "seoTitle": "Toc Toc Dance AI Video Generator | FaceOnTrend",
      "seoDescription": "Create a Toc Toc Dance AI video from 1–4 photos. Make the door-entrance dance with only your uploaded cast, around 12 seconds long, at 480P–1080P.",
      "heroDescription": "Bring your own cast into the Toc Toc door dance. Upload 1–4 photos and generate a video featuring only those subjects.",
      "shortTitle": "TT",
      "category": "Door entrance dance",
      "description": "One to four uploaded subjects form the complete cast in your Toc Toc doorway dance.",
      "collection": "Dance & music",
      "tone": "violet",
      "posterUrl": "/posters/toc-toc-dance-ai.webp",
      "showFile": "toctoc.mp4"
    },
    "title": {
      "en": "Toc Toc Dance",
      "es": "Toc Toc Dance",
      "de": "Toc Toc Dance",
      "it": "Toc Toc Dance"
    },
    "model": "wan3.0-video",
    "provider": "nanoapi",
    "prompt": "Create a new Toc Toc dance video using the uploaded subjects as the complete dance cast. Follow @Video1 for the dance rhythm, bouncing steps, alternating knee lifts, hand gestures, environment, camera movement and shot sequence. Preserve each uploaded subject's recognizable appearance, clothing or markings and body proportions throughout. A pet, animal or illustrated character keeps its species and natural anatomy. Keep the scene coherent with only the supplied cast, and do not add new text overlays.",
    "durationSeconds": [
      12
    ],
    "resolutions": [
      "480P",
      "720P",
      "1080P"
    ],
    "aspectRatios": [
      "9:16"
    ],
    "audio": true,
    "promptExtend": false,
    "referenceByDuration": {
      "12": "toctoc/toctocreference.mp4"
    },
    "trustedReferenceUrlPrefixes": [],
    "generationMode": "reference-edit",
    "minPhotos": 1,
    "maxPhotos": 4
  },
  {
    "id": "wassup-in-a-minute-ai",
    "display": {
      "order": 25,
      "publishedAt": "2026-11-07T15:35:24+08:00",
      "updatedAt": "2026-11-07T15:35:24+08:00",
      "title": "Wassup in a Minute AI",
      "pageTitle": "Wassup in a Minute AI Video Generator",
      "seoTitle": "Wassup in a Minute AI Video Generator | FaceOnTrend",
      "seoDescription": "Create a Wassup in a Minute AI video from one photo. Choose an anime solo or outdoor trio reference, with 1–3 photos and 480P–1080P output.",
      "heroDescription": "Create the Wassup in a Minute outdoor dance with your chosen subjects. Upload 1–3 photos for Left, Center and Right, or explore the illustrated solo versions.",
      "shortTitle": "WM",
      "category": "Outdoor dance",
      "description": "Create an outdoor dance with 1–3 photos, or explore four illustrated solo versions.",
      "collection": "Dance & music",
      "tone": "blue",
      "posterUrl": "/posters/wassup-outdoor-5.webp",
      "showFile": "WassupinaMinute5.mp4",
      "previewHasSidebars": false
    },
    "title": {
      "en": "Wassup in a Minute",
      "es": "Wassup in a Minute",
      "de": "Wassup in a Minute",
      "it": "Wassup in a Minute"
    },
    "model": "wan3.0-video",
    "provider": "nanoapi",
    "prompt": "Create a new Wassup in a Minute anime-style sway video with the subject from @Image1 as the sole illustrated character in @Video1. Render the uploaded subject's recognizable features in the reference's drawing style, with consistent hair, face shape or equivalent distinguishing features. Follow the selected reference's exact standing, seated or leaning pose, clothing design, props, framing, background and gentle side-to-side rocking movement. Keep the entire illustrated subject coherent throughout the short loop. A pet, animal or fictional character retains its species and natural anatomy, interpreted in the selected illustration style. Show only one character. Do not add extra figures, text, logos, new cuts or unrelated scenery.",
    "durationSeconds": [
      4
    ],
    "resolutions": [
      "480P",
      "720P",
      "1080P"
    ],
    "aspectRatios": [
      "16:9"
    ],
    "audio": true,
    "promptExtend": false,
    "referenceByDuration": {
      "4": "WassupinaMinute/WassupinaMinutereference1.mp4"
    },
    "trustedReferenceUrlPrefixes": [],
    "generationMode": "reference-edit",
    "minPhotos": 1,
    "maxPhotos": 1,
    "referenceVersions": [
      {
        id: WASSUP_REFERENCE_IDS[4], label: "Outdoor · Recommended · Left / Center / Right",
        reference: "WassupinaMinute/WassupinaMinutereference5.mp4",
        showFile: "WassupinaMinute5.mp4", posterUrl: "/posters/wassup-outdoor-5.webp",
        duration: 15, measuredSeconds: 15, minPhotos: 1, maxPhotos: 3, aspectRatio: "9:16",
        prompt: "Create a new Wassup in a Minute outdoor dance video. Use @Video1 only for movement, timing, camera framing and outdoor scenery. The available roles are viewer-left, center and viewer-right. Uploaded photos define only their assigned dancers. Show exactly the number of uploaded subjects. Leave every unfilled role absent throughout all shots; recompose the group naturally without adding any people. Never show or retain any person, face, identity or likeness from the source video. Do not clone uploaded subjects into empty roles. Preserve each uploaded subject's recognizable features, species and anatomy consistently. No extra dancers, background people, text or logos.",
        examples: [
          { showFile: "WassupinaMinute5.mp4", posterUrl: "/posters/wassup-outdoor-5.webp" },
          { showFile: "WassupinaMinute6.mp4", posterUrl: "/posters/wassup-outdoor-6.webp" },
          { showFile: "WassupinaMinute7.mp4", posterUrl: "/posters/wassup-outdoor-7.webp" }
        ]
      },
      {
        "id": WASSUP_REFERENCE_IDS[0],
        "label": "Version 1 · Standing · cash pose",
        "reference": "WassupinaMinute/WassupinaMinutereference1.mp4",
        "showFile": "WassupinaMinute1.mp4",
        "posterUrl": "/posters/wassup-in-a-minute-ai-1.webp",
        "duration": 4,
        "measuredSeconds": 3.6
      },
      {
        "id": WASSUP_REFERENCE_IDS[1],
        "label": "Version 2 · Seated · bench pose",
        "reference": "WassupinaMinute/WassupinaMinutereference2.mp4",
        "showFile": "WassupinaMinute2.mp4",
        "posterUrl": "/posters/wassup-in-a-minute-ai-2.webp",
        "duration": 4,
        "measuredSeconds": 3.6
      },
      {
        "id": WASSUP_REFERENCE_IDS[2],
        "label": "Version 3 · Leaning · side sway",
        "reference": "WassupinaMinute/WassupinaMinutereference3.mp4",
        "showFile": "WassupinaMinute3.mp4",
        "posterUrl": "/posters/wassup-in-a-minute-ai-3.webp",
        "duration": 4,
        "measuredSeconds": 3.48
      },
      {
        "id": WASSUP_REFERENCE_IDS[3],
        "label": "Version 4 · Purple outfit · single-leg pose",
        "reference": "WassupinaMinute/WassupinaMinutereference4.mp4",
        "showFile": "WassupinaMinute4.mp4",
        "posterUrl": "/posters/wassup-in-a-minute-ai-4.webp",
        "duration": 4,
        "measuredSeconds": 3.52
      }

    ]
  },
{
  "id": "my-ride-is-here-ai",
  "display": {
    "order": 26,
    "publishedAt": "2026-11-07T17:18:33+08:00",
    "updatedAt": "2026-11-07T17:18:33+08:00",
    "title": "My Ride Is Here AI",
    "pageTitle": "My Ride Is Here AI Video Generator",
    "seoTitle": "My Ride Is Here AI Video Generator | FaceOnTrend",
    "seoDescription": "Create the My Ride Is Here broom trend from one photo. Choose a 6-second crash or 12-second traffic-stop scene, generated with NanoAPI Seedance 2.5.",
    "heroDescription": "Turn one photo into a flying-broom scene. Choose a playful street crash or a traffic stop followed by a magical getaway.",
    "shortTitle": "Broom",
    "category": "Flying broom trend",
    "description": "One photo becomes a broom rider in a street-crash or traffic-stop scene.",
    "collection": "Comedy",
    "tone": "violet",
    "posterUrl": "/posters/my-ride-is-here-crash.webp",
    "showFile": "myrideisherecrash.mp4",
    "previewHasSidebars": true
  },
  "title": {
    "en": "My Ride Is Here",
    "es": "My Ride Is Here",
    "de": "My Ride Is Here",
    "it": "My Ride Is Here"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "nanoApiModel": "seedance-2.5",
  "prompt": "Use the subject from @Image1 as the broom rider throughout the scene, retaining their recognizable appearance. The uploaded photo defines the rider; the script below defines the setting, action and camera. Generate a new video from the photo and this prompt only.\n\nFlying Broomstick Illusion on Street\nA man appears to fly along a suburban road riding a broomstick before crashing humorously into a roadside billboard. The video is a comical visual effect stunt filmed in a vertical smartphone format.\n\nFormat: 9:16, 6 s, 1 shots, Single continuous take without cuts\nLook: Live-action smartphone video, realistic VFX compositing, natural suburban lighting.\nLighting: Soft evening dusk daylight with warm sunset glow on the horizon.\nCamera: Handheld smartphone eye-level shot panning to follow the moving subject.\nMood: Humorous, playful, surreal.\nAudio: Not analyzed (uploaded videos are read from frames) / Not analyzed (uploaded videos are read from frames) / Not analyzed (uploaded videos are read from frames)\n\nMaster prompt (Any model):\nA man wearing a black cap, black t-shirt, and blue jeans floats swiftly above the asphalt down a suburban street riding a straw broomstick. The handheld camera follows him from the side of the road, panning as he glides closer, looks and points at the camera playfully. He veers off toward the sidewalk and humorously crashes head-on into a coffee advertisement billboard. Natural dusk lighting, suburban neighborhood houses and trees in the background, realistic phone video style.\n\nShot by shot:\n1. 0:00 to 0:06, wide shot: Full shot, handheld phone recording of an adult man in a black t-shirt, blue jeans, and backwards cap levitating horizontally across an asphalt residential road, riding a straw broom like a witch. Dusk sky in background. The camera pans tracking him as he points at the camera, then accidentally crashes into a wooden billboard sign on the sidewalk.\n\nNegative prompt: CGI artifacts, unrealistic blur, studio lighting, distorted limbs, bad physics, low quality.",
  "durationSeconds": [
    6
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": OUTPUT_ASPECT_RATIOS,
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {},
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "image-scene",
  "minPhotos": 1,
  "maxPhotos": 1,
  "referenceVersions": [
    {
      "id": "my-ride-is-here-ai",
      "label": "Crash · 6 seconds",
      "showFile": "myrideisherecrash.mp4",
      "posterUrl": "/posters/my-ride-is-here-crash.webp",
      "duration": 6,
      "measuredSeconds": 5.64,
      "prompt": "Use the subject from @Image1 as the broom rider throughout the scene, retaining their recognizable appearance. The uploaded photo defines the rider; the script below defines the setting, action and camera. Generate a new video from the photo and this prompt only.\n\nFlying Broomstick Illusion on Street\nA man appears to fly along a suburban road riding a broomstick before crashing humorously into a roadside billboard. The video is a comical visual effect stunt filmed in a vertical smartphone format.\n\nFormat: 9:16, 6 s, 1 shots, Single continuous take without cuts\nLook: Live-action smartphone video, realistic VFX compositing, natural suburban lighting.\nLighting: Soft evening dusk daylight with warm sunset glow on the horizon.\nCamera: Handheld smartphone eye-level shot panning to follow the moving subject.\nMood: Humorous, playful, surreal.\nAudio: Not analyzed (uploaded videos are read from frames) / Not analyzed (uploaded videos are read from frames) / Not analyzed (uploaded videos are read from frames)\n\nMaster prompt (Any model):\nA man wearing a black cap, black t-shirt, and blue jeans floats swiftly above the asphalt down a suburban street riding a straw broomstick. The handheld camera follows him from the side of the road, panning as he glides closer, looks and points at the camera playfully. He veers off toward the sidewalk and humorously crashes head-on into a coffee advertisement billboard. Natural dusk lighting, suburban neighborhood houses and trees in the background, realistic phone video style.\n\nShot by shot:\n1. 0:00 to 0:06, wide shot: Full shot, handheld phone recording of an adult man in a black t-shirt, blue jeans, and backwards cap levitating horizontally across an asphalt residential road, riding a straw broom like a witch. Dusk sky in background. The camera pans tracking him as he points at the camera, then accidentally crashes into a wooden billboard sign on the sidewalk.\n\nNegative prompt: CGI artifacts, unrealistic blur, studio lighting, distorted limbs, bad physics, low quality."
    },
    {
      "id": "my-ride-is-here-ai-car",
      "label": "Car / Traffic Stop · 12 seconds",
      "showFile": "myrideisherecar.mp4",
      "posterUrl": "/posters/my-ride-is-here-car.webp",
      "duration": 12,
      "measuredSeconds": 11.56,
      "prompt": "Use the subject from @Image1 as the broom rider throughout the scene, retaining their recognizable appearance. The uploaded photo defines the rider; the script below defines the setting, action and camera. Generate a new video from the photo and this prompt only.\n\nWitch Flying Broom Traffic Stop\nA woman dressed as an elf or witch hovers on a wooden broom while being questioned by a police officer, then flies off down an empty street.\n\nFormat: 9:16, 12 s, 2 shots, Slow, two continuous shots with one cut.\nLook: Live action amateur phone video, realistic fantasy composite, overcast daylight.\nLighting: Flat, diffuse natural daylight under an overcast sky.\nCamera: POV handheld smartphone shot filmed through a car side window, then panning forward through windshield.\nMood: Humorous, surreal, whimsical.\nAudio: Not analyzed (uploaded videos are read from frames) / Not analyzed (uploaded videos are read from frames) / Not analyzed (uploaded videos are read from frames)\n\nMaster prompt (Any model):\nHandheld POV phone footage shot from inside a car at a suburban intersection under an overcast sky. A young woman with long blonde hair wearing a green fantasy off-the-shoulder dress levitates in mid-air astride a wooden broomstick. Next to her, a male police officer in a dark navy uniform talks to her and inspects her documents. She suddenly accelerates and flies away down the open asphalt street, vanishing into the distance as seen through the car windshield.\n\nShot by shot:\n1. 0:00 to 0:09, medium shot: Handheld POV shot through a car window. A young woman with long blonde hair, dressed in a green fairy corset dress, hovers mid-air astride a wooden broom. She interacts with an African American police officer in uniform standing beside her on an asphalt intersection, under overcast daylight, amateur viral video style.\n2. 0:09 to 0:12, wide shot: POV looking through a car windshield down an empty suburban asphalt street. A small figure of a woman riding a broomstick flies away into the distant sky under a grey cloudy sky, urban street buildings on sides, realistic lighting, viral phone footage style.\n\nNegative prompt: CGI artifacts, unrealistic blur, studio lighting, saturated bright colors, warped hands, distorted facial features, text, watermark."
    }
  ]
},
{
  "id": "epic-dunk-ai",
  "display": {
    "order": 27,
    "publishedAt": "2026-11-07T17:26:21+08:00",
    "updatedAt": "2026-11-07T17:26:21+08:00",
    "title": "Epic Dunk AI",
    "pageTitle": "AI Dunk Video Generator",
    "seoTitle": "Epic Dunk AI Video Generator | FaceOnTrend",
    "seoDescription": "Create an AI dunk video from one photo. Follow the Epic Dunk drive, jump and one-handed slam in an approximately 6-second clip at 480P, 720P or 1080P.",
    "heroDescription": "Put your photo on the court. Follow the drive, take-off and one-handed slam in the Epic Dunk basketball trend.",
    "shortTitle": "Dunk",
    "category": "Basketball dunk trend",
    "description": "One photo, a drive toward the basket and a one-handed slam dunk.",
    "collection": "Comedy",
    "tone": "amber",
    "posterUrl": "/posters/epic-dunk-ai.webp",
    "showFile": "EpicDunk.mp4",
    "previewHasSidebars": true
  },
  "title": {
    "en": "Epic Dunk",
    "es": "Epic Dunk",
    "de": "Epic Dunk",
    "it": "Epic Dunk"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create an Epic Dunk basketball video featuring the subject from @Image1 as the single main ball handler in @Video1. Follow the reference sequence: dribble quickly toward the basket, gather the ball, leap toward the rim and finish with a one-handed slam dunk. Follow the reference court, spectators, camera tracking, jump timing and rim framing. Keep the uploaded subject's recognizable features, hairstyle, clothing or markings, body proportions and anatomy consistent throughout. Do not inherit the reference player's face or outfit when they differ from the uploaded subject. For an animal, pet or illustrated character, preserve its species and adapt the movement naturally to its own limbs. Keep the ball, hoop and contact coherent. Do not add extra main performers, unrelated actions, text overlays, logos or watermarks.",
  "durationSeconds": [
    6
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "16:9"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "6": "EpicDunk/EpicDunkreference.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 1,
  "maxPhotos": 1
},
{
  "id": "burning-bridges-ai",
  "display": {
    "order": 28,
    "publishedAt": "2026-11-07T17:46:26+08:00",
    "updatedAt": "2026-11-07T17:46:26+08:00",
    "title": "Burning Bridges AI",
    "pageTitle": "Burning Bridges AI Video Generator",
    "seoTitle": "Burning Bridges AI Video Generator | FaceOnTrend",
    "seoDescription": "Create a Burning Bridges AI performance from 1\u20135 photos. Follow the ensemble choreography with a new cast and AI extras in a roughly 29-second video.",
    "heroDescription": "Your photos, a new cast and a full ensemble performance. Follow the reference moves with AI-generated extras and none of the original characters.",
    "shortTitle": "Bridges",
    "category": "Ensemble performance",
    "description": "One to five photos join a new AI cast for a choreographed ensemble scene.",
    "collection": "Dance & music",
    "tone": "violet",
    "posterUrl": "/posters/burning-bridges-ai.webp",
    "showFile": "burningbridges.mp4"
  },
  "title": {
    "en": "Burning Bridges",
    "es": "Burning Bridges",
    "de": "Burning Bridges",
    "it": "Burning Bridges"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create a new Burning Bridges ensemble performance using @Video1 only as guidance for choreography, gestures, camera movement, pacing, room layout and approximate total cast size. None of the original video characters, faces, superhero identities, recognizable costumes, masks or insignia may appear. Use the uploaded subjects with their own recognizable features, clothing or markings, body proportions and species-appropriate anatomy. Uploaded pets, animals and fictional characters must keep their own species and appearance. Fill the remaining cast with distinct AI-created background performers unrelated to the source characters. Do not restrict the ensemble to only the uploaded subjects, clone uploaded subjects, or leave missing cast positions empty. Keep approximately the reference ensemble size, including background extras, and maintain each identity consistently across shots. Follow the reference performance and camera rather than reproducing its original cast. Do not add text overlays, watermarks, unrelated scenes or extra cuts.",
  "durationSeconds": [
    29
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "16:9"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "29": "burningbridges/burningbridgesreference.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 1,
  "maxPhotos": 5
},
{
  "id": "dame-hombro-ai",
  "display": {
    "order": 29,
    "publishedAt": "2026-11-07T19:39:29+08:00",
    "updatedAt": "2026-11-07T19:39:29+08:00",
    "title": "Dame Hombro AI",
    "pageTitle": "Dame Hombro AI Video Generator",
    "seoTitle": "Dame Hombro AI Video Generator | FaceOnTrend",
    "seoDescription": "Create a Dame Hombro AI dance video from 1\u20133 photos. Follow the shoulder moves in a roughly 15-second clip, with only your uploaded cast at 480P\u20131080P.",
    "heroDescription": "Bring your photos into the Dame Hombro shoulder dance. Create a solo, duo or trio performance with only the subjects you upload.",
    "shortTitle": "Hombro",
    "category": "Shoulder dance trend",
    "description": "One, two or three uploaded subjects follow the Dame Hombro shoulder dance.",
    "collection": "Dance & music",
    "tone": "amber",
    "posterUrl": "/posters/dame-hombro-ai.webp",
    "showFile": "hombro.mp4"
  },
  "title": {
    "en": "Dame Hombro",
    "es": "Dame Hombro",
    "de": "Dame Hombro",
    "it": "Dame Hombro"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create a new Dame Hombro shoulder-dance performance guided by @Video1. Use the uploaded subjects as the only people in the generated video. Follow the reference shoulder movements, hand gestures, timing, camera and street setting. Preserve each uploaded subject's recognizable features, clothing or markings, proportions and species-appropriate anatomy throughout. Uploaded pets, animals and illustrated characters keep their own species and appearance. None of the original performers, faces, hairstyles or distinctive outfits may appear unless independently shown in an uploaded image. Do not preserve unuploaded source performers, introduce AI extras, duplicate subjects or fill empty roles. Do not add text, logos, watermarks or unrelated scenes.",
  "durationSeconds": [
    15
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "9:16"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "15": "hombro/hombroreference.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 1,
  "maxPhotos": 3
},
{
  "id": "tiny-desk-ai",
  "display": {
    "order": 30,
    "publishedAt": "2026-11-07T20:05:34+08:00",
    "updatedAt": "2026-11-07T20:05:34+08:00",
    "title": "Tiny Desk AI",
    "pageTitle": "Outstanding Tiny Desk AI Video Generator",
    "seoTitle": "Outstanding Tiny Desk AI Video Generator | FaceOnTrend",
    "seoDescription": "Create an Outstanding Tiny Desk AI video from 1\u20135 photos. Cast the lead, keys, sax and backing singers in a 19-second band clip with AI musicians.",
    "heroDescription": "Your lead singer. Your band. Cast one to five photos in the Outstanding Tiny Desk performance, with fictional AI musicians in the seats you leave open.",
    "shortTitle": "Tiny Desk",
    "category": "Desk concert performance",
    "description": "Cast the lead singer and optional band members in an Outstanding Tiny Desk performance.",
    "collection": "Dance & music",
    "tone": "amber",
    "posterUrl": "/posters/tiny-desk-ai.webp",
    "showFile": "TinyDesk.mp4"
  },
  "title": {
    "en": "Tiny Desk",
    "es": "Tiny Desk",
    "de": "Tiny Desk",
    "it": "Tiny Desk"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create a new Outstanding Tiny Desk band performance guided by @Video1. The source guides performance gestures, instrument playing, shot order, camera, setting and timing only. Uploaded photos define the cast and their own recognizable features, clothing or markings, body proportions and species-appropriate anatomy. Keep uploaded pets, animals and illustrated characters in their own species and appearance. Maintain a five-person band with one lead singer, keys, sax and two back-row singers. Every unuploaded seat must be a distinct fictional AI musician, never the original performer. Exclude all source identities, recognizable source clothing, team insignia and logos unless independently shown in an uploaded image. Do not clone uploaded subjects into empty seats, move identities between roles, add extra band members, captions or watermarks.",
  "durationSeconds": [
    19
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "9:16"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "19": "TinyDesk/TinyDeskreference.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 1,
  "maxPhotos": 5
},
{
  "id": "fish-cutting-meme-ai",
  "display": {
    "order": 31,
    "publishedAt": "2026-11-08T14:10:33+08:00",
    "updatedAt": "2026-11-08T14:10:33+08:00",
    "title": "Fish Cutting Meme AI",
    "pageTitle": "Fish Cutting Meme AI Video Generator",
    "seoTitle": "Fish Cutting Meme AI Video Generator | FaceOnTrend",
    "seoDescription": "Create a Fish Cutting Meme AI video from one photo. Follow the giant-fish chopping routine in a short kitchen clip at 480P, 720P or 1080P.",
    "heroDescription": "Your photo, one giant fish and a very precise kitchen routine. Bring your subject into the Fish Cutting Meme without filming the action yourself.",
    "shortTitle": "Fish",
    "category": "Giant fish kitchen meme",
    "description": "One uploaded subject follows a playful giant-fish chopping routine in the kitchen.",
    "collection": "Comedy",
    "tone": "amber",
    "posterUrl": "/posters/fish-cutting-meme-ai.webp",
    "showFile": "FishCutting1.mp4",
    "previewHasSidebars": true
  },
  "title": {
    "en": "Fish Cutting Meme",
    "es": "Fish Cutting Meme",
    "de": "Fish Cutting Meme",
    "it": "Fish Cutting Meme"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create a new Fish Cutting Meme video featuring the subject from @Image1 as the only cook in @Video1. Use the reference for the kitchen, giant fish on the counter, fixed camera, hand movements, comic cutting rhythm and timing. Follow the actual reference hand-chopping action rather than adding a different tool or extra stunt. Preserve the uploaded subject's recognizable features, hairstyle, clothing or markings, body proportions and visual style throughout, with no source performer identity or source outfit unless independently present in the uploaded photo. Uploaded pets, animals and illustrated characters keep their own species and recognizable anatomy; adapt the gestures naturally to their limbs without turning them into unrelated people. Keep the fish, counter, hands and repeated sections coherent. This is a fictional kitchen food-preparation gag: no injury to people or pets, no blood spray or added gore. Do not add extra performers, unrelated scenes, captions, logos or watermarks.",
  "durationSeconds": [
    7
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "16:9"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "7": "FishCutting/FishCuttingreference.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 1,
  "maxPhotos": 1
},
{
  "id": "vossi-bop-ai",
  "display": {
    "order": 32,
    "publishedAt": "2026-11-08T15:33:16+08:00",
    "updatedAt": "2026-11-08T15:33:16+08:00",
    "title": "Vossi Bop AI",
    "pageTitle": "Vossi Bop AI Video Generator",
    "seoTitle": "Vossi Bop AI Video Generator | FaceOnTrend",
    "seoDescription": "Create a Vossi Bop AI video from one photo. Follow the bridge walk, turns and shoulder moves in a 21-second performance at 480P, 720P or 1080P.",
    "heroDescription": "Your photo takes the lead on the bridge. Follow the Vossi Bop walk, turns and shoulder moves without filming the performance yourself.",
    "shortTitle": "Vossi",
    "category": "Bridge rap and dance",
    "description": "One photo becomes the solo performer in a bridge walk, turn and shoulder-dance routine.",
    "collection": "Dance & music",
    "tone": "blue",
    "posterUrl": "/posters/vossi-bop-ai.webp",
    "showFile": "VossiBopshow1.mp4"
  },
  "title": {
    "en": "Vossi Bop",
    "es": "Vossi Bop",
    "de": "Vossi Bop",
    "it": "Vossi Bop"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create a new Vossi Bop performance with the subject from @Image1 as the only main performer in @Video1. Use the reference for the bridge setting, walking path, turns toward and away from the camera, shoulder movements, chest-level arm gestures, claps, performance expressions, camera movement and timing. Keep the uploaded subject recognizable from the front, profile and back, including their own hairstyle, clothing or markings, body proportions and visual style. Do not inherit the source performer's face, recognizable outfit or logos unless independently shown in the uploaded photo. Preserve the bridge, skyline, natural light and continuous performance rhythm. An uploaded pet, animal or illustrated character keeps its species and anatomy, with actions adapted naturally to its own limbs. Do not add unrelated people, duplicate performers, extra cuts, dialogue scenes, captions, logos or watermarks.",
  "durationSeconds": [
    21
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "16:9"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "21": "VossiBop/VossiBopreference.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 1,
  "maxPhotos": 1
},
{
  "id": "shoulder-carry-ai",
  "display": {
    "order": 33,
    "publishedAt": "2026-11-08T16:41:46+08:00",
    "updatedAt": "2026-11-08T16:41:46+08:00",
    "title": "Shoulder Carry AI",
    "pageTitle": "Shoulder Carry AI Video Generator",
    "seoTitle": "Shoulder Carry AI Video Generator | FaceOnTrend",
    "seoDescription": "Create a Shoulder Carry AI video from two photos. Make the I’m the One shoulder flip with clear carrier and rider roles at 480P, 720P or 1080P.",
    "heroDescription": "Two photos. One shoulder-carry illusion. Bring yourself and a partner into the I’m the One flip without filming the lift.",
    "shortTitle": "Carry",
    "category": "Shoulder carry duo",
    "description": "Two photos follow the carrier-and-rider shoulder flip, with each subject keeping their own role.",
    "collection": "Dance & music",
    "tone": "rose",
    "posterUrl": "/posters/shoulder-carry-ai.webp",
    "showFile": "Imtheoneshow1.mp4",
    "previewHasSidebars": true
  },
  "title": {
    "en": "Shoulder Carry",
    "es": "Shoulder Carry",
    "de": "Shoulder Carry",
    "it": "Shoulder Carry"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create a new shoulder carry performance using @Video1 only for the movement, staging, camera, scene and timing. @Image1 is the carrier standing underneath in the opening frame. @Image2 is the rider seated on the carrier's shoulders in the opening frame. Keep each uploaded subject assigned to that role throughout the shoulder flip: the rider swings down in front while the carrier bends, creating the reference's two-person body illusion. Preserve each subject's own recognizable features, hairstyle, clothing or markings, proportions and visual style during the movement. Do not use the original performers' identities or outfits unless independently present in an uploaded photo. Show exactly these two subjects with coherent bodies, hands and limbs, no duplicate people and no unrelated extras. For uploaded pets, animals or illustrated characters, preserve their own species, anatomy and markings and adapt the movement naturally without turning them into unrelated people. Follow the reference's supported movement and landing without adding injury, a fall or a different stunt. Do not add unrelated scenes, text, captions, logos or watermarks.",
  "durationSeconds": [
    9
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "9:16"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "9": "Imtheone/Imtheonereference.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 2,
  "maxPhotos": 2
},
{
  "id": "i-love-the-smiths-ai",
  "display": {
    "order": 34,
    "publishedAt": "2026-11-09T11:05:11+08:00",
    "updatedAt": "2026-11-09T11:05:11+08:00",
    "title": "I Love The Smiths AI",
    "pageTitle": "I Love The Smiths AI Video Generator",
    "seoTitle": "I Love The Smiths AI Video Generator | FaceOnTrend",
    "seoDescription": "Create an I Love The Smiths AI elevator video from two photos. Set the listener and speaker roles in a 16:9 scene at 480P, 720P or 1080P.",
    "heroDescription": "Two photos, headphones and an unexpected connection. Create your own I Love The Smiths elevator encounter with a listener and a speaker.",
    "shortTitle": "Smiths",
    "category": "Elevator meet-cute",
    "description": "Two photos become the listener and speaker in a cinematic elevator encounter.",
    "collection": "Cinematic",
    "tone": "amber",
    "posterUrl": "/posters/i-love-the-smiths-ai.webp",
    "showFile": "ILoveTheSmithsshow1.mp4"
  },
  "title": {
    "en": "I Love The Smiths",
    "es": "I Love The Smiths",
    "de": "I Love The Smiths",
    "it": "I Love The Smiths"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create a new I Love The Smiths elevator scene with exactly two main subjects from the uploaded photos. @Image1 is the listener on the viewer's left in the opening frame, wearing headphones and initially looking ahead. @Image2 is the speaker on the viewer's right, who turns toward the listener and smiles. Use @Video1 for the elevator layout, camera framing, head turns, headphone gestures, conversation beats, expressions, departure and scene timing. Keep the uploaded subjects assigned to these roles across the entire scene. Follow the reference conversation rhythm around the short line 'I love the Smiths' and the listener's surprised reaction. Preserve each uploaded subject's own recognizable features, hairstyle, clothing or markings, body proportions and visual style. Never inherit the source performers' identities, recognizable outfits or logos unless independently visible in an uploaded photo. For pets, animals or illustrated characters, retain their species and anatomy and adapt the gestures naturally to their own limbs. Keep the wood-paneled elevator, warm indoor light and coherent two-person interaction. Do not add extra performers, unrelated scenes, text, subtitles, captions, logos or watermarks.",
  "durationSeconds": [
    19
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "16:9"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "19": "ILoveTheSmiths/ILoveTheSmithsreference.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 2,
  "maxPhotos": 2
},
{
  "id": "can-i-ride-dance-ai",
  "display": {
    "order": 35,
    "publishedAt": "2026-11-09T12:46:19+08:00",
    "updatedAt": "2026-11-09T12:46:19+08:00",
    "title": "Can I Ride Dance AI",
    "pageTitle": "Can I Ride Dance AI Video Generator",
    "seoTitle": "Can I Ride Dance AI Video Generator | FaceOnTrend",
    "seoDescription": "Create a Can I Ride Dance AI video from two photos. Follow the duo’s bounces, waves and crossed-arm moves in a 9:16 clip at 480P, 720P or 1080P.",
    "heroDescription": "Bring yourself and a friend into the Can I Ride dance. Two photos guide the left and right dancers through the bounces, waves and crossed-arm routine.",
    "shortTitle": "Ride",
    "category": "Can I Ride duo dance",
    "description": "Two photos become the left and right dancers in a short, synchronized Can I Ride routine.",
    "collection": "Dance & music",
    "tone": "rose",
    "posterUrl": "/posters/can-i-ride-dance-ai.webp",
    "showFile": "CanIRideDanceshow1.mp4"
  },
  "title": {
    "en": "Can I Ride Dance",
    "es": "Can I Ride Dance",
    "de": "Can I Ride Dance",
    "it": "Can I Ride Dance"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create a new Can I Ride duo dance video with exactly two uploaded subjects. @Image1 is the dancer on the viewer's left in the opening frame of @Video1. @Image2 is the dancer on the viewer's right. Keep each subject assigned to the same source movement track throughout the performance. Use @Video1 for the sequence and timing of the waist-level bounces, raised fists, overhead waves, crossed arms, knee lifts, hops and other movements actually shown. Preserve the reference's nighttime outdoor setting, fixed phone camera, framing and spacing. Preserve each uploaded subject's own recognizable features, hairstyle, outfit or markings, body proportions and visual style. Do not inherit the original dancers' identities or clothing unless independently visible in the uploaded photos. For pets, animals or illustrated characters, retain their species and anatomy and adapt the gestures naturally to their own limbs. Keep both subjects distinct with stable ground contact and coherent hands, feet and shadows. Do not add unrelated dancers, duplicate bodies, extra limbs, new scenes, cuts, captions, logos or watermarks.",
  "durationSeconds": [
    10
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "9:16"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "10": "CanIRideDance/CanIRideDanceshowreference.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 2,
  "maxPhotos": 2
},
{
  "id": "schooling-seniors-ai",
  "display": {
    "order": 36,
    "publishedAt": "2026-11-09T21:06:18+08:00",
    "updatedAt": "2026-11-09T21:06:18+08:00",
    "title": "Schooling Seniors AI",
    "pageTitle": "Schooling Seniors AI Video Generator",
    "seoTitle": "Schooling Seniors AI Video Generator | FaceOnTrend",
    "seoDescription": "Create a Schooling Seniors AI freestyle video from your photos. Follow the car park handover and direct-to-camera performance at 480P, 720P or 1080P.",
    "heroDescription": "Step into the Schooling Seniors freestyle. Your photo leads the late-night car park performance; add a second photo for the opening partner.",
    "shortTitle": "Seniors",
    "category": "Car park freestyle",
    "description": "A late-night freestyle handover with your subject stepping up to the camera.",
    "collection": "Dance & music",
    "tone": "slate",
    "posterUrl": "/posters/schooling-seniors-ai.webp",
    "showFile": "schoolingseniorsshow1.mp4"
  },
  "title": {
    "en": "Schooling Seniors",
    "es": "Schooling Seniors",
    "de": "Schooling Seniors",
    "it": "Schooling Seniors"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create a new Schooling Seniors car park freestyle. @Image1 is the lead performer who approaches the camera and delivers the main verse. Use @Video1 for the opening handover, head movements, hand gestures, handheld framing and timing. Keep the uploaded lead recognizable throughout. Preserve each uploaded subject's own appearance, clothing or markings, species and anatomy. Pets, animals and illustrated characters retain their own form with naturally adapted movement. No original source identities, duplicate bodies, unrelated scenes, captions, logos or watermarks.",
  "durationSeconds": [
    10
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "16:9"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "10": "schoolingseniors/schoolingseniorsreference.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 1,
  "maxPhotos": 2
},
{
  "id": "manchester-united-locker-room-ai",
  "display": {
    "order": 37,
    "publishedAt": "2026-11-09T21:06:18+08:00",
    "updatedAt": "2026-11-13T09:41:13+08:00",
    "title": "Spin That Coupe Like What AI",
    "pageTitle": "Spin That Coupe Like What AI Video Generator",
    "seoTitle": "Spin That Coupe Like What AI Video Generator | FaceOnTrend",
    "seoDescription": "Create a Spin That Coupe Like What AI video from three photos. Cast the seated, standing and entering roles in a short 9:16 locker-room scene on FaceOnTrend.",
    "heroDescription": "Create your Spin That Coupe Like What locker-room scene with three photos: one subject sits, one stands and the third enters through the door.",
    "shortTitle": "Spin That Coupe",
    "category": "Football locker room scene",
    "description": "Three photos become the seated, standing and entering roles in the Spin That Coupe Like What locker-room scene.",
    "collection": "Comedy",
    "tone": "slate",
    "posterUrl": "/posters/manchester-united-locker-room-ai.webp",
    "showFile": "ManchesterUnitedLockerRoomshow1.mp4"
  },
  "title": {
    "en": "Manchester United Locker Room",
    "es": "Manchester United Locker Room",
    "de": "Manchester United Locker Room",
    "it": "Manchester United Locker Room"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create a new football locker-room scene using the three uploaded subjects. @Image1 is the seated person on the bench. @Image2 is the person already standing in the room. @Image3 is the person entering through the door. These are permanent role assignments across all camera movements and shots. Follow @Video1 for each role's own gestures, reactions, entrances, body paths, camera movement, room layout and timing. Preserve each uploaded subject's own recognizable features, hairstyle, clothing or markings and proportions. Do not inherit the source performers' identities or recognizable outfits unless independently present in the uploaded photos. For pets, animals and illustrated characters, preserve their species and anatomy and adapt actions naturally. Keep exactly these three main subjects distinct. No unrelated cast, duplicate people, merged identities, new scenes, text, captions, logos or watermarks.",
  "durationSeconds": [
    10
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "9:16"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "10": "ManchesterUnitedLockerRoom/ManchesterUnitedLockerRoomshowreference.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 3,
  "maxPhotos": 3
},
{
  "id": "careless-whisper-car-ai",
  "display": {
    "order": 38,
    "publishedAt": "2026-11-10T00:00:02+08:00",
    "updatedAt": "2026-11-12T16:52:06+08:00",
    "title": "Careless Whisper Car AI",
    "pageTitle": "Careless Whisper Car AI Video Generator",
    "seoTitle": "Careless Whisper Car AI Video Generator | FaceOnTrend",
    "seoDescription": "Create a Careless Whisper Car AI video from three photos. Cast the driver, front passenger and back-seat snack thief in a 15-second car staring contest.",
    "heroDescription": "Three friends, a disappearing bag of chips and one awkward stare. Cast your own Careless Whisper Car scene from three photos.",
    "shortTitle": "Careless Whisper",
    "category": "Car snack comedy",
    "description": "Three photos become the driver, front passenger and back-seat snack thief in the Careless Whisper Car meme.",
    "collection": "Comedy",
    "tone": "amber",
    "posterUrl": "/posters/the-office-car-ai.webp",
    "showFile": "TheOfficeCarAI.mp4"
  },
  "title": {
    "en": "The Office Car",
    "es": "The Office Car",
    "de": "The Office Car",
    "it": "The Office Car"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create a new fully clothed, non-explicit car comedy scene using exactly three uploaded subjects. @Image1 is the driver at the steering wheel, shown on the viewer's right in the opening frame. @Image2 is the front passenger on the viewer's left. @Image3 is the passenger in the back seat. Keep these role assignments consistent throughout the scene. Use @Video1 for the fixed dashboard camera, car interior, snack bag, reaching action, brief awkward misunderstanding, startled looks and reaction timing. The driver tries to reach for chips, makes a mistaken reach toward the front passenger's lap and reacts to the mix-up. Keep the moment a brief non-sexual comedy beat, with no explicit contact, intimate close-up, nudity, injury or sexualized behavior. Preserve the uploaded subjects' own recognizable features, hairstyles, clothing or markings, proportions and visual styles, not the original actors' identities or recognizable outfits. Pets, animals and illustrated characters retain their own species and anatomy with naturally adapted gestures. Keep hands, seat positions and the snack bag coherent. No extra cast, duplicate bodies, unrelated scenes, captions, logos or watermarks.",
  "durationSeconds": [
    15
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "9:16"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "15": "TheOfficeCarAI/TheOfficeCarAI.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 3,
  "maxPhotos": 3
},
{
  "id": "shut-up-stormzy-ai",
  "display": {
    "order": 39,
    "publishedAt": "2026-11-10T14:52:42+08:00",
    "updatedAt": "2026-11-10T14:52:42+08:00",
    "title": "Shut Up Stormzy AI",
    "pageTitle": "Shut Up Stormzy AI Video Generator",
    "seoTitle": "Shut Up Stormzy AI Video Generator | FaceOnTrend",
    "seoDescription": "Create a Shut Up Stormzy AI video from one photo. Lead an outdoor freestyle scene with AI extras in a 26-second clip at 480P, 720P or 1080P.",
    "heroDescription": "Your photo takes the lead. Recreate the Shut Up freestyle energy with expressive hand movements, a park backdrop and a lively AI crowd.",
    "shortTitle": "Shut Up",
    "category": "Outdoor freestyle",
    "description": "One photo becomes the lead in a park freestyle performance with a new AI crowd.",
    "collection": "Dance & music",
    "tone": "blue",
    "posterUrl": "/posters/shut-up-stormzy-ai.webp",
    "showFile": "shutupshow1.mp4",
    "previewHasSidebars": true
  },
  "title": {
    "en": "Shut Up Stormzy",
    "es": "Shut Up Stormzy",
    "de": "Shut Up Stormzy",
    "it": "Shut Up Stormzy"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create a new Shut Up freestyle performance with the subject from @Image1 as the single foreground lead in @Video1. Use the reference only for the outdoor park setting, direct-to-camera delivery, claps, hand gestures, upper-body movement, facial-expression rhythm, camera framing and continuous scene timing. Preserve the uploaded subject's own recognizable features, hairstyle, clothing or markings, body proportions and visual style throughout. Do not inherit the reference lead's face, wig, recognizable outfit or logos unless independently visible in the uploaded photo. Keep a lively group behind the lead, with approximate crowd size and movement taken from the reference, but generate entirely new fictional background extras unrelated to any reference performer. The uploaded subject stays clearly in front and is never duplicated into the crowd. For a pet, animal or illustrated character, preserve its species and anatomy and adapt gestures naturally to its own limbs. Keep coherent daylight, greenery, hands, body positions and performance continuity. Follow the configured reference framing, including its existing letterboxing; do not stretch or distort the subject. Do not add unrelated scenes, extra cuts, captions, logos or watermarks.",
  "durationSeconds": [
    26
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "9:16"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "26": "shutup/shutupshowreference.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 1,
  "maxPhotos": 1
},
{
  "id": "aint-you-my-gangsta-b-ai",
  "display": {
    "order": 40,
    "publishedAt": "2026-11-11T11:09:22+08:00",
    "updatedAt": "2026-11-11T11:09:22+08:00",
    "title": "Ain’t You My Gangsta B AI",
    "pageTitle": "Ain’t You My Gangsta B AI Video Generator",
    "seoTitle": "Ain’t You My Gangsta B AI Video Generator | FaceOnTrend",
    "seoDescription": "Create an Ain’t You My Gangsta B AI video from two photos. Choose Yes or No, assign the asker and answerer, and generate a 10-second 9:16 scene.",
    "heroDescription": "Two photos. One question. Your choice of Yes or No. Bring your pair into the Ain’t You My Gangsta B call-and-response trend.",
    "shortTitle": "Gangsta B",
    "category": "Call-and-response meme",
    "description": "Two photos become the asker and answerer in a Yes or No lip-sync scene.",
    "collection": "Comedy",
    "tone": "blue",
    "posterUrl": "/posters/aint-you-my-gangsta-b-ai.webp",
    "showFile": "Ain’tYouMyGangstaBshow1.mp4"
  },
  "title": {
    "en": "Ain’t You My Gangsta B",
    "es": "Ain’t You My Gangsta B",
    "de": "Ain’t You My Gangsta B",
    "it": "Ain’t You My Gangsta B"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create a new Ain't You My Gangsta B two-subject call-and-response scene. @Image1 is the foreground asker who mouths the questions; @Image2 is the person behind or beside them who gives the answers. Keep these roles consistent. Use @Video1 for scene layout, camera framing, gestures, head movements, expressions, conversation rhythm and timing. Preserve both uploaded subjects' own recognizable features, hair, clothing or markings, proportions and visual styles, not the reference cast's identities or outfits. Pets, animals or illustrated characters retain their species and anatomy with naturally adapted gestures. Keep exactly these two main subjects, without duplicated people or unrelated cast. No added captions, logos, watermarks or unrelated scenes. Follow the Yes reference: the answering subject agrees enthusiastically with the same nods and affirmative response beats as @Video1. Preserve the outdoor sunset and boat setting of this version.",
  "durationSeconds": [
    10
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "9:16"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "10": "Ain’tYouMyGangstaB/Ain’tYouMyGangstaBreferenceyes.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 2,
  "maxPhotos": 2,
  "referenceVersions": [
    {
      "id": "aint-you-my-gangsta-b-ai",
      "label": "Yes",
      "reference": "Ain’tYouMyGangstaB/Ain’tYouMyGangstaBreferenceyes.mp4",
      "prompt": "Create a new Ain't You My Gangsta B two-subject call-and-response scene. @Image1 is the foreground asker who mouths the questions; @Image2 is the person behind or beside them who gives the answers. Keep these roles consistent. Use @Video1 for scene layout, camera framing, gestures, head movements, expressions, conversation rhythm and timing. Preserve both uploaded subjects' own recognizable features, hair, clothing or markings, proportions and visual styles, not the reference cast's identities or outfits. Pets, animals or illustrated characters retain their species and anatomy with naturally adapted gestures. Keep exactly these two main subjects, without duplicated people or unrelated cast. No added captions, logos, watermarks or unrelated scenes. Follow the Yes reference: the answering subject agrees enthusiastically with the same nods and affirmative response beats as @Video1. Preserve the outdoor sunset and boat setting of this version.",
      "showFile": "Ain’tYouMyGangstaBshow3.mp4",
      "posterUrl": "/posters/aint-you-my-gangsta-b-ai-3.webp",
      "duration": 10,
      "measuredSeconds": 10.215
    },
    {
      "id": "aint-you-my-gangsta-b-ai-no",
      "label": "No",
      "reference": "Ain’tYouMyGangstaB/Ain’tYouMyGangstaBreferenceno.mp4",
      "prompt": "Create a new Ain't You My Gangsta B two-subject call-and-response scene. @Image1 is the foreground asker who mouths the questions; @Image2 is the person behind or beside them who gives the answers. Keep these roles consistent. Use @Video1 for scene layout, camera framing, gestures, head movements, expressions, conversation rhythm and timing. Preserve both uploaded subjects' own recognizable features, hair, clothing or markings, proportions and visual styles, not the reference cast's identities or outfits. Pets, animals or illustrated characters retain their species and anatomy with naturally adapted gestures. Keep exactly these two main subjects, without duplicated people or unrelated cast. No added captions, logos, watermarks or unrelated scenes. Follow the No reference: the answering subject shakes their head and declines at the same response beats as @Video1, while the asker reacts. Preserve this version's indoor room and handheld camera style. Do not turn the negative answers into affirmative nods.",
      "showFile": "Ain’tYouMyGangstaBshow2.mp4",
      "posterUrl": "/posters/aint-you-my-gangsta-b-ai-2.webp",
      "duration": 10,
      "measuredSeconds": 10.238
    }
  ]
},
{
  "id": "dito-ang-tingin-ai",
  "display": {
    "order": 41,
    "publishedAt": "2026-11-11T11:26:44+08:00",
    "updatedAt": "2026-11-11T11:26:44+08:00",
    "title": "Dito Ang Tingin AI",
    "pageTitle": "Dito Ang Tingin AI Video Generator",
    "seoTitle": "Dito Ang Tingin AI Video Generator | FaceOnTrend",
    "seoDescription": "Create a Dito Ang Tingin AI video from two photos. Recreate the hand-cover reveal and partner gestures in a 14-second 9:16 clip at 480P, 720P or 1080P.",
    "heroDescription": "Two photos, a hand over the lens and a partner reveal. Bring your pair into the Dito Ang Tingin scene without filming the performance.",
    "shortTitle": "Tingin",
    "category": "Partner reveal",
    "description": "Two photos become the foreground performer and the partner leaning into a playful café scene.",
    "collection": "Dance & music",
    "tone": "rose",
    "posterUrl": "/posters/dito-ang-tingin-ai.webp",
    "showFile": "DitoAngTinginshow.mp4"
  },
  "title": {
    "en": "Dito Ang Tingin",
    "es": "Dito Ang Tingin",
    "de": "Dito Ang Tingin",
    "it": "Dito Ang Tingin"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create a new Dito Ang Tingin two-subject performance using @Image1 as the seated foreground lead and @Image2 as the partner behind them who leans into view. Keep these role assignments consistent throughout. Use @Video1 only for the restaurant setting, fixed portrait camera, opening solo gestures, hand covering the lens, partner reveal, coordinated expressions, pointing gestures and scene timing. Preserve both uploaded subjects' own recognizable features, hairstyles, clothing or markings, body proportions and visual styles rather than the source performers' identities or recognizable outfits. The partner joins at the reference's reveal moment, not earlier or in an unrelated scene. Keep hands and arm positions coherent as the lead reaches toward the lens and both subjects perform together. Pets, animals and illustrated characters retain their species and anatomy with gestures adapted naturally to their own limbs. Any background diners are newly generated fictional extras unrelated to source people; keep them unobtrusive. Do not duplicate either uploaded subject or add extra main performers, unrelated cuts, captions, logos or watermarks.",
  "durationSeconds": [
    14
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "9:16"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "14": "DitoAngTinginshow/DitoAngTinginreference.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 2,
  "maxPhotos": 2
},
{
  "id": "no-scrubs-ai",
  "display": {
    "order": 42,
    "publishedAt": "2026-11-11T12:14:09+08:00",
    "updatedAt": "2026-11-11T12:14:09+08:00",
    "title": "No Scrubs AI",
    "pageTitle": "No Scrubs AI Video Generator",
    "seoTitle": "No Scrubs AI Video Generator | FaceOnTrend",
    "seoDescription": "Create a No Scrubs AI video from three photos. Assign Center, Left and Right, then recreate a silver-set trio performance at 480P, 720P or 1080P.",
    "heroDescription": "Your trio. The silver set. The No Scrubs routine. Upload three photos and turn your group into the performers without filming the choreography.",
    "shortTitle": "No Scrubs",
    "category": "Silver-set trio",
    "description": "Three uploaded subjects perform coordinated choreography and close-up gestures on a futuristic silver set.",
    "collection": "Dance & music",
    "tone": "slate",
    "posterUrl": "/posters/no-scrubs-ai.webp",
    "showFile": "NoScrubsshow1.mp4"
  },
  "title": {
    "en": "No Scrubs",
    "es": "No Scrubs",
    "de": "No Scrubs",
    "it": "No Scrubs"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create a new No Scrubs three-subject music-video-style performance. @Image1 is the center lead, @Image2 is the performer on the viewer's left in the group shots, and @Image3 is the performer on the viewer's right. Preserve these assignments across all group shots, solo close-ups, entrances, finger gestures, turns and overhead views. Use @Video1 only for the futuristic silver set, camera cuts, choreography, movement timing and scene composition. Preserve each uploaded subject's own recognizable features, hair, clothing or markings, body proportions and visual style rather than source faces, basketball uniforms, team logos or recognizable outfits. Pets, animals and illustrated characters retain their species and anatomy, with naturally adapted gestures. Keep exactly three main performers without duplicates or unrelated additional cast. Maintain coherent hands, limbs and silver-set geometry throughout the edits. Do not reproduce playback controls, countdowns, volume icons, interface graphics, captions, logos or watermarks embedded in the reference. Do not add unrelated scenes or extra cuts.",
  "durationSeconds": [
    22
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "16:9"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "22": "NoScrubs/NoScrubsshowreference16x9.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 3,
  "maxPhotos": 3
},
{
  "id": "drake-hotline-bling-ai",
  "display": {
    "order": 43,
    "publishedAt": "2026-11-11T14:54:47+08:00",
    "updatedAt": "2026-11-11T14:54:47+08:00",
    "title": "Drake Hotline Bling AI",
    "pageTitle": "Drake Hotline Bling AI Video Generator",
    "seoTitle": "Drake Hotline Bling AI Video Generator | FaceOnTrend",
    "seoDescription": "Create a Drake Hotline Bling AI video from two photos. Assign Main and Supporting positions for an 18-second light-box dance at 480P, 720P or 1080P.",
    "heroDescription": "Two photos step into the light-box room. Give the Main and Supporting positions their own look and follow the Hotline Bling dance through changing colors and cuts.",
    "shortTitle": "Hotline",
    "category": "Light-box dance",
    "description": "Two uploaded subjects take the Main and Supporting roles in an alternating light-box dance sequence.",
    "collection": "Dance & music",
    "tone": "violet",
    "posterUrl": "/posters/drake-hotline-bling-ai.webp",
    "showFile": "hotlineblingshow1.mp4"
  },
  "title": {
    "en": "Drake Hotline Bling",
    "es": "Drake Hotline Bling",
    "de": "Drake Hotline Bling",
    "it": "Drake Hotline Bling"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create a new Hotline Bling-inspired dance sequence with two distinct uploaded subjects. @Image1 is the Main position: the performer featured in the opening light-box room and its returning shots. @Image2 is the Supporting position: the alternate performer featured in the intervening close-ups and dance shots. Use @Video1 only for the light-box architecture, changing room colors, dance gestures, steps, poses, camera framing, cuts and timing. Keep the two subjects assigned to their respective reference roles across every shot. Follow the reference's alternating appearances; do not force both subjects into every frame. Preserve each uploaded subject's own recognizable features, hairstyle, clothing or markings, proportions and visual style, rather than the source cartoon characters' identities, anatomy, colors or outfits. A human stays human; pets, animals and illustrated characters retain their own species and anatomy, with naturally adapted dance gestures. Maintain coherent limbs, room geometry, lighting and identity across the color and camera changes. No extra cast, duplicate subjects, unrelated scenes, captions, logos or watermarks.",
  "durationSeconds": [
    18
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "16:9"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "18": "hotlinebling/hotlineblingshowreference.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 2,
  "maxPhotos": 2
},
{
  "id": "christmas-pajama-dance-ai",
  "display": {
    "order": 44,
    "publishedAt": "2026-11-11T15:14:54+08:00",
    "updatedAt": "2026-11-13T10:00:14+08:00",
    "title": "Christmas Pajama Dance AI",
    "pageTitle": "Christmas Pajama Dance AI Video Generator",
    "seoTitle": "Christmas Pajama Dance AI Video Generator | FaceOnTrend",
    "seoDescription": "Create a Christmas Pajama Dance AI video from two photos. Dress your pair in festive pajamas for a 15-second 9:16 routine at 480P, 720P or 1080P.",
    "heroDescription": "Make a Christmas Couple Dance AI video with your pair in festive pajamas. Upload two photos and join the holiday routine without filming it yourself.",
    "shortTitle": "Pajamas",
    "category": "Holiday partner dance",
    "description": "Two uploaded subjects perform a coordinated holiday routine in matching festive pajamas.",
    "collection": "Dance & music",
    "tone": "rose",
    "posterUrl": "/posters/christmas-pajama-dance-ai.webp",
    "showFile": "ChristmasPajamaDanceshow1.mp4"
  },
  "title": {
    "en": "Christmas Pajama Dance",
    "es": "Christmas Pajama Dance",
    "de": "Christmas Pajama Dance",
    "it": "Christmas Pajama Dance"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create a new Christmas Pajama Dance with exactly two distinct uploaded subjects. @Image1 is the dancer on the viewer's left in the opening frame; @Image2 is the dancer on the viewer's right. Keep their role assignments and identities consistent throughout the routine. Use @Video1 only for the full-body portrait camera, bright holiday home, Christmas decorations, coordinated steps, knee lifts, arm gestures, partner rhythm, expressions and scene timing. Preserve each uploaded subject's own recognizable face or features, hairstyle, body proportions, species and visual style. Dress both subjects in matching festive pajamas with a light base and red-and-green holiday details inspired by the reference. Do not inherit the source dancers' identities. People stay human; pets, animals and illustrated characters retain their species and anatomy, with naturally adapted gestures and pajamas that fit their own bodies. Keep exactly these two dancers, full bodies and coherent hands and feet, without duplicate subjects or extra background performers. Keep the reference's consistent camera and scene continuity. Do not add unrelated cuts, captions, logos or watermarks.",
  "durationSeconds": [
    15
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "9:16"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "15": "ChristmasPajamaDance/ChristmasPajamaDanceshowreference.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 2,
  "maxPhotos": 2
},
{
  "id": "dancing-dog-pool-party-ai",
  "display": {
    "order": 45,
    "publishedAt": "2026-11-11T15:57:32+08:00",
    "updatedAt": "2026-11-11T15:57:32+08:00",
    "title": "Dancing Dog Pool Party AI",
    "pageTitle": "Dancing Dog Pool Party AI Video Generator",
    "seoTitle": "Dancing Dog Pool Party AI Video Generator | FaceOnTrend",
    "seoDescription": "Create a Dancing Dog Pool Party AI video from one pet photo. Recreate the nighttime poolside routine with pink goggles and floaties at 480P, 720P or 1080P.",
    "heroDescription": "One pet photo. Pink goggles. Pool-party energy. Make your pet the lead dancer beside the glowing pool without filming a routine yourself.",
    "shortTitle": "Pool Party",
    "category": "Pet pool-party dance",
    "description": "One pet photo becomes the lead in a playful nighttime poolside dance with pink swim accessories.",
    "collection": "Dance & music",
    "tone": "rose",
    "posterUrl": "/posters/dancing-dog-pool-party-ai.webp",
    "showFile": "DogPoolPartyshow.mp4"
  },
  "title": {
    "en": "Dancing Dog Pool Party",
    "es": "Dancing Dog Pool Party",
    "de": "Dancing Dog Pool Party",
    "it": "Dancing Dog Pool Party"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create a new playful Dancing Dog Pool Party video with the subject from @Image1 as the single main dancer. Use @Video1 only for the nighttime backyard pool, glowing water, string lights, camera movement, opening approach, stepping and paw gestures, turn, playful side-to-side movement and scene timing. Preserve the uploaded pet's own recognizable breed, species, face, ears, fur or markings, body proportions and visual style rather than inheriting the reference pug's identity. Give the main pet pink swimming goggles, arm floaties and a playful pink pool-party outfit fitted naturally to its own anatomy. Adapt the reference's upright dance movements safely and naturally to the uploaded animal's limbs; do not turn it into an unrelated human. Keep the two watching puppies and background party guests as new fictional AI extras unrelated to the source cast. Do not duplicate the uploaded pet into the background. Keep coherent paws, goggles, floaties, water and ground contact. Do not add unrelated cuts, captions, logos or watermarks. Keep the scene lighthearted and non-explicit.",
  "durationSeconds": [
    13
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "9:16"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "13": "DogPoolParty/DogPoolPartyreference.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 1,
  "maxPhotos": 1
},
{
  "id": "celebrity-red-carpet-ai",
  "display": {
    "order": 46,
    "publishedAt": "2026-11-11T19:51:29+08:00",
    "updatedAt": "2026-11-11T19:51:29+08:00",
    "title": "Celebrity Red Carpet AI",
    "pageTitle": "Celebrity Red Carpet AI Video Generator",
    "seoTitle": "Celebrity Red Carpet AI Video Generator | FaceOnTrend",
    "seoDescription": "Create a Celebrity Red Carpet AI video from one person or pet photo. Step out of a car as fans hold matching portraits, in 9:16 at 480P, 720P or 1080P.",
    "heroDescription": "Make your person or pet the star of a red-carpet arrival, with camera flashes and fans holding portraits of the same subject.",
    "shortTitle": "Red Carpet",
    "category": "Red-carpet arrival",
    "description": "One person or pet steps out of the car to a crowd holding their matching portraits.",
    "collection": "Cinematic",
    "tone": "amber",
    "posterUrl": "/posters/celebrity-red-carpet-ai.webp",
    "showFile": "dogCelebrityRedCarpetshow.mp4"
  },
  "title": {
    "en": "Celebrity Red Carpet",
    "es": "Celebrity Red Carpet",
    "de": "Celebrity Red Carpet",
    "it": "Celebrity Red Carpet"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create a cinematic Celebrity Red Carpet arrival video starring the single subject from @Image1 exiting the car. Use @Video1 only for the action timing, car-door opening, red-carpet walk, paparazzi flashes, crowd arrangement, camera movement and shot progression. @Image1 may depict a person or a pet: preserve the uploaded subject's own identity, face, hair or fur, breed, species, markings and recognizable proportions throughout. A pet remains that same recognizable animal, with formal clothing and upright actions adapted naturally to its anatomy. The uploaded subject is the star emerging from the car, never a spectator or bodyguard. Every printed portrait, photograph, poster or fan sign depicting a subject must show this exact same uploaded star with matching facial features and species, including foreground close-up prints and background fan-held photos. These are flat printed portraits of the star, not additional living copies. Do not retain the original reference dog's identity in the star or any fan portrait when another subject is uploaded. Keep supporting spectators, photographers and security as new fictional AI extras, distinct from the star; never duplicate the star into the live crowd. Keep the entrance, walk and any fan interaction coherent across shots. Maintain cinematic nighttime lighting, formal red-carpet atmosphere and realistic flashes. Do not introduce real event branding, celebrity cameos, captions, logos or watermarks.",
  "durationSeconds": [
    10
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "9:16"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "10": "dogCelebrityRedCarpet/dogCelebrityRedCarpetshowreference.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 1,
  "maxPhotos": 1
},
{
  "id": "hey-boo-come-slide-with-me-ai",
  "display": {
    "order": 47,
    "publishedAt": "2026-11-12T11:08:25+08:00",
    "updatedAt": "2026-11-12T11:08:25+08:00",
    "title": "Hey Boo Come Slide With Me AI",
    "pageTitle": "Hey Boo Come Slide With Me AI Video Generator",
    "seoTitle": "Hey Boo Come Slide With Me AI Video | FaceOnTrend",
    "seoDescription": "Create a Hey Boo Come Slide With Me AI video from two photos. Make a couple or two pets the ballroom dancers in a 28-second 9:16 clip at 480P to 1080P.",
    "heroDescription": "Bring your boo to the ballroom. Upload two photos and create the hand-in-hand slide with your chosen people or pets.",
    "shortTitle": "Hey Boo Slide",
    "category": "Couple line dance",
    "description": "Two photos lead a hand-in-hand ballroom slide with denim styling and a line of dancers behind.",
    "collection": "Dance & music",
    "tone": "blue",
    "posterUrl": "/posters/hey-boo-come-slide-with-me-ai.webp",
    "showFile": "HeyBooComeSlideWithMeshow.mp4"
  },
  "title": {
    "en": "Hey Boo Come Slide With Me",
    "es": "Hey Boo Come Slide With Me",
    "de": "Hey Boo Come Slide With Me",
    "it": "Hey Boo Come Slide With Me"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Generate a Hey Boo Come Slide With Me ballroom dance using @Image1 for the LEFT foreground dancer and @Image2 for the RIGHT foreground dancer, as viewed in the opening frame. Use @Video1 only for choreography, timing, hand-in-hand side steps, backward steps, smooth slides, gentle hip sways, turns, any affectionate closing gesture, camera progression, ballroom layout, warm chandelier lighting and ensemble formation. Preserve each uploaded subject's own recognizable identity, face, hair or fur, species, markings and proportions consistently across medium and wide shots. People and pets are supported; adapt upright dancing and hand or paw contact naturally to each subject's anatomy. Keep the two uploaded identities distinct, never merge them or exchange their positions. Neither original foreground performer should remain. Dress the leads in coordinated denim-inspired dancewear adapted naturally to their bodies, without source logos. Fill the background line with new fictional AI dancers following the reference formation and approximate crowd size; do not duplicate the uploaded leads into the crowd. Keep coherent limbs, natural floor contact and stable identities during turns and wider shots. Retain the celebratory ballroom mood without readable backdrop text, captions, logos or watermarks.",
  "durationSeconds": [
    28
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "9:16"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "28": "HeyBooComeSlideWithMe/HeyBooComeSlideWithMeshowreference.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 2,
  "maxPhotos": 2
},
{
  "id": "husband-emporium-ai",
  "display": {
    "order": 48,
    "publishedAt": "2026-11-12T19:42:54+08:00",
    "updatedAt": "2026-11-12T19:42:54+08:00",
    "title": "Husband Emporium AI",
    "pageTitle": "Husband Emporium AI Video Generator",
    "seoTitle": "Husband Emporium AI Video Generator | FaceOnTrend",
    "seoDescription": "Create a Husband Emporium AI video with 1–6 photos. Choose six optional roles in a retro husband-store comedy, with AI extras filling any empty positions.",
    "heroDescription": "Cast your own retro husband store. Pick any of six roles, upload at least one photo and let fictional AI characters fill the rest.",
    "shortTitle": "Husband Store",
    "category": "Retro store comedy",
    "description": "Cast six optional roles in a pastel retro husband-store ad, with fictional AI characters in empty positions.",
    "collection": "Comedy",
    "tone": "rose",
    "posterUrl": "/posters/husband-emporium-ai.webp",
    "showFile": "husbandshow.mp4"
  },
  "title": {
    "en": "Husband Emporium",
    "es": "Husband Emporium",
    "de": "Husband Emporium",
    "it": "Husband Emporium"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create a playful Husband Emporium retro store commercial. Use @Video1 only for the pastel pink and turquoise store, gold display pedestals, camera progression, character actions, costumes and scene timing. Uploaded photos define only their assigned roles. Keep each uploaded identity recognizable across every shot where that role appears, preserving face, hair or fur, species, markings and proportions. People, pets, animals and illustrated characters retain their own species and anatomy; adapt costumes and gestures naturally to the chosen subject. Do not reuse the original reference identities in any role. Keep every unuploaded role present as a new fictional AI character, not as an original actor or another uploaded subject. Keep the shopper, gym model, fisherman, leather-jacket model, white-suit model and salesman distinct. Follow the reference flexing, fish handling, sales presentation and any disappearing gesture coherently. Do not add unrelated scenes, captions, watermarks or brand logos. Generated audio and dialogue may vary.",
  "durationSeconds": [
    22
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "16:9"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "22": "husband/husbandreference.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 1,
  "maxPhotos": 6
},
{
  "id": "gangstas-paradise-ai",
  "display": {
    "order": 49,
    "publishedAt": "2026-11-13T09:56:50+08:00",
    "updatedAt": "2026-11-13T09:56:50+08:00",
    "title": "Gangsta's Paradise AI",
    "pageTitle": "Gangsta's Paradise AI Video Generator",
    "seoTitle": "Gangsta's Paradise AI Video Generator | FaceOnTrend",
    "seoDescription": "Create a Gangsta's Paradise AI video from 1–2 photos. Build a solo or duo performance with a photo-inspired setting and a matching AI choir near 24 seconds.",
    "heroDescription": "One lead or a duet. Turn your photos into a character-led performance, with a scene and finale choir inspired by your cast.",
    "shortTitle": "Gangsta’s Paradise",
    "category": "Rap and choir performance",
    "description": "One or two uploaded subjects perform in a photo-inspired setting with a themed fictional choir entering around 24 seconds.",
    "collection": "Dance & music",
    "tone": "slate",
    "posterUrl": "/posters/gangstas-paradise-ai.webp",
    "showFile": "Gangsta'sParadiseAIshow1.mp4"
  },
  "title": {
    "en": "Gangsta's Paradise",
    "es": "Gangsta's Paradise",
    "de": "Gangsta's Paradise",
    "it": "Gangsta's Paradise"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Generate a new approximately 30-second cinematic Gangsta's Paradise-style rap and choir performance. @Video1 is a guide only for performance rhythm, gestures, camera pacing and the progression toward the choir finale. Do not inherit any source performer's identity, appearance, costume, named character, source crowd or fixed source location. Use the uploaded photo or photos as the exclusive identity references for the lead performers. Preserve their recognizable faces, hair or fur, species, markings, proportions and clothing across shots; pets, animals and illustrated characters retain their own anatomy with naturally adapted performance gestures. Design a coherent new setting from visible environment, outfit and character-context cues in the uploaded photos, not from the source video; when two photos differ, combine compatible cues into one plausible performance space. Build toward a clear choir section starting around 00:24 and continuing to the end. Reveal a newly generated ensemble that sings together, with wardrobe, roles and surroundings consistent with the uploaded leads' visual world. For example, uploaded characters shown in a chemistry/crime-drama context can inspire a fictional choir in protective coveralls or hazmat suits, without recreating any source character. Do not default to armoured soldiers or the reference cast. The choir must consist of new fictional supporting performers, not repeated copies of uploaded leads. Maintain coherent staging, stable identities and natural singing expressions. No source-video characters may appear in leads, choir, background, portraits or props. Audio may follow the musical mood and performance structure, without promising an exact song recording, original voice or perfect synchronization. No captions, lyrics on screen, logos or watermarks.",
  "durationSeconds": [
    30
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "16:9"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "30": "Gangsta'sParadiseAI/GangstasParadiseAIreference16x9.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 1,
  "maxPhotos": 2
},
{
  "id": "misanthropy-meme-ai",
  "display": {
    "order": 50,
    "publishedAt": "2026-11-13T10:33:46+08:00",
    "updatedAt": "2026-11-13T10:33:46+08:00",
    "title": "Misanthropy Meme AI",
    "pageTitle": "Misanthropy Meme AI Video Generator",
    "seoTitle": "Misanthropy Meme AI Video Generator | FaceOnTrend",
    "seoDescription": "Create a Misanthropy Meme AI video from one photo. Turn your subject into a 2D anime-style side-eye reaction with an 8-second 9:16 format at 480P to 1080P.",
    "heroDescription": "Your photo, an anime-style character and a perfectly unimpressed side-eye. Create the Misanthropy reaction without drawing each frame.",
    "shortTitle": "Misanthropy",
    "category": "Anime reaction meme",
    "description": "One photo becomes an anime-style reaction with left-right glances and a world-weary expression.",
    "collection": "Comedy",
    "tone": "violet",
    "posterUrl": "/posters/misanthropy-meme-ai.webp",
    "showFile": "MisanthropyMemeshow1.mp4"
  },
  "title": {
    "en": "Misanthropy Meme",
    "es": "Misanthropy Meme",
    "de": "Misanthropy Meme",
    "it": "Misanthropy Meme"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create a new Misanthropy Meme reaction animation with the single subject from @Image1 as the only featured character. Interpret the uploaded subject in a clean hand-drawn 2D anime style while preserving recognizable face shape, hair or fur, eye details, glasses, markings and other distinctive features. People stay human; pets, animals and illustrated characters retain their own species and anatomy, with naturally adapted eyes and facial gestures. Use @Video1 only for the left-right side-eye sequence, head turns, pauses, subtle world-weary expression, framing and timing. Keep a simple light background and consistent linework and shading across frames. Do not inherit the source girl's identity, black hairstyle, red eyes, cat ears, school-style outfit or accessories unless independently shown in @Image1. Keep the outfit non-revealing and the tone playful. Exactly one character, no duplicate heads, extra cast or inconsistent identity. Follow the supplied reference's expressions rather than inventing unrelated dramatic scenes or promising a red-background sequence. No text, captions, logos or watermarks.",
  "durationSeconds": [
    8
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "9:16"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "8": "MisanthropyMemer/MisanthropyMemereference9x16.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 1,
  "maxPhotos": 1
},
{
  "id": "la-mujer-del-pelotero-ai",
  "display": {
    "order": 51,
    "publishedAt": "2026-11-13T11:09:44+08:00",
    "updatedAt": "2026-11-13T11:09:44+08:00",
    "title": "La Mujer del Pelotero AI",
    "pageTitle": "La Mujer del Pelotero AI Video Generator",
    "seoTitle": "La Mujer del Pelotero AI Video Generator | FaceOnTrend",
    "seoDescription": "Create a La Mujer del Pelotero AI dance video from one photo. Follow the bat-swing gestures and solo routine in 9:16, with 480P, 720P and 1080P options.",
    "heroDescription": "One photo, a playful bat-swing gesture and your own solo dance. Join the La Mujer del Pelotero routine without learning the choreography.",
    "shortTitle": "Pelotero",
    "category": "Solo Latin dance",
    "description": "One uploaded subject follows the bat-swing gestures, hand movements and smiling steps of the solo routine.",
    "collection": "Dance & music",
    "tone": "amber",
    "posterUrl": "/posters/la-mujer-del-pelotero-ai.webp",
    "showFile": "LaMujerdelPeloteroshow1.mp4"
  },
  "title": {
    "en": "La Mujer del Pelotero",
    "es": "La Mujer del Pelotero",
    "de": "La Mujer del Pelotero",
    "it": "La Mujer del Pelotero"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create a new La Mujer del Pelotero solo dance video with the subject from @Image1 as the only dancer. Use @Video1 only for the gesture order, baseball-bat-style arm swing, hand rolls, pointing gestures, palm movements, small steps, expressions, camera framing, indoor layout and timing. Preserve the uploaded subject's recognizable face, hair or fur, clothing, markings, proportions and visual style rather than inheriting the original dancer's identity. People stay human; pets, animals and illustrated characters retain their species and anatomy with gestures naturally adapted to their limbs. Follow the reference's playful performance while keeping coherent hands, feet and stable ground contact. Do not include the original performer, extra dancers, duplicate bodies, captions, logos or watermarks. Audio is enabled but an exact song recording is not guaranteed.",
  "durationSeconds": [
    11
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "9:16"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "11": "LaMujerdelPelotero/LaMujerdelPeloteroreference.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 1,
  "maxPhotos": 1
},
{
  "id": "dog-grooming-time-ai",
  "display": {
    "order": 52,
    "publishedAt": "2026-11-13T11:09:44+08:00",
    "updatedAt": "2026-11-13T11:09:44+08:00",
    "title": "Dog Grooming Time AI",
    "pageTitle": "Dog Grooming Time AI Video Generator",
    "seoTitle": "Dog Grooming Time AI Video Generator | FaceOnTrend",
    "seoDescription": "Create a Dog Grooming Time AI video from one pet photo. Make your pet the star of a playful grooming-salon role reversal in 10-second 9:16 at 480P to 1080P.",
    "heroDescription": "Your pet takes over grooming time. Turn one photo into a playful salon skit where the clippers end up in the wrong paws.",
    "shortTitle": "Grooming Time",
    "category": "Pet grooming comedy",
    "description": "One pet photo leads a playful grooming-salon reversal with surprised fictional groomers and buzzing clippers.",
    "collection": "Comedy",
    "tone": "amber",
    "posterUrl": "/posters/dog-grooming-time-ai.webp",
    "showFile": "DogGroomingTimeshow.mp4"
  },
  "title": {
    "en": "Dog Grooming Time",
    "es": "Dog Grooming Time",
    "de": "Dog Grooming Time",
    "it": "Dog Grooming Time"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create a new playful Dog Grooming Time comedy scene starring the pet from @Image1. Use @Video1 only for the grooming salon, padded blue table, camera progression, dodging gestures, clipper handling, surprised reactions and scene timing. Preserve the uploaded pet's recognizable breed, species, ears, muzzle, fur colors, markings and body proportions; pets, animals and illustrated characters retain their own anatomy. The uploaded pet is the animal on the table throughout, never a groomer. All human groomers are new fictional adult AI characters unrelated to the reference people. Do not retain the source animal's identity or duplicate the uploaded pet. Build toward the role reversal in which the pet operates the clippers and leaves a comic shaved stripe on a groomer's hair. Keep the interaction harmless and clearly fictional, without kicks, bites, injury, blood or distress. Keep paws, tools and table contact coherent. No unrelated cast, captions, logos or watermarks. Audio may include clipper buzzing and comic reactions but exact source sound is not guaranteed.",
  "durationSeconds": [
    10
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "9:16"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "10": "DogGroomingTime/DogGroomingTimereference.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 1,
  "maxPhotos": 1
},
{
  "id": "bigxthaplug-give-it-all-ai",
  "display": {
    "order": 53,
    "publishedAt": "2026-11-14T14:28:20+08:00",
    "updatedAt": "2026-11-14T14:28:20+08:00",
    "title": "BigXthaPlug Give It All AI",
    "pageTitle": "BigXthaPlug Give It All AI Video Generator",
    "seoTitle": "BigXthaPlug Give It All AI Video Generator | FaceOnTrend",
    "seoDescription": "Create a BigXthaPlug Give It All AI video from one photo. Lead the hanging-mic performance with a matching fictional crowd in 10, 20 or 30 seconds.",
    "heroDescription": "Your photo takes the lead at the hanging mic. Create the Give It All performance with a new supporting crowd that fits your subject.",
    "shortTitle": "Give It All",
    "category": "Hanging-mic rap performance",
    "description": "One photo defines the lead singer; a new photo-inspired crowd supports the hanging-mic performance.",
    "collection": "Dance & music",
    "tone": "amber",
    "posterUrl": "/posters/bigxthaplug-give-it-all-ai.webp",
    "showFile": "giveitallshow.mp4"
  },
  "title": {
    "en": "BigXthaPlug Give It All",
    "es": "BigXthaPlug Give It All",
    "de": "BigXthaPlug Give It All",
    "it": "BigXthaPlug Give It All"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create a new Give It All hanging-microphone performance with the single subject from @Image1 as the foreground lead singer. The uploaded subject performs the role demonstrated by the blue-denim-shirt singer in @Video1, not a background spectator or hype person. Use @Video1 only for performance gestures, rhythm, hanging vintage microphone, camera angles, cuts, staging and timing. Preserve the uploaded subject's own recognizable face, hairstyle or fur, species, markings, proportions, clothes and visual identity across wide shots and close-ups; never inherit the source singer's face, body shape, blue denim shirt, cap or jewellery unless independently present in @Image1. People stay human; pets, animals and illustrated characters retain their own species and anatomy with naturally adapted performance gestures. Generate every supporting spectator, hype performer and background extra as a NEW fictional character consistent with the uploaded subject's visible outfit, visual world and character-context cues. Infer suitable crowd wardrobe and styling from the photo; for example chemistry-themed protective clothing can inspire fictional extras in protective coveralls, formal attire can inspire a formally dressed audience, and a sports outfit can inspire sports supporters. Keep these extras distinct from one another and from the uploaded lead; do not repeat the uploaded face across the crowd. No person or recognizable character from the reference may appear anywhere in the new video, including background, foreground, reflections, posters or screens. Keep one uploaded lead throughout, with coherent microphone placement, hands or paws, crowd scale and camera progression. Do not add unrelated scenes, captions, logos or watermarks. Audio is enabled, but exact original voices, copyrighted song recording and frame-perfect lip synchronization are not guaranteed.",
  "durationSeconds": [
    10,
    20,
    30
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "16:9"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "10": "giveitall/giveitallreference10s.mp4",
    "20": "giveitall/giveitallreference20s.mp4",
    "30": "giveitall/giveitallreference.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 1,
  "maxPhotos": 1
},
{
  "id": "need-for-speed-ai",
  "display": {
    "order": 54,
    "publishedAt": "2026-11-16T11:00:00+08:00",
    "updatedAt": "2026-11-16T11:00:00+08:00",
    "title": "Need for Speed AI",
    "pageTitle": "Need for Speed AI Video Generator",
    "seoTitle": "Need for Speed AI Video Generator | FaceOnTrend",
    "seoDescription": "Create a Need for Speed AI video from one photo. Swap the Mustang for your car, bike, tractor or runner. Choose 10, 20 or 30 seconds.",
    "heroDescription": "Your ride takes the Mustang’s place. Turn one photo into a fast-moving street chase, from sports cars and tractors to flying broomsticks or running on foot.",
    "shortTitle": "NFS",
    "category": "Vehicle chase",
    "description": "Swap the black Mustang for your own ride, object or runner. One photo, 21 transport choices, a full street chase.",
    "collection": "Cinematic",
    "tone": "amber",
    "posterUrl": "/posters/need-for-speed-ai.webp",
    "showFile": "NeedforSpeedshow.mp4"
  },
  "title": {
    "en": "Need for Speed",
    "es": "Need for Speed",
    "de": "Need for Speed",
    "it": "Need for Speed"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create a Need for Speed cinematic street-chase video. @Image1 defines the replacement hero vehicle, object or runner. @Video1 is only a motion, editing, camera, road and timing reference. Replace the featured black Ford Mustang in every shot, including front, rear, side, tracking, cornering and drifting shots. Keep the uploaded subject recognizable with consistent color, shape, markings and proportions across all angles. Preserve the reference sequence, dynamic camera motion, street setting, speed and original audio. Never leave the source Mustang visible, even in distant shots, reflections or transition frames. Other road traffic is background only, not the replacement target. Adapt all movement physically to the selected transport, without morphing it into the source car. For a pet, animal or fictional character, preserve its species and anatomy; never force a human body onto a non-human subject. Keep any visible subject’s species and anatomy consistent. Do not add captions, interface graphics, logos or watermarks.",
  "durationSeconds": [10, 20, 30],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "16:9"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "10": "NeedforSpeed/NeedforSpeedreference10s.mp4",
    "20": "NeedforSpeed/NeedforSpeedreference20s.mp4",
    "30": "NeedforSpeed/NeedforSpeedreference.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 1,
  "maxPhotos": 1
},
{
  "id": "babydoll-dance-ai",
  "display": {
    "order": 55,
    "publishedAt": "2026-11-16T11:10:00+08:00",
    "updatedAt": "2026-11-16T11:10:00+08:00",
    "title": "Babydoll Dance AI",
    "pageTitle": "Babydoll Dance AI Video Generator",
    "seoTitle": "Babydoll Dance AI Video Generator | FaceOnTrend",
    "seoDescription": "Create the Babydoll dance AI trend from your photo. Follow the bouncy two-step in 10, 20 or 30 seconds with 480P, 720P or 1080P output.",
    "heroDescription": "Step into the Babydoll dance with its bouncing footwork, swinging arms and playful street performance. Your photo brings a new lead to the routine.",
    "shortTitle": "Babydoll",
    "category": "Two-step dance",
    "description": "Your photo leads the upbeat Babydoll two-step. Choose 10, 20 or 30 seconds.",
    "collection": "Dance & music",
    "tone": "rose",
    "posterUrl": "/posters/babydoll-dance-ai.webp",
    "showFile": "BabydollDanceshow.mp4"
  },
  "title": {
    "en": "Babydoll Dance",
    "es": "Babydoll Dance",
    "de": "Babydoll Dance",
    "it": "Babydoll Dance"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create a Babydoll dance video using @Video1 only for the choreography, shot sequence, street scenery, camera movement, timing and audio. Uploaded images replace only their explicitly assigned dancer roles, in every wide shot and close-up. The available positions are the suit-and-cap dancer and the black-outfit partner. Preserve the uploaded subject’s recognizable appearance, clothing, species and natural anatomy. A pet, animal or fictional character must remain that species, with the dance gestures adapted naturally. Follow the forward bounces, two-step footwork, side steps, arm swings and flourishes throughout the selected reference. Never copy any source dancer’s face or identity. Any dancer without an uploaded replacement must be a newly generated fictional person, not a source person and not a clone of the lead. Keep all subjects stable across cuts. Do not reproduce the reference captions or add new text, logos or watermarks.",
  "durationSeconds": [
    10,
    20,
    30
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "9:16"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "10": "BabydollDance/BabydollDancereference10s.mp4",
    "20": "BabydollDance/BabydollDancereference20s.mp4",
    "30": "BabydollDance/BabydollDancereference.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 1,
  "maxPhotos": 2,
"referenceVersions": [
{ id: "babydoll-dance-ai", label: "Duo · 1–2 photos", showFile: "BabydollDanceduoshow.mp4", posterUrl: "/posters/babydoll-duo.webp", duration: 10, measuredSeconds: 30.03, supportedDurations: [10,20,30], minPhotos: 1, maxPhotos: 2, aspectRatio: "9:16" },
{ id: "babydoll-dance-ai-group", label: "Group · 1–6 photos", showFile: "BabydollDanceshow.mp4", posterUrl: "/posters/babydoll-dance-ai.webp", duration: 10, measuredSeconds: 30.083, supportedDurations: [10,20,30], minPhotos: 1, maxPhotos: 6, aspectRatio: "9:16", referenceByDuration: { 10: "BabydollDance/BabydollDancereference2-10s.mp4", 20: "BabydollDance/BabydollDancereference2-20s.mp4", 30: "BabydollDance/BabydollDancereference2.mp4" }, prompt: "Create a Babydoll group dance using @Video1 only for group choreography, camera moves, scene timing and audio. Every uploaded photo defines a distinct lead dancer. Preserve recognizable appearance, clothing, species and natural anatomy, including for a pet, animal or fictional character. Keep every uploaded identity stable through close-ups, group shots and cuts. Never retain any source person's face or identity, even when fewer photos than reference dancers are uploaded. Replace every unassigned performer with a new fictional AI dancer, unrelated to all source people and uploaded subjects. Do not duplicate an uploaded subject into another position. Follow the bouncy two-step, forward steps, arm swings and flourishes, with anatomy-appropriate motion. Do not reproduce reference captions or add text, logos or watermarks." }
]
},
{
  "id": "pimpwalk-entrance-ai",
  "display": {
    "order": 56,
    "publishedAt": "2026-11-16T11:30:00+08:00",
    "updatedAt": "2026-11-16T11:30:00+08:00",
    "title": "Pimpwalk Entrance AI",
    "pageTitle": "Pimpwalk Entrance AI Video Generator",
    "seoTitle": "Pimpwalk Entrance AI Video Generator | FaceOnTrend",
    "seoDescription": "Make a Pimpwalk Entrance AI video with two photos: one walks through the door and one holds it open. Create the low swagger entrance in 480P, 720P or 1080P.",
    "heroDescription": "One friend holds the door. The other makes an entrance. Turn two photos into the slow, low Pimpwalk Entrance routine and its final close-up.",
    "shortTitle": "Pimpwalk",
    "category": "Hold the door entrance",
    "description": "Two photos become the swaggering entrant and the friend holding the door.",
    "collection": "Comedy",
    "tone": "amber",
    "posterUrl": "/posters/pimpwalk-entrance-ai.webp",
    "showFile": "PimpWalkEntranceshow1.mp4"
  },
  "title": {
    "en": "Pimpwalk Entrance",
    "es": "Pimpwalk Entrance",
    "de": "Pimpwalk Entrance",
    "it": "Pimpwalk Entrance"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create a new Pimpwalk Entrance video using @Video1 only as the reference for the doorway scene, shot sequence, movement, timing, camera framing and audio. @Image1 replaces only the entering performer, shown wearing blue stripes in the reference: approach the open door, perform the low bent-knee swagger walk, lean back, dip close to the floor and rise into the close-up. @Image2 replaces only the person holding the door, shown wearing pink in the reference: keep the door open, react and move with the rhythm at the doorway. Keep the two uploaded identities distinct and fixed to these roles throughout every shot. Preserve recognizable facial features, clothing and body appearance from each uploaded photo rather than copying source identities or outfits. A pet, animal or fictional character retains its species and natural anatomy; adapt the walking, balancing and door-holding actions appropriately. Never retain either source person’s face or identity, and do not swap or duplicate the uploaded subjects. Preserve the restaurant doorway setting, opening action, gradual low entrance and final close-up. Do not reproduce the reference captions or add text, logos or watermarks.",
  "durationSeconds": [
    14
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "9:16"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "14": "PimpWalkEntrance/PimpWalkEntrancereference.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 2,
  "maxPhotos": 2
},
{
  "id": "pretend-drive-ai",
  "display": {
    "order": 57,
    "publishedAt": "2026-11-16T11:45:00+08:00",
    "updatedAt": "2026-11-16T11:45:00+08:00",
    "title": "Pretend Drive AI",
    "pageTitle": "Pretend Drive AI Video Generator",
    "seoTitle": "Pretend Drive AI Video Generator | FaceOnTrend",
    "seoDescription": "Make a Pretend Drive AI video from one photo. Your subject crouches, steers an invisible car and glides down the road in a 15-second driving meme.",
    "heroDescription": "No car. Just total commitment. Turn one photo into a crouching, invisible-car ride down the road with the Pretend Drive AI template.",
    "shortTitle": "Pretend Drive",
    "category": "Invisible car meme",
    "description": "One photo becomes the driver of an invisible car, crouching and gliding along the road.",
    "collection": "Comedy",
    "tone": "blue",
    "posterUrl": "/posters/pretend-drive-ai.webp",
    "showFile": "PretendDriveshow1.mp4",
    "previewHasSidebars": false
  },
  "title": {
    "en": "Pretend Drive",
    "es": "Pretend Drive",
    "de": "Pretend Drive",
    "it": "Pretend Drive"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create a new Pretend Drive invisible-car meme with the single subject from @Image1 replacing the reference performer in @Video1. Use @Video1 for the road setting, highway structures, camera tracking, cuts, timing, crouched pretend-driving motion and audio only. Preserve the uploaded subject’s recognizable face, hair, clothing and body appearance in front, side and rear views. Never retain the source performer’s identity or likeness. The subject floats in a low seated squat with knees bent and hands held forward, miming steering while gliding quickly along the road. Reproduce the reference movement, comic balance and changing camera perspectives. There is no visible car: do not generate a car body, seat, wheels, physical steering wheel, motorcycle or other vehicle around or beneath the subject. The invisible vehicle effect is essential. Preserve coherent limbs and stable identity across all shots. A pet, animal or fictional character retains its species and natural anatomy, with the crouching and steering gestures adapted appropriately rather than forcing a human body. Show only one lead subject. Do not add extra performers, captions, logos or watermarks.",
  "durationSeconds": [
    15
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "16:9"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "15": "PretendDrive/PretendDrivereference.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 1,
  "maxPhotos": 1
},
{
  "id": "king-jin-ai",
  "display": {
    "order": 58,
    "publishedAt": "2026-11-16T12:00:00+08:00",
    "updatedAt": "2026-11-16T12:00:00+08:00",
    "title": "King Jin AI",
    "pageTitle": "King Jin AI Trend Video Generator",
    "seoTitle": "King Jin AI Trend Video Generator | FaceOnTrend",
    "seoDescription": "Create a King Jin AI trend video from one photo. Take the lead in a night-street entrance, lollipop close-up, blue corridor walk and city skyline finish.",
    "heroDescription": "Make the King Jin entrance your own. One photo takes the lead through a night street, the lollipop moment, a blue corridor and the skyline finish.",
    "shortTitle": "King Jin",
    "category": "Night-street entrance",
    "description": "One photo leads the King Jin night-street entrance, lollipop moment and corridor walk.",
    "collection": "Cinematic",
    "tone": "blue",
    "posterUrl": "/posters/king-jin-ai.webp",
    "showFile": "KingJinAIshow1.mp4"
  },
  "title": {
    "en": "King Jin",
    "es": "King Jin",
    "de": "King Jin",
    "it": "King Jin"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create a new King Jin entrance video. @Image1 is the only source of the foreground star’s identity, recognizable face, hair, build and clothing. Replace only the featured lead in @Video1 throughout every shot, never retaining the source lead’s face or likeness. Use @Video1 for the night street, surrounding bowing crowd, choreography, editing, camera pushes, timing, audio, blue-lit corridor and skyline setting. Preserve the exact shot order and small lollipop gesture: the lead brings a lollipop near the mouth, takes it away and gives a confident expression, then walks through the blue corridor and finishes against the city skyline. The prop must remain a lollipop, not a cigarette, straw or weapon. Keep uploaded identity stable between wide shots and close-ups. Supporting people stay supporting people; do not copy the uploaded subject into the crowd or promote a background figure to the lead. A pet, animal or fictional character retains its species, distinguishing features and natural anatomy, with walking and the small prop gesture adapted appropriately rather than forcing a human body. Do not add new captions, readable signs, logos or watermarks.",
  "durationSeconds": [
    10
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "16:9"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "10": "KingJinAI/KingJinAIreference.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 1,
  "maxPhotos": 1
},
{
  "id": "dancing-with-santa-ai",
  "display": {
    "order": 59,
    "publishedAt": "2026-11-17T12:00:00+08:00",
    "updatedAt": "2026-11-17T12:00:00+08:00",
    "title": "Dancing with Santa AI",
    "pageTitle": "Dancing with Santa AI Video Generator",
    "seoTitle": "Dancing with Santa AI Video Generator | FaceOnTrend",
    "seoDescription": "Dance with Santa from one photo. Replace the red-shirt dancer beside Santa in a festive room with lights and gifts. Create a 15-second Christmas AI video.",
    "heroDescription": "Your photo joins Santa for a Christmas dance. Take the red-shirt dancer’s place, with the holiday lights, gifts and cheerful side-by-side routine.",
    "shortTitle": "Santa Dance",
    "category": "Christmas dance",
    "description": "One photo replaces the red-shirt dancer while Santa stays as your festive dance partner.",
    "collection": "Dance & music",
    "tone": "rose",
    "posterUrl": "/posters/dancing-with-santa-ai.webp",
    "showFile": "DancingWithSantashow.mp4"
  },
  "title": {
    "en": "Dancing with Santa",
    "es": "Dancing with Santa",
    "de": "Dancing with Santa",
    "it": "Dancing with Santa"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create a new Dancing with Santa video. @Image1 replaces only the woman wearing the red-and-white striped top and pale jeans on the viewer-right in @Video1. Keep this exact role assignment through every step and shot. Do not replace Santa Claus on the viewer-left, do not swap the roles and do not duplicate the uploaded subject as Santa. Preserve the uploaded subject’s recognizable face, hair, build and distinctive features while fitting the festive red-and-white striped outfit and dance role naturally. Never retain the original woman’s face or identity. Keep Santa’s red suit, white beard and partner choreography. Use @Video1 for the bouncy steps, knee lifts, arm gestures, swaying, timing, camera framing, audio and cozy Christmas room with lights, tree, gifts and wintry window. Keep both dancers coherent and visible throughout. For a pet, animal or fictional character, preserve species and natural anatomy, adapting the outfit and steps appropriately rather than forcing a human body. Do not add other cast, captions, logos or watermarks.",
  "durationSeconds": [
    15
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "9:16"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "15": "DancingWithSanta/DancingWithSantareference.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 1,
  "maxPhotos": 1
},
{
  "id": "never-let-her-pay-ai",
  "display": {
    "order": 60,
    "publishedAt": "2026-11-17T12:10:00+08:00",
    "updatedAt": "2026-11-17T12:10:00+08:00",
    "title": "Never Let Her Pay AI",
    "pageTitle": "Never Let Her Pay AI Video Generator",
    "seoTitle": "Never Let Her Pay AI Video Generator | FaceOnTrend",
    "seoDescription": "Create the Never Let Her Pay AI meme from one photo. Replace the white-jacket diner who reveals a sponge instead of paying, then heads to wash the dishes.",
    "heroDescription": "“I got this.” Your photo plays the diner who stops the payment, reveals a dish sponge and ends up in the kitchen. One photo, one very different way to pay.",
    "shortTitle": "Never Let Her Pay",
    "category": "Sponge wallet comedy",
    "description": "One photo becomes the white-jacket diner who pays for dinner with a dish sponge.",
    "collection": "Comedy",
    "tone": "amber",
    "posterUrl": "/posters/never-let-her-pay-ai.webp",
    "showFile": "NeverLetHerPayshow1.mp4"
  },
  "title": {
    "en": "Never Let Her Pay",
    "es": "Never Let Her Pay",
    "de": "Never Let Her Pay",
    "it": "Never Let Her Pay"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create a Never Let Her Pay restaurant comedy using @Video1 for the exact shot sequence, camera framing, restaurant and kitchen scenery, supporting cast, action timing and audio. @Image1 replaces only the seated male diner wearing the white dinner jacket, holding the black pouch and reacting to the waiter in the reference. Do not replace the waiter, the date, her hand holding the payment card or any other supporting person. Keep the uploaded identity assigned only to the white-jacket diner throughout every close-up, table shot, pouch reveal and kitchen shot. Preserve the uploaded subject’s recognizable face, hair, features and build, adapting the white dinner jacket naturally. Never retain the original diner’s face or identity. Follow the sequence: stop the date from paying, confidently offer to pay, open the black pouch, reveal the yellow-and-green kitchen sponge instead of a card, show it to the waiter and move to the kitchen to wash dishes. Keep the sponge, pouch, plate and hand interactions coherent; the sponge is not money or a credit card. A pet, animal or fictional character retains its species and natural anatomy with adapted jacket and gestures. Do not duplicate the uploaded subject into supporting roles. Do not reproduce source captions or add new text, logos or watermarks.",
  "durationSeconds": [
    11
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "9:16"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "11": "NeverLetHerPay/NeverLetHerPayreference.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 1,
  "maxPhotos": 1
},
{
  "id": "te-he-perdido-ai",
  "display": {
    "order": 61,
    "publishedAt": "2026-11-17T13:00:00+08:00",
    "updatedAt": "2026-11-17T13:00:00+08:00",
    "title": "Te He Perdido AI",
    "pageTitle": "Te He Perdido AI Video Generator",
    "seoTitle": "Te He Perdido AI Video Generator | FaceOnTrend",
    "seoDescription": "Make a Te He Perdido AI video with two photos: one on the balcony, one in the dance-floor spotlight. Create the club reunion scene in a 15-second clip.",
    "heroDescription": "Find your person in the crowd. Two photos become the watcher at the balcony rail and the person looking up from the dance-floor spotlight.",
    "shortTitle": "Te He Perdido",
    "category": "Balcony and spotlight",
    "description": "Two photos take the balcony and dance-floor roles in a dramatic club reunion.",
    "collection": "Cinematic",
    "tone": "blue",
    "posterUrl": "/posters/te-he-perdido-ai.webp",
    "showFile": "TeHePerdidoshow1.mp4"
  },
  "title": {
    "en": "Te He Perdido",
    "es": "Te He Perdido",
    "de": "Te He Perdido",
    "it": "Te He Perdido"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create a new Te He Perdido club encounter using @Video1 only for scene timing, camera positions and transitions, night-club lighting, crowd atmosphere and audio. @Image1 replaces only the featured person standing on the elevated balcony behind the metal railing, shown wearing a cap and black shirt in the reference. @Image2 replaces only the featured person on the dance floor, shown in the red-and-blue suit under the spotlight in the reference. Both uploaded subjects are required. Keep Image1 on the balcony and Image2 on the dance floor in every shot; never swap or merge their identities. Preserve the uploaded subjects’ own recognizable facial features, hairstyles, clothing and appearance, rather than copying source faces, outfits or character costumes. Follow the reference sequence: balcony reaction and railing shot, over-the-shoulder look toward the crowded blue-lit dance floor, spotlight reveal and upward look from the floor. Keep each identity coherent in wide shots and close-ups. Neither original featured person may remain. Background club guests remain supporting figures; never duplicate either uploaded subject into the crowd. A pet, animal or fictional character retains its species and natural anatomy, with posture and gestures adapted appropriately. Keep the balcony, railing and dance-floor positions coherent. Do not reproduce source captions or add new text, logos or watermarks.",
  "durationSeconds": [
    15
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "9:16"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "15": "TeHePerdido/TeHePerdidoreference.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 2,
  "maxPhotos": 2
},
{
  "id": "jingle-bell-brazil-dance-ai",
  "display": {
    "order": 62,
    "publishedAt": "2026-11-17T13:30:00+08:00",
    "updatedAt": "2026-11-17T13:30:00+08:00",
    "title": "Jingle Bell Brazil Dance AI",
    "pageTitle": "Jingle Bell Brazil Dance AI Video Generator",
    "seoTitle": "Jingle Bell Brazil Dance AI Video Generator | FaceOnTrend",
    "seoDescription": "Create a Jingle Bell Brazil Dance AI video with 1–3 photos. Cast Left, Center and Right for the synchronized Christmas routine under blue lights.",
    "heroDescription": "Bring your own crew to the blue-lit Christmas dance. Upload 1–3 photos for Left, Center and Right, then follow the Jingle Bell Brazil routine together.",
    "shortTitle": "Jingle Bell Brazil",
    "category": "Christmas funk dance",
    "description": "Up to three photos become a synchronized Christmas dance crew under blue lights.",
    "collection": "Dance & music",
    "tone": "blue",
    "posterUrl": "/posters/jingle-bell-brazil-dance-ai.webp",
    "showFile": "JingleBellBrazilDanceshow1.mp4"
  },
  "title": {
    "en": "Jingle Bell Brazil Dance",
    "es": "Jingle Bell Brazil Dance",
    "de": "Jingle Bell Brazil Dance",
    "it": "Jingle Bell Brazil Dance"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create a new Jingle Bell Brazil Christmas dance using @Video1 only for choreography, timing, audio, camera framing, blue LED lighting and festive scene. There are three dance positions: viewer-left, center and viewer-right. Uploaded images define only their explicitly assigned dancers. Preserve every uploaded subject’s recognizable face, hair, appearance, species and natural anatomy. Adapt festive Santa hats and clothing naturally, but do not copy the source dancers’ identities, black face masks or hidden faces. Show uploaded identities clearly. Any position without an uploaded photo must be occupied by a new fictional AI dancer unrelated to every source person and uploaded subject. Never retain a reference-video person, face, mask-covered source identity or likeness, even when only one or two photos are provided. Do not clone uploaded subjects into unfilled positions. Follow the still opening pose, synchronized arm crosses, chest taps, hand-to-mouth gestures and rhythmic bounces. Keep each identity and position stable throughout. A pet, animal or fictional character remains its own species, with anatomy-appropriate dance motions. Do not add extra dancers beyond the three positions, text, logos or watermarks.",
  "durationSeconds": [
    15
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "9:16"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "15": "JingleBellBrazilDance/JingleBellBrazilDancereference.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 1,
  "maxPhotos": 3
},
{
  "id": "lil-yachty-walkout-ai",
  "display": {
    "order": 63,
    "publishedAt": "2026-11-17T14:00:00+08:00",
    "updatedAt": "2026-11-17T14:00:00+08:00",
    "title": "Lil Yachty Walkout AI",
    "pageTitle": "Lil Yachty Walkout AI Video Generator",
    "seoTitle": "Lil Yachty Walkout AI Video Generator | FaceOnTrend",
    "seoDescription": "Create a Lil Yachty Walkout AI video from one photo. Replace the white-clad lead in a festival stage entrance, mic raise and runway walk toward the crowd.",
    "heroDescription": "Your photo takes the white-clad lead’s place. Walk out from backstage, raise the mic and stride down the festival runway with the crowd ahead.",
    "shortTitle": "Lil Yachty",
    "category": "Festival stage walkout",
    "description": "One photo becomes the foreground performer making a confident festival stage walkout.",
    "collection": "Cinematic",
    "tone": "blue",
    "posterUrl": "/posters/lil-yachty-walkout-ai.webp",
    "showFile": "LilYachtyWalkoutshow.mp4"
  },
  "title": {
    "en": "Lil Yachty Walkout",
    "es": "Lil Yachty Walkout",
    "de": "Lil Yachty Walkout",
    "it": "Lil Yachty Walkout"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Create a Lil Yachty festival walkout video using @Video1 only for choreography, performance timing, cuts, camera movement, backstage curtains, stage runway, festival crowd and audio. @Image1 replaces only the foreground lead performer in the white shirt and pale ripped trousers, wearing a dark bucket hat in the reference. Do not replace the black-clad person following behind, crew members or audience. Keep the uploaded identity assigned to this lead throughout the backstage entrance, microphone raise, high-stepping runway walk and side or rear views facing the crowd. Preserve the uploaded subject’s recognizable face, hair, build, clothing and distinguishing features rather than inheriting the source lead’s face, identity, outfit graphics or hairstyle. Never retain the original lead’s likeness in any shot, and never copy the uploaded subject into the entourage or audience. Reproduce the confident pacing, rhythmic steps, arm gestures and microphone handling only as shown in the reference. Keep the performer coherent across camera angles and maintain natural stage perspective. A pet, animal or fictional character retains its species and natural anatomy, with performance gestures adapted appropriately rather than forcing a human body. Do not add extra lead performers, captions, logos or watermarks.",
  "durationSeconds": [
    24
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "9:16"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "24": "LilYachtyWalkout/LilYachtyWalkoutreference9x16.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 1,
  "maxPhotos": 1
},
{
  "id": "skibidi-babidi-boo-freestyle-ai",
  "display": {
    "order": 64,
    "publishedAt": "2026-11-18T11:34:10+08:00",
    "updatedAt": "2026-11-18T11:34:10+08:00",
    "title": "Skibidi Babidi Boo Freestyle AI",
    "pageTitle": "Skibidi Babidi Boo Freestyle AI Video Generator",
    "seoTitle": "Skibidi Babidi Boo Freestyle AI Generator | FaceOnTrend",
    "seoDescription": "Make a Skibidi Babidi Boo Freestyle AI video from one photo. Take the studio mic and perform the Hibidi Skibidi rap in a 30-second clip.",
    "heroDescription": "Take the mic for the Hibidi Skibidi freestyle. Your photo becomes the studio performer, from the exaggerated expressions to the beat-matched hand gestures.",
    "shortTitle": "Skibidi Babidi Boo Freestyle",
    "category": "Studio freestyle",
    "description": "One photo takes the studio mic for the Skibidi Babidi Boo freestyle.",
    "collection": "Dance & music",
    "tone": "cyan",
    "posterUrl": "/posters/skibidi-babidi-boo-freestyle-ai.webp",
    "showFile": "SkibidiBabidiBooshow.mp4"
  },
  "title": {
    "en": "Skibidi Babidi Boo Freestyle",
    "es": "Skibidi Babidi Boo Freestyle",
    "de": "Skibidi Babidi Boo Freestyle",
    "it": "Skibidi Babidi Boo Freestyle"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Use @Video1 for the studio microphone, booth lighting, camera framing, original sound and performance timing. @Image1 replaces the single teal-shirted performer throughout the freestyle. Preserve the uploaded subject’s recognizable facial features, hair, outfit and proportions. Follow the visible mouth rhythm, expressive cheeks, temple taps and hand gestures, adapting them to the uploaded subject. Keep the same identity through close-ups and head turns. Leave the microphone and booth in place. Do not add extra performers, captions or watermarks. If the subject is a pet or fictional character, preserve its species and anatomy and adapt the gestures naturally.",
  "durationSeconds": [
    30
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "16:9"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "30": "SkibidiBabidiBoo/SkibidiBabidiBooreference-30s.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 1,
  "maxPhotos": 1
},
{
  "id": "gta-5-goodbye-ai",
  "display": {
    "order": 65,
    "publishedAt": "2026-11-18T11:34:10+08:00",
    "updatedAt": "2026-11-18T11:34:10+08:00",
    "title": "GTA 5 Goodbye AI",
    "pageTitle": "GTA 5 Goodbye AI Video Generator",
    "seoTitle": "GTA 5 Goodbye AI Video Generator | FaceOnTrend",
    "seoDescription": "Make a GTA 5 Goodbye AI video from one photo. Take the departing character’s role on the sunset pier while the three GTA 5 leads stay in place.",
    "heroDescription": "Step onto the sunset pier for a farewell to Los Santos. Your photo takes the place of the departing character at the far right of the opening group shot.",
    "shortTitle": "GTA 5 Goodbye",
    "category": "Sunset pier farewell",
    "description": "One photo takes the departing role in a golden-hour farewell on the pier.",
    "collection": "Cinematic",
    "tone": "amber",
    "posterUrl": "/posters/gta-5-goodbye-ai.webp",
    "showFile": "gtagoodbyeshow.mp4"
  },
  "title": {
    "en": "GTA 5 Goodbye",
    "es": "GTA 5 Goodbye",
    "de": "GTA 5 Goodbye",
    "it": "GTA 5 Goodbye"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "nanoApiModel": "seedance-2.5",
  "nanoApiFixedReferenceImages": ["GTA5Goodbye/Trevor.png", "GTA5Goodbye/Michael.png", "GTA5Goodbye/Franklin.png", "GTA5Goodbye/gta5.png", "GTA5Goodbye/gta6.png"],
  "prompt": `Create a new 15-second cinematic sunset pier farewell video. Format: 16:9, horizontal. Use @Video1 as a visual reference for the sunset pier, wardrobe, camera language and atmosphere. Follow the 15-second shot plan below. Do not reuse the reference footage or its timing.

@Image1: the departing guest on the far right of the opening group shot. Preserve the uploaded subject's identity and recognizable appearance throughout.
@Image2: the supporting person at the viewer's left in the opening wide shot. Use the face and hair from this photo.
@Image3: the supporting person in the dark suit who hands the guest the game case. Use the face and hair from this photo.
@Image4: the supporting person closest to the guest who hands over the car keys. Use the face and hair from this photo.
@Image5: artwork for the blue PS4 GTA V game case.
@Image6: cover for the blue PS5 GTA VI game case.
Keep the three supporting characters' outfits consistent with @Video1. Their portraits define identity independently of the clothes visible in those portraits. Keep the three faces recognizable and distinct from one another and from the guest.

0–3s: Golden sunset on a wooden pier. The three supporting people from @Image2, @Image3 and @Image4 gather around the guest. The person from @Image3 hands the guest one blue PS5 GTA VI case with the @Image6 cover.
3–4s: Over-the-shoulder close-up of the guest holding the same PS5 GTA VI case. Show the @Image6 cover clearly.
4–6s: The three characters gently pat the guest's shoulders in farewell.
6–8s: The person from @Image4 hands the guest car keys. A pink-to-blue gradient vintage sports car waits nearby.
8–10s: Emotional close-up. A tear rolls down the guest's cheek.
10–11s: Inside the car, the blue PS4 GTA V case with the @Image5 cover is already on the black leather passenger seat. The guest puts the same blue PS5 GTA VI case from the pier on top of it.
11–12s: Close-up of two separate blue cases. The PS5 GTA VI case with @Image6 is on top, offset toward the front right. The PS4 GTA V case with @Image5 is underneath, offset toward the back left, with part of its distinct cover visible. Never merge the covers or swap the order.
12–13.5s: The three supporting people from @Image2, @Image3 and @Image4 watch the same sports car drive away from the pier.
13.5–15s: Aerial shot of the same car on a coastal road with palm trees, beach and a pink-purple sunset sky.

Maintain consistent faces, wardrobe, car design and scene continuity. Replace only the departing guest with @Image1. The original guest never appears, including in reflections and close-ups. If the guest is a pet or fictional character, preserve its species and anatomy and adapt its gestures. Use the two cover images only as artwork on their matching cases. Cinematic lighting, natural motion, smooth cuts, and an emotional farewell. No added subtitles, overlays or watermarks.`,
  "durationSeconds": [
    15
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "16:9"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "15": "GTA5Goodbye/GTA5Goodbyereference-30s-16x9.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 1,
  "maxPhotos": 1
},
{
  "id": "james-bond-reveal-ai",
  "display": {
    "order": 66,
    "publishedAt": "2026-11-18T11:34:10+08:00",
    "updatedAt": "2026-11-19T10:50:16+08:00",
    "title": "James Bond Reveal AI",
    "pageTitle": "James Bond Reveal AI Video Generator",
    "seoTitle": "James Bond Reveal AI Video Generator | FaceOnTrend",
    "seoDescription": "Make a James Bond Reveal AI video from one photo. Put your subject in a black tuxedo for a shadowy 007-style reveal with dramatic side lighting.",
    "heroDescription": "A single light finds your subject in a dark frame. Upload one photo for a tuxedo reveal that builds to a sharp, half-lit close-up.",
    "shortTitle": "James Bond Reveal",
    "category": "Secret agent reveal",
    "description": "One portrait becomes the lead of a tuxedo reveal under a narrow beam of light.",
    "collection": "Cinematic",
    "tone": "slate",
    "posterUrl": "/posters/james-bond-reveal-ai.webp",
    "showFile": "NewJamesBondRevealshow.mp4"
  },
  "title": {
    "en": "James Bond Reveal",
    "es": "James Bond Reveal",
    "de": "James Bond Reveal",
    "it": "James Bond Reveal"
  },
  "model": "wan3.0-video",
  "provider": "nanoapi",
  "prompt": "Use @Video1 for the dark opening, sparse sound, tuxedo styling, reveal timing and high-contrast camera framing. @Image1 is the only identity for the featured agent. Fit the uploaded subject into a black tuxedo, white shirt and bow tie while preserving recognizable face, hairstyle and natural proportions. Build from near darkness into the reference’s warm sidelight and hold the calm close-up. Keep the emphasis on the face, silhouette and shifting light. Do not copy the source performer’s identity or add announcement text, logos or watermarks. For a pet or fictional character, preserve its species and anatomy and adapt the tuxedo and pose to fit.",
  "durationSeconds": [
    10
  ],
  "resolutions": [
    "480P",
    "720P",
    "1080P"
  ],
  "aspectRatios": [
    "16:9"
  ],
  "audio": true,
  "promptExtend": false,
  "referenceByDuration": {
    "10": "NewJamesBondReveal/NewJamesBondRevealreference.mp4"
  },
  "trustedReferenceUrlPrefixes": [],
  "generationMode": "reference-edit",
  "minPhotos": 1,
  "maxPhotos": 1
},
{
  id: "pet-taxi-ai",
  display: {
    order: 67,
    publishedAt: "2026-11-19T14:46:50+08:00",
    updatedAt: "2026-11-19T16:50:51+08:00",
    title: "Pet Taxi AI",
    pageTitle: "Pet Taxi AI Video Generator",
    seoTitle: "Pet Taxi AI Video Generator | FaceOnTrend",
    seoDescription: "Create a Pet Taxi AI video from two photos. Cast a passenger and turn your pet into a giant ride in a five-second pickup on a Japanese city street.",
    heroDescription: "Turn two photos into a five-second Pet Taxi video. Your passenger waves down a giant pet on a Japanese city street and rides off on its back.",
    shortTitle: "Pet Taxi",
    category: "Pet comedy",
    description: "Hail a giant pet, climb aboard and race down a Japanese city street.",
    collection: "Comedy",
    tone: "amber",
    defaultResolution: "480P",
    posterUrl: "/posters/pet-taxi-ai.webp",
    showFile: "peitaxishow.mp4",
  },
  title: { en: "Pet Taxi AI", es: "Pet Taxi AI", de: "Pet Taxi AI", it: "Pet Taxi AI" },
  model: "wan3.0-video",
  provider: "nanoapi",
  nanoApiModel: "seedance-2.5",
  prompt: `Create a 5-second vertical photorealistic comedy clip in one continuous shot. Show exactly one human and one giant orange tabby cat in the entire video. The Japanese city sidewalk is empty. Keep all storefronts and windows free of visible people, reflections of people, and human figures.

0–1s: Film from behind the only person, an adult in a navy jacket. They stand at the curb with their back to the camera and raise one hand. A giant orange tabby runs toward the camera from down the sidewalk. When standing, the cat’s shoulders are higher than the person’s head.

1–3.3s: The cat stops beside that same person, turns to face down the street, and crouches. In full view, follow the person stepping away from the curb and climbing onto the cat’s back. Once they are seated, the spot where they were standing is empty.

3.3–4.2s: The same rider, still seated on the cat, looks back over their shoulder directly at the camera, smiles, and raises two fingers in a clear peace sign.

4.2–5s: The cat stands and runs away with the rider on its back. Keep the curb empty as both recede together.

Track the same person continuously from the opening wave through the mount, the peace sign, and the departure. Keep their clothing and appearance consistent. At every moment, there is only one human body in the frame.`,
  durationSeconds: [5],
  resolutions: ["480P", "720P"],
  aspectRatios: OUTPUT_ASPECT_RATIOS,
  audio: true,
  promptExtend: false,
  referenceByDuration: {},
  trustedReferenceUrlPrefixes: [],
  generationMode: "reference-images",
  minPhotos: 2,
  maxPhotos: 2,
},
{
  id: "oh-my-carne-asada-ai",
  display: {
    order: 68,
    publishedAt: "2026-11-20T12:35:33+08:00",
    updatedAt: "2026-11-20T12:35:33+08:00",
    title: "Oh My Carne Asada AI",
    pageTitle: "Oh My Carne Asada AI Video Generator",
    seoTitle: "Oh My Carne Asada AI Video Generator | FaceOnTrend",
    seoDescription: "Make an Oh My Carne Asada AI video from one pet photo. Give your dog or cat the singing chihuahua's howl, wide-eyed stare and grin in a vertical clip.",
    heroDescription: "Give your pet a solo. One photo turns your dog, cat or even you into the star of a dramatic howl, a wide-eyed stare and a mischievous grin.",
    shortTitle: "Carne Asada",
    category: "Singing pet meme",
    description: "Your pet throws its head back for a big howl, locks eyes with the camera and ends on a grin.",
    collection: "Comedy",
    tone: "amber",
    posterUrl: "/posters/oh-my-carne-asada-ai.webp",
    showFile: "OhMyCarneAsadashow1.mp4",
  },
  title: { en: "Oh My Carne Asada AI", es: "Oh My Carne Asada AI", de: "Oh My Carne Asada AI", it: "Oh My Carne Asada AI" },
  model: "wan3.0-video",
  provider: "nanoapi",
  prompt: "Create a vertical, single-subject singing pet comedy clip. @Image1 is the only identity and visual source for the performer. Preserve the pet's species, anatomy, fur, markings, ears and muzzle, or the adult person's facial features and appearance. Keep the same recognizable performer throughout. Use @Video1 solely for the performance movements and original sound: follow the head tilt and long howl, the return to a forward stare, the lively mouth movements and the closing grin. Match the original audio cues and timing, synchronizing the mouth and reactions to the sound. Stage a chest-up close-up in the natural setting suggested by @Image1, with believable lighting and a stable, full-frame background. If the photo has no usable setting, create a softly blurred, warm neutral living room. Keep the background natural and neutral-toned from start to finish. Exclude all reference backgrounds or pixels, the original dog's identity, green screen, chroma-key color, green spill or outlines, flat color backdrops, source text, and added characters or captions. Keep the pose and expressions playful and appropriate for the uploaded subject's anatomy.",
  durationSeconds: [13],
  resolutions: ["480P", "720P", "1080P"],
  aspectRatios: ["9:16"],
  audio: true,
  promptExtend: false,
  referenceByDuration: { 13: "OhMyCarneAsada/OhMyCarneAsadareference-neutral.mp4" },
  trustedReferenceUrlPrefixes: [],
  generationMode: "reference-edit",
  minPhotos: 1,
  maxPhotos: 1,
},
{
  id: "riding-lion-ai",
  display: {
    order: 69,
    publishedAt: "2026-11-20T16:56:52+08:00",
    updatedAt: "2026-11-20T16:56:52+08:00",
    title: "Riding Lion AI",
    pageTitle: "Riding Lion AI Video Generator",
    seoTitle: "Riding Lion AI Video Generator | FaceOnTrend",
    seoDescription: "Make a Riding Lion AI video from one photo. Your subject meets a lion on a dark road and rides toward the camera in a five-second vertical clip.",
    heroDescription: "A lion catches up on a quiet night road. Add one photo to become the calm rider who climbs onto its back and rides toward the camera.",
    shortTitle: "Riding Lion",
    category: "Nighttime lion ride",
    description: "One photo becomes the rider in a nighttime encounter with a lion.",
    collection: "Comedy",
    tone: "amber",
    posterUrl: "/posters/riding-lion-ai.webp",
    showFile: "RidingLionshow.mp4",
  },
  title: { en: "Riding Lion AI", es: "Riding Lion AI", de: "Riding Lion AI", it: "Riding Lion AI" },
  model: "wan3.0-video",
  provider: "nanoapi",
  prompt: "Create a short fictional vertical lion-riding scene. @Image1 supplies the only identity for the human rider in @Video1. Replace only that person, from the opening walk with the bottle through the turn toward the lion, the mount, and the ride toward the camera. Keep the uploaded subject recognizable and consistent in all frames, including the face, hair, outfit and proportions. If the uploaded subject is a pet or fictional character, preserve its species, anatomy and recognizable features while adapting the rider's posture. Show exactly one rider and one lion. Preserve the lion from @Video1, including its mane, coat, size, four-legged gait, position relative to the rider, and the direction of approach. Keep the dark road, camera framing, staging, bottle, sequence timing and audio cues from the reference. Keep the rider's contact and balance coherent as they climb on. The lion remains an unharmed animal and never attacks. Exclude the source person's identity in every shot, and do not add extra people, other lions, captions, logos or watermarks.",
  durationSeconds: [5],
  resolutions: ["480P", "720P", "1080P"],
  aspectRatios: ["9:16"],
  audio: true,
  promptExtend: false,
  referenceByDuration: { 5: "RidingLion/RidingLionreference.mp4" },
  trustedReferenceUrlPrefixes: [],
  generationMode: "reference-edit",
  minPhotos: 1,
  maxPhotos: 1,
},
{
  id: "dropped-truck-gta-6-ai",
  display: {
    order: 70,
    publishedAt: "2026-11-21T19:55:33+08:00",
    updatedAt: "2026-11-21T19:55:33+08:00",
    title: "Dropped Truck GTA 6 AI",
    pageTitle: "Dropped Truck GTA 6 AI Video Generator",
    seoTitle: "Dropped Truck GTA 6 AI Video Generator | FaceOnTrend",
    seoDescription: "Make a Dropped Truck GTA 6 AI video from one vehicle photo. Replace the black pickup in a 10-second downtown burnout with your car or truck.",
    heroDescription: "Put your ride in the Dropped Truck GTA 6 trend. Upload one vehicle photo to replace the black lowered pickup in a 10-second downtown burnout edit.",
    shortTitle: "Dropped Truck",
    category: "Downtown burnout",
    description: "Your vehicle takes the black pickup’s place in a sideways slide through downtown.",
    collection: "Cinematic",
    tone: "amber",
    posterUrl: "/posters/dropped-truck-gta-6-ai.webp",
    showFile: "DroppedTruckGTA6show.mp4",
  },
  title: { en: "Dropped Truck GTA 6 AI", es: "Dropped Truck GTA 6 AI", de: "Dropped Truck GTA 6 AI", it: "Dropped Truck GTA 6 AI" },
  model: "wan3.0-video",
  provider: "nanoapi",
  nanoApiModel: "seedance-2.5",
  prompt: "Create a 10-second photoreal 16:9 video. In @Video1, replace only the foreground black lowered single-cab pickup with the vehicle in @Image1, from the opening rear chase angle through the smoky slide, the front and side passes, and the final close tracking shot. Use @Image1 as the sole reference for the replacement vehicle. Preserve its body style, paint, wheels, lights, proportions and ride height across every angle, reflection and cut. Ignore the photo background and any people in it. Show one consistent lead vehicle throughout. Remove the original black pickup entirely from that role in every shot, including during smoke and motion blur. Keep the downtown street, buildings, lighting, helicopter, parked cars and background traffic as staged in @Video1. Follow the reference camera angles, movement and cuts, with natural perspective, believable wheel motion and scene lighting. Keep the original framing as close as possible within the 16:9 output. Generate synchronized engine, tire and street ambience with no added music, captions or watermarks.",
  durationSeconds: [10],
  resolutions: ["480P", "720P", "1080P"],
  aspectRatios: ["16:9"],
  audio: true,
  promptExtend: false,
  referenceByDuration: { 10: "DroppedTruckGTA6/DroppedTruckGTA6reference.mp4" },
  trustedReferenceUrlPrefixes: [],
  generationMode: "reference-edit",
  minPhotos: 1,
  maxPhotos: 1,
},
{
  id: "bandit-juice-wrld-ai",
  display: {
    order: 71,
    publishedAt: "2026-11-22T14:42:31+08:00",
    updatedAt: "2026-11-22T14:42:31+08:00",
    title: "Bandit Juice WRLD AI",
    pageTitle: "Bandit Juice WRLD AI Video Generator",
    seoTitle: "Bandit Juice WRLD AI Video Generator | FaceOnTrend",
    seoDescription: "Create a Bandit Juice WRLD AI video from two photos. Cast the night and blue studio performer and the golden grass performer in a 15-second rap edit.",
    heroDescription: "Cast two performers in the Bandit trend. One photo takes the night and blue studio scenes, and the other takes the golden grass scene.",
    shortTitle: "Bandit",
    category: "Rap performance edit",
    description: "Two photos become the performers in a rap edit that cuts from blue studio lights to tall golden grass.",
    collection: "Dance & music",
    tone: "blue",
    posterUrl: "/posters/bandit-juice-wrld-ai.webp",
    showFile: "BanditJuiceWRLDshow.mp4",
  },
  title: { en: "Bandit Juice WRLD AI", es: "Bandit Juice WRLD AI", de: "Bandit Juice WRLD AI", it: "Bandit Juice WRLD AI" },
  model: "wan3.0-video",
  provider: "nanoapi",
  nanoApiModel: "seedance-2.5",
  prompt: "Create an original 15-second vertical rap-performance edit guided by @Video1. Use the reference to follow the sequence of settings, camera cuts, gestures and mouth-movement cues. The first featured role is the dark-haired performer in a plaid top and dark vest in the night lawn and blue-lit studio, including the return to the lawn. The second featured role is the blonde performer in a light striped top in the field of golden grass and her closing close-up. Apply the role assignments below throughout, including any wider shots or cutaways where either role appears. Preserve each uploaded person's recognizable face, hair, age and build. If a photo shows a pet, cartoon character or fictional character, preserve its own species or anatomy and distinctive features while adapting the movement naturally. Keep both featured roles distinct. Create new fictional background extras for the brief bike cutaway and wide shots. Exclude source identities and uploaded-subject duplicates from every shot. Keep the vertical framing, performance pacing and lighting shifts, with synchronized audio cues and no added narration, overlay text or watermarks.",
  durationSeconds: [15],
  resolutions: ["480P", "720P", "1080P"],
  aspectRatios: ["9:16"],
  audio: true,
  promptExtend: false,
  referenceByDuration: { 15: "BanditJuiceWRLD/BanditJuiceWRLDreference.mp4" },
  trustedReferenceUrlPrefixes: [],
  generationMode: "reference-edit",
  minPhotos: 2,
  maxPhotos: 2,
},
{
  id: "waiting-on-my-fries-ai",
  display: {
    order: 72,
    publishedAt: "2026-11-23T11:01:53+08:00",
    updatedAt: "2026-11-23T11:01:53+08:00",
    title: "Waiting On My Fries AI",
    pageTitle: "Waiting On My Fries AI Video Generator",
    seoTitle: "Waiting On My Fries AI Video Generator | FaceOnTrend",
    seoDescription: "Make a Waiting On My Fries AI video from one or two photos. Cast the counter dancer and the coworker who forgot the fries in a vertical taco shop skit.",
    heroDescription: "Put your photo behind the taco shop counter. Dance to stall for time while your coworker hurries to make the missing fries.",
    shortTitle: "Waiting On My Fries",
    category: "Taco shop comedy",
    description: "Cast the counter dancer and optionally the coworker in the missing-fries skit.",
    collection: "Comedy",
    tone: "blue",
    posterUrl: "/posters/waiting-on-my-fries-ai.webp",
    showFile: "waitingonmyfriesshow.mp4",
  },
  title: { en: "Waiting On My Fries AI", es: "Waiting On My Fries AI", de: "Waiting On My Fries AI", it: "Waiting On My Fries AI" },
  model: "wan3.0-video",
  provider: "nanoapi",
  prompt: "Create a new vertical 9:16 taco-shop comedy based on the staging, timing, camera and gestures in @Video1. Keep a single handheld viewpoint on the customer side of the counter. The customer stays off camera. The main worker closest to camera wears a white shirt and blue apron. Follow that worker through the missing-fries conversation, the slow deadpan dance and the final reaction. The coworker follows the actions of the worker in the dark shirt and blue apron, including the fryer cutaway. Keep the two roles distinct when the camera pans or either worker turns away. Preserve each uploaded subject's recognizable features and appearance consistently. For a pet or stylized subject, retain its species, markings or design and adapt the motion naturally. Re-create the setting and action without retaining the source workers' identities, copying source frames, or duplicating an uploaded subject. Use the reference audio as a cue for timing and reactions. Do not add captions, branding, watermarks or extra people.",
  durationSeconds: [22],
  resolutions: ["480P", "720P", "1080P"],
  aspectRatios: ["9:16"],
  audio: true,
  promptExtend: false,
  referenceByDuration: { 22: "WaitingOnMyFries/waitingonmyfriesreference.mp4" },
  trustedReferenceUrlPrefixes: [],
  generationMode: "reference-edit",
  minPhotos: 1,
  maxPhotos: 2,
},
{
  id: "the-box-ai",
  display: {
    order: 73,
    publishedAt: "2026-11-23T11:01:53+08:00",
    updatedAt: "2026-11-23T11:01:53+08:00",
    title: "The Box AI",
    pageTitle: "The Box AI Video Generator",
    seoTitle: "The Box AI Video Generator | FaceOnTrend",
    seoDescription: "Make your own The Box AI video from one photo. Dance through the night parking-lot car flip, then take the podium in a widescreen music-video edit.",
    heroDescription: "Your photo takes the lead in a night parking lot dance, a staged car flip behind you, and a deadpan cut to the press podium.",
    shortTitle: "The Box",
    category: "Cinematic music edit",
    description: "One photo becomes the same performer in the parking lot and at the press podium.",
    collection: "Cinematic",
    tone: "slate",
    posterUrl: "/posters/the-box-ai.webp",
    showFile: "theboxshow.mp4",
  },
  title: { en: "The Box AI", es: "The Box AI", de: "The Box AI", it: "The Box AI" },
  model: "wan3.0-video",
  provider: "nanoapi",
  prompt: "Create a fictional widescreen music-video parody using @Video1 only as a guide for camera movement, lighting, edits, staging and performance timing. @Image1 is the sole lead in the opening close shot, the night parking-lot dance and the blue-curtain press podium sequence. Preserve the uploaded subject's recognizable face, hair, outfit, body shape or animal markings in every shot. Adapt gestures to non-human anatomy and keep the same identity throughout. The lead dances calmly while a yellow car flips and a stylized movie fireball appears in the background as a staged visual effect. Follow the cut to the same performer delivering a deadpan podium performance against blue curtains with a fictional backdrop. Keep any bystanders out of frame and never retain, duplicate or revert to the source performer. Use the reference audio only to guide pacing and mouth timing. Keep the main action clean of captions, graphics, branding and watermarks. Continue the final shot through the end instead of copying the source end card.",
  durationSeconds: [19],
  resolutions: ["480P", "720P", "1080P"],
  aspectRatios: ["16:9"],
  audio: true,
  promptExtend: false,
  referenceByDuration: { 19: "thebox/theboxreference.mp4" },
  trustedReferenceUrlPrefixes: [],
  generationMode: "reference-edit",
  minPhotos: 1,
  maxPhotos: 1,
},
{
  id: "eight-legends-ai",
  display: {
    order: 74,
    publishedAt: "2026-11-23T11:12:54+08:00",
    updatedAt: "2026-11-23T11:12:54+08:00",
    title: "Eight Legends AI",
    pageTitle: "Eight Legends AI Video Generator",
    seoTitle: "Eight Legends AI Video Generator | FaceOnTrend",
    seoDescription: "Make an Eight Legends AI video from 1–3 photos. Cast the sequential black-and-white portraits in a vertical cinematic montage.",
    heroDescription: "Cast up to three portraits in a black-and-white montage. Each subject emerges from darkness, slowly turns and fades into the next shot.",
    shortTitle: "Eight Legends",
    category: "Monochrome portrait montage",
    description: "One to three photos become a sequence of dramatic black-and-white portraits.",
    collection: "Cinematic",
    tone: "slate",
    posterUrl: "/posters/eight-legends-ai.webp",
    showFile: "EightLegendsshow.mp4",
  },
  title: { en: "Eight Legends AI", es: "Eight Legends AI", de: "Eight Legends AI", it: "Eight Legends AI" },
  model: "wan3.0-video",
  provider: "nanoapi",
  prompt: "Create a new vertical 9:16 black-and-white portrait montage following the pacing and head turns of @Video1. Keep exactly three successive individual portraits, one subject on screen at a time. Match the first, middle and final portrait beats. Hold the camera still against a pure black background with hard side lighting and subtle film grain. Each subject emerges from black, makes a restrained turn or glance and fades out on the corresponding reference cue. Preserve the uploaded subject's recognizable face, hair, proportions and distinctive clothing or markings. If the subject is a pet or illustrated character, retain its species and design and adapt the head turn to its anatomy. Use the video for motion, staging and transitions only. Do not retain any source performer's identity, duplicate an uploaded subject, or add extra people, logos or captions. Keep the sequence silent, without narration, music or spoken words.",
  durationSeconds: [13],
  resolutions: ["480P", "720P", "1080P"],
  aspectRatios: ["9:16"],
  audio: false,
  promptExtend: false,
  referenceByDuration: { 13: "EightLegends/EightLegendsreference.mp4" },
  trustedReferenceUrlPrefixes: [],
  generationMode: "reference-edit",
  minPhotos: 1,
  maxPhotos: 3,
},
{
  id: "ice-ice-baby-dance-ai",
  display: {
    order: 75,
    publishedAt: "2026-11-23T16:29:34+08:00",
    updatedAt: "2026-11-23T16:29:34+08:00",
    title: "Ice Ice Baby Dance AI",
    pageTitle: "Ice Ice Baby Dance AI Video Generator",
    seoTitle: "Ice Ice Baby Dance AI Video Generator | FaceOnTrend",
    seoDescription: "Make an Ice Ice Baby Dance AI video with one or two photos. Pick the left or right dancer and create a 12-second vertical duo dance.",
    heroDescription: "Cast yourself or a friend in the Ice Ice Baby duo. Pick either dancer position or fill both, then follow the synchronized steps on a rain-slick outdoor court.",
    shortTitle: "Ice Ice Baby Dance",
    category: "Duo dance",
    description: "Take either side in a synchronized outdoor duo. Add one photo or cast both dancers.",
    collection: "Dance & music",
    tone: "blue",
    posterUrl: "/posters/ice-ice-baby-dance-ai.webp",
    showFile: "iceicebabyshow.mp4",
  },
  title: { en: "Ice Ice Baby Dance AI", es: "Ice Ice Baby Dance AI", de: "Ice Ice Baby Dance AI", it: "Ice Ice Baby Dance AI" },
  model: "wan3.0-video",
  provider: "nanoapi",
  nanoApiModel: "seedance-2.5",
  prompt: "Create a 12-second vertical dance clip with exactly two performers. Use @Video1 only for the synchronized choreography, timing, camera framing, audio cues, and outdoor court setting. Rebuild the footage from scratch. The role assignments below determine the cast. Keep uploaded identities distinct and recognizable from the opening frame through the final beat, including turns and wide shots. If an uploaded subject is a pet, animal, or illustrated character, preserve its species and defining features. Adapt the steps to its anatomy and keep it in its assigned position. Never duplicate an uploaded subject into the empty position. Never retain, reconstruct or briefly reveal either original reference dancer in any frame, including their likeness, silhouette, distinctive clothes, or reflections. Keep the same two performers in their assigned positions through the routine and keep their feet visible. Keep the background free of people. No added cuts, text overlays or logos.",
  durationSeconds: [12],
  resolutions: ["720P"],
  aspectRatios: ["9:16"],
  audio: true,
  promptExtend: false,
  referenceByDuration: { 12: "iceicebaby/iceicebabyreference.mp4" },
  trustedReferenceUrlPrefixes: [],
  generationMode: "reference-edit",
  minPhotos: 1,
  maxPhotos: 2,
},
{
  id: "365-elevator-ai",
  display: {
    order: 76,
    publishedAt: "2026-11-25T10:46:39+08:00",
    updatedAt: "2026-11-25T10:46:39+08:00",
    title: "365 Elevator AI",
    pageTitle: "365 Elevator AI Video Generator",
    seoTitle: "365 Elevator AI Video Generator | FaceOnTrend",
    seoDescription: "Recreate the Sampagne 365 Elevator trend from two photos. Cast the waiting person and the guest who walks in for a 14-second elevator edit.",
    heroDescription: "One person is already waiting. Another steps in. Cast the pair in the deadpan elevator edit associated with Sampagne's 365.",
    shortTitle: "365 Elevator",
    category: "Elevator duo edit",
    description: "Cast two people in a fixed-camera elevator edit that ends with a shared stare.",
    collection: "Cinematic",
    tone: "slate",
    posterUrl: "/posters/365-elevator-ai.webp",
    showFile: "365Elevatorshow.mp4",
  },
  title: { en: "365 Elevator AI", es: "365 Elevator AI", de: "365 Elevator AI", it: "365 Elevator AI" },
  model: "wan3.0-video",
  provider: "nanoapi",
  nanoApiModel: "seedance-2.5",
  prompt: "Create a new 14-second elevator edit using @Video1 for staging, performance timing, sound cues and framing. Keep one continuous fixed-camera shot of a brushed steel elevator beneath bright horizontal ceiling lights. The waiting person starts alone on the viewer's right in a dark teal puffer jacket. The entering person steps into the shot with their back to the camera, then turns and stands on the viewer's left in a light outfit. Follow the understated reactions in the reference: brief sideways glances, a phone check or small hair adjustment, then a deadpan look toward the camera. Preserve each uploaded subject's face, hair and defining features across every turn. Assign roles by their positions and actions, independent of appearance or gender. Show one waiting person and one entrant throughout their assigned beats, with no additional passengers, duplicate subjects, source likenesses or copied reference frames. Keep the natural lighting and music-led timing. No spoken dialogue, captions, logos, camera changes or added cuts.",
  durationSeconds: [14],
  resolutions: ["480P", "720P", "1080P"],
  aspectRatios: ["4:3"],
  audio: true,
  promptExtend: false,
  referenceByDuration: { 14: "365Elevator/365Elevatorcloudflare.mp4" },
  trustedReferenceUrlPrefixes: [],
  generationMode: "reference-edit",
  minPhotos: 2,
  maxPhotos: 2,
},
{
  id: "heaven-hug-ai",
  display: {
    order: 77,
    publishedAt: "2026-11-27T10:27:56+08:00",
    updatedAt: "2026-11-27T10:27:56+08:00",
    title: "Heaven Hug AI",
    pageTitle: "Heaven Hug AI Video Generator",
    seoTitle: "Heaven Hug AI Video Generator | FaceOnTrend",
    seoDescription: "Create a Heaven Hug AI video from two photos. Bring two people, pets or characters together for a tearful reunion on a stairway above the clouds.",
    heroDescription: "Bring two subjects together on a stairway above the clouds. They walk toward each other and share a quiet, tearful embrace in warm light.",
    shortTitle: "Heaven Hug",
    category: "Cinematic reunion",
    description: "Two photos become a tender reunion on a staircase above the clouds.",
    collection: "Cinematic",
    tone: "amber",
  },
  title: { en: "Heaven Hug AI", es: "Heaven Hug AI", de: "Heaven Hug AI", it: "Heaven Hug AI" },
  model: "wan3.0-video",
  provider: "nanoapi",
  nanoApiModel: "seedance-2.5",
  prompt: `Create a gentle 10-second photorealistic reunion in one continuous shot. @Image1 is the first subject and @Image2 is the second subject. Show exactly those two distinct subjects throughout. Keep each identity recognizable, including the face, age, proportions, fur, markings, clothing or character design. Keep the two identities separate and consistent from the first frame to the last.

0–3s: A wide pale stone staircase rises through soft clouds into warm golden light. The two subjects begin apart on the same broad staircase, one above and one below the central landing. Each looks toward the other and walks toward the landing at a natural pace. Both approach under their own movement.
3–6s: They meet at the landing, pause close together and make eye contact. Human subjects show quiet emotion, with tears welling and a visible tear running down a cheek. Use a gentle three-quarter view to keep their faces and eye contact readable.
6–10s: They close the final space and settle into a sincere, gentle embrace. Hold that moment through the last frame. For a human and a pet, the human kneels and gently holds the pet as it leans or nuzzles in. For two pets, show them walk up to each other and press close, touching heads or nuzzling. Animals retain their natural species and anatomy, stand and move naturally, and show emotion through posture and eye contact.

Soft clouds and warm backlight, subtle camera push-in, continuous movement and stable framing. Keep both subjects visible through the approach and the embrace. Quiet ambient air and a restrained instrumental score without lyrics or voices. No extra subjects, wings, halos, text, logos or watermarks.`,
  durationSeconds: [10],
  resolutions: ["480P", "720P", "1080P"],
  aspectRatios: ["9:16"],
  audio: true,
  promptExtend: false,
  referenceByDuration: {},
  trustedReferenceUrlPrefixes: [],
  generationMode: "reference-images",
  minPhotos: 2,
  maxPhotos: 2,
},
{
  id: "kung-fu-turkey-ai",
  display: {
    order: 78,
    publishedAt: "2026-11-27T10:27:57+08:00",
    updatedAt: "2026-11-27T10:27:57+08:00",
    title: "Kung Fu Turkey AI",
    pageTitle: "Kung Fu Turkey AI Video Generator",
    seoTitle: "Kung Fu Turkey AI Video Generator | FaceOnTrend",
    seoDescription: "Make a Kung Fu Turkey AI video from one photo. Carve the roast, then trade playful moves with the turkey in a 10-second Thanksgiving comedy.",
    heroDescription: "You start carving the roast. It springs off the platter and challenges you to a kung fu showdown where both sides get a turn.",
    shortTitle: "Kung Fu Turkey",
    category: "Thanksgiving comedy",
    description: "A roast turkey comes to life and trades moves with the subject from your photo.",
    collection: "Comedy",
    tone: "amber",
  },
  title: { en: "Kung Fu Turkey AI", es: "Kung Fu Turkey AI", de: "Kung Fu Turkey AI", it: "Kung Fu Turkey AI" },
  model: "wan3.0-video",
  provider: "nanoapi",
  nanoApiModel: "seedance-2.5",
  prompt: `Create a 10-second Thanksgiving kitchen comedy in one continuous, medium-wide shot from across the table. @Image1 is the sole featured diner. Keep the identity, outfit, proportions, and any fur or distinctive markings consistent. The only other character is one small, magically animated cooked roast turkey. It looks like the same fully roasted dinner turkey from start to finish.

0–2.5s: The diner leans over a golden-brown roast turkey on a serving platter in a warm dining room and begins to carve a small slice. As the turkey twitches, the diner sets the utensil safely on a side plate before reacting.
2.5–4s: The roast suddenly springs off the platter, lands on the table on its drumsticks, and squares up to the diner with an exaggerated kung fu pose. The diner startles, backs up a step, and playfully mirrors the pose.
4–8.5s: Show a visible back-and-forth exchange in the same frame. The turkey lunges with an exaggerated wing swipe, the diner blocks and answers with a playful feint, and the turkey ducks and responds with a light, comic tap that makes the diner recoil in surprise. Each reacts to the other. Keep their eye lines and positions clear and the moves theatrical, brief and harmless. Keep all utensils on the table away from the action.
8.5–10s: The turkey hops back onto the platter and holds a victorious pose. The same diner lowers their hands and gives it a stunned look across the table.

If @Image1 is a pet, have it nudge the carving fork while it rests on the plate in the opening and use natural hops, ducks, paw feints and playful dodges in the exchange. Preserve its own animal anatomy and avoid forcing it to stand like a human. Stylized characters retain their original design and move according to their anatomy. Add light comic sound cues, rattling dishes and soft whooshes. No injuries, blood, extra people or animals, captions, logos or watermarks.`,
  durationSeconds: [10],
  resolutions: ["480P", "720P", "1080P"],
  aspectRatios: ["9:16"],
  audio: true,
  promptExtend: false,
  referenceByDuration: {},
  trustedReferenceUrlPrefixes: [],
  generationMode: "image-scene",
  minPhotos: 1,
  maxPhotos: 1,
},
{
  id: "shake-it-off-dance-ai",
  display: {
    order: 79,
    publishedAt: "2026-12-06T19:13:22+08:00",
    updatedAt: "2026-12-06T19:13:22+08:00",
    title: "Shake It Off Dance AI",
    pageTitle: "Shake It Off Dance AI Video Generator",
    seoTitle: "Shake It Off Dance AI Video Generator | FaceOnTrend",
    seoDescription: "Watch the Shake It Off Dance AI subway trio. See the close-up, synchronized fist pumps and sideways heel kicks in the vertical preview.",
    heroDescription: "A close-up opens into a three-person routine beneath a vaulted subway ceiling. Watch the trio pump their fists, jog forward and turn together for the final heel kicks.",
    shortTitle: "Shake It Off Dance",
    category: "Subway trio dance",
    description: "A subway trio goes from a close-up to synchronized fist pumps and heel kicks.",
    collection: "Dance & music",
    tone: "amber",
    posterUrl: "/posters/shake-it-off-dance-ai.webp",
    showFile: "ShakeItOffDanceAIshow.mp4",
  },
  title: { en: "Shake It Off Dance AI", es: "Shake It Off Dance AI", de: "Shake It Off Dance AI", it: "Shake It Off Dance AI" },
  model: "wan3.0-video",
  provider: "nanoapi",
  nanoApiModel: "seedance-2.5",
  prompt: "Create a new vertical dance clip with exactly three dancers in a vaulted subway hall. Use @Video1 only for choreography, shot framing, pacing, setting and sound cues. Open close on the center lead, widen to show the trio, and follow the wide-stance fist pumps, bouncy forward steps and sideways heel kicks. Keep each dancer in the same assigned role. Preserve each uploaded subject's recognizable face, outfit, proportions and markings throughout. A pet or fictional character keeps its natural species and anatomy, with steps adapted to its movement. Rebuild every frame with the cast specified below. Even with only the center photo uploaded, any unfilled side role must be a new fictional dancer unrelated to the reference cast or any uploaded subject. Never show a reference-video performer, bystander or their likeness in any frame, including the opening close-up, turns, wide shots, reflections and background. Keep the background clear of people. Show all three dancers from head to foot in the wider shots. Do not add captions, logos or watermarks.",
  durationSeconds: [13],
  resolutions: ["480P", "720P"],
  aspectRatios: ["9:16"],
  audio: true,
  promptExtend: false,
  referenceByDuration: { 13: "ShakeItOffDanceAI/ShakeItOffDanceAIreference.mp4" },
  trustedReferenceUrlPrefixes: [],
  generationMode: "reference-edit",
  generationPaused: true,
  minPhotos: 1,
  maxPhotos: 3,
},
];
