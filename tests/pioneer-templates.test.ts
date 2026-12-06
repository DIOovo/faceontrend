import assert from "node:assert/strict";
import test from "node:test";
import { generationTemplates } from "../lib/config/generationTemplates.ts";
import { templateCatalog } from "../lib/config/templateCatalog.ts";
import { templateEditorialContent } from "../lib/config/templateEditorialContent.ts";
import { calculateCreditsRequired } from "../lib/config/creditPolicy.ts";
import {
  decodePhotoStorageBundle,
  decodePhotoStorageRefs,
  encodePhotoStorageRefs,
  encodePhotoStorageRefsWithSlots,
} from "../lib/generation/inputPhotos.ts";
import { buildWan3DanceEditPrompt, buildWan3RequestBody, getFinalWan3Prompt } from "../lib/providers/wan3Request.ts";
import { evaluateWaffoProductionReadiness } from "../lib/payments/waffoProductionReadiness.ts";
import { nanoApiPromptForTemplate } from "../lib/providers/nanoapiRequest.ts";

test("public gallery routes match the registry and shared billing rule", () => {
  assert.equal(generationTemplates.length, 79);
  assert.equal(generationTemplates.filter((template) => template.display.publicPage === false).length, 1);
  assert.equal(templateCatalog.length, 78);
  for (const config of generationTemplates.filter((template) => template.display.publicPage !== false)) {
    const gallery = templateCatalog.find((item) => item.slug === config.id);
    assert.ok(gallery, config.id);
    assert.deepEqual(gallery.supportedDurationSeconds, config.durationSeconds);
    for (const duration of config.durationSeconds) {
      assert.equal(calculateCreditsRequired(duration), duration * 10);
    }
  }
});

test("Waffo review hides Gemini and keeps the seven in-site templates without outbound destinations", () => {
  const gemini = generationTemplates.find((template) => template.id === "gemini-rain-couple-ai");
  assert.equal(gemini?.display.publicPage, false);
  assert.equal(templateCatalog.some((template) => template.slug === "gemini-rain-couple-ai"), false);
  const retainedTemplateIds = [
    "damon-salvatore-ai",
    "bad-times-ai",
    "window-peeper-ai",
    "jme-ai-video",
    "bulin-47-ai",
    "halloween-dance-ai",
    "millionaire-ai",
  ];
  for (const id of retainedTemplateIds) {
    const registered = generationTemplates.find((template) => template.id === id);
    assert.ok(registered, id);
    assert.equal(registered.display.destinationUrl, undefined, id);
    assert.ok(templateCatalog.some((template) => template.slug === id), id);
  }
});

test("all public template pages expose distinct SEO copy", () => {
  const expectedTitles = new Map([
    ["heaven-hug-ai", "Heaven Hug AI Video Generator | FaceOnTrend"],
    ["shake-it-off-dance-ai", "Shake It Off Dance AI Video Generator | FaceOnTrend"],
    ["kung-fu-turkey-ai", "Kung Fu Turkey AI Video Generator | FaceOnTrend"],
    ["365-elevator-ai", "365 Elevator AI Video Generator | FaceOnTrend"],
    ["ice-ice-baby-dance-ai", "Ice Ice Baby Dance AI Video Generator | FaceOnTrend"],
    ["eight-legends-ai", "Eight Legends AI Video Generator | FaceOnTrend"],
    ["waiting-on-my-fries-ai", "Waiting On My Fries AI Video Generator | FaceOnTrend"],
    ["the-box-ai", "The Box AI Video Generator | FaceOnTrend"],
    ["skibidi-babidi-boo-freestyle-ai", "Skibidi Babidi Boo Freestyle AI Generator | FaceOnTrend"],
    ["gta-5-goodbye-ai", "GTA 5 Goodbye AI Video Generator | FaceOnTrend"],
    ["james-bond-reveal-ai", "James Bond Reveal AI Video Generator | FaceOnTrend"],
    ["pet-taxi-ai", "Pet Taxi AI Video Generator | FaceOnTrend"],
    ["oh-my-carne-asada-ai", "Oh My Carne Asada AI Video Generator | FaceOnTrend"],
    ["riding-lion-ai", "Riding Lion AI Video Generator | FaceOnTrend"],
    ["dropped-truck-gta-6-ai", "Dropped Truck GTA 6 AI Video Generator | FaceOnTrend"],
    ["bandit-juice-wrld-ai", "Bandit Juice WRLD AI Video Generator | FaceOnTrend"],
    ["lil-yachty-walkout-ai", "Lil Yachty Walkout AI Video Generator | FaceOnTrend"],
    ["jingle-bell-brazil-dance-ai", "Jingle Bell Brazil Dance AI Video Generator | FaceOnTrend"],
    ["te-he-perdido-ai", "Te He Perdido AI Video Generator | FaceOnTrend"],
    ["never-let-her-pay-ai", "Never Let Her Pay AI Video Generator | FaceOnTrend"],
    ["dancing-with-santa-ai", "Dancing with Santa AI Video Generator | FaceOnTrend"],
    ["king-jin-ai", "King Jin AI Trend Video Generator | FaceOnTrend"],
    ["pretend-drive-ai", "Pretend Drive AI Video Generator | FaceOnTrend"],
    ["pimpwalk-entrance-ai", "Pimpwalk Entrance AI Video Generator | FaceOnTrend"],
    ["babydoll-dance-ai", "Babydoll Dance AI Video Generator | FaceOnTrend"],
    ["need-for-speed-ai", "Need for Speed AI Video Generator | FaceOnTrend"],
    ["bigxthaplug-give-it-all-ai", "BigXthaPlug Give It All AI Video Generator | FaceOnTrend"],
    ["la-mujer-del-pelotero-ai", "La Mujer del Pelotero AI Video Generator | FaceOnTrend"],
    ["dog-grooming-time-ai", "Dog Grooming Time AI Video Generator | FaceOnTrend"],

    ["misanthropy-meme-ai", "Misanthropy Meme AI Video Generator | FaceOnTrend"],
    ["gangstas-paradise-ai", "Gangsta's Paradise AI Video Generator | FaceOnTrend"],
    ["husband-emporium-ai", "Husband Emporium AI Video Generator | FaceOnTrend"],
    ["hey-boo-come-slide-with-me-ai", "Hey Boo Come Slide With Me AI Video | FaceOnTrend"],
    ["celebrity-red-carpet-ai", "Celebrity Red Carpet AI Video Generator | FaceOnTrend"],
    ["dancing-dog-pool-party-ai", "Dancing Dog Pool Party AI Video Generator | FaceOnTrend"],
    ["christmas-pajama-dance-ai", "Christmas Pajama Dance AI Video Generator | FaceOnTrend"],
    ["drake-hotline-bling-ai", "Drake Hotline Bling AI Video Generator | FaceOnTrend"],
    ["no-scrubs-ai", "No Scrubs AI Video Generator | FaceOnTrend"],
    ["dito-ang-tingin-ai", "Dito Ang Tingin AI Video Generator | FaceOnTrend"],
    ["aint-you-my-gangsta-b-ai", "Ain’t You My Gangsta B AI Video Generator | FaceOnTrend"],
    ["shut-up-stormzy-ai", "Shut Up Stormzy AI Video Generator | FaceOnTrend"],
    ["careless-whisper-car-ai", "Careless Whisper Car AI Video Generator | FaceOnTrend"],
    ["schooling-seniors-ai", "Schooling Seniors AI Video Generator | FaceOnTrend"],
    ["manchester-united-locker-room-ai", "Spin That Coupe Like What AI Video Generator | FaceOnTrend"],
    ["can-i-ride-dance-ai", "Can I Ride Dance AI Video Generator | FaceOnTrend"],
    ["i-love-the-smiths-ai", "I Love The Smiths AI Video Generator | FaceOnTrend"],
    ["shoulder-carry-ai", "Shoulder Carry AI Video Generator | FaceOnTrend"],
    ["vossi-bop-ai", "Vossi Bop AI Video Generator | FaceOnTrend"],
    ["fish-cutting-meme-ai", "Fish Cutting Meme AI Video Generator | FaceOnTrend"],
    ["tiny-desk-ai", "Outstanding Tiny Desk AI Video Generator | FaceOnTrend"],
    ["dame-hombro-ai", "Dame Hombro AI Video Generator | FaceOnTrend"],
    ["burning-bridges-ai", "Burning Bridges AI Video Generator | FaceOnTrend"],
    ["epic-dunk-ai", "Epic Dunk AI Video Generator | FaceOnTrend"],
    ["my-ride-is-here-ai", "My Ride Is Here AI Video Generator | FaceOnTrend"],
    ["wassup-in-a-minute-ai", "Wassup in a Minute AI Video Generator | FaceOnTrend"],
    ["toc-toc-dance-ai", "Toc Toc Dance AI Video Generator | FaceOnTrend"],
    ["closing-door-prank-ai", "Closing Door Prank AI Video Generator | FaceOnTrend"],
    ["bicep-heart-ai", "Bicep Heart AI Video Generator | FaceOnTrend"],
    ["money-flex-ai", "Money Flex AI Video Generator | FaceOnTrend"],
    ["first-time-at-a-fancy-restaurant-ai", "First Time at a Fancy Restaurant AI Video | FaceOnTrend"],
    ["hop-hop-hop-ai", "Hop Hop Hop AI Video Generator | FaceOnTrend"],
    ["2027-new-year-ai-trend", "2027 New Year AI Video Generator | FaceOnTrend"],
    ["58th-floor-ai", "58th Floor AI Video Generator | FaceOnTrend"],
    ["flamingo-float-ai", "Flamingo Float AI Video Generator | FaceOnTrend"],
    ["chipmunks-dance-ai", "Chipmunks Dance AI Video Generator | FaceOnTrend"],
    ["end-of-watch-ai", "End of Watch AI Video Generator | FaceOnTrend"],
    ["damon-salvatore-ai", "Damon Salvatore AI Video Generator | FaceOnTrend"],
    ["window-peeper-ai", "Window Peeper AI Video Generator | FaceOnTrend"],
    ["jme-ai-video", "JME AI Video Generator | FaceOnTrend"],
    ["halloween-dance-ai", "Halloween Dance AI Video Generator | FaceOnTrend"],
    ["millionaire-ai", "Millionaire AI Video Generator | FaceOnTrend"],
    ["bulin-47-ai", "Bulin 47 AI Video Generator | FaceOnTrend"],
    ["bad-times-ai", "Bad Times AI Video Generator | FaceOnTrend"],
    ["ai-arrest-ai", "AI Arrest Video Generator | FaceOnTrend"],
    ["dime-dime-baby-ai", "Dime Dime Baby AI Video Generator | FaceOnTrend"],
    ["coffee-making-ai", "Coffee Making AI Video Generator | FaceOnTrend"],
    ["jisoo-addicted-dance-ai", "Jisoo Addicted Dance AI Video Generator | FaceOnTrend"],
    ["first-time-in-a-fancy-cafe-ai", "First Time in a Fancy Cafe AI Video Generator | FaceOnTrend"],
  ]);
  assert.equal(templateCatalog.length, 78);
  assert.equal(new Set(templateCatalog.map(template => template.seoTitle)).size, templateCatalog.length);
  for (const template of templateCatalog) {
    assert.ok(template.seoTitle.length <= 60, `${template.slug} exceeds the 60-character title limit`);
    assert.ok(template.seoTitle.endsWith(" | FaceOnTrend"), `${template.slug} is missing the brand suffix`);
    assert.match(template.pageTitle, /Video Generator$/);
    assert.equal((template.pageTitle.match(/AI/g) ?? []).length, 1, template.pageTitle);
    assert.equal(template.seoTitle, expectedTitles.get(template.slug));
    assert.ok(template.seoDescription.length >= 100, `${template.slug} description is too short`);
    assert.ok(template.seoDescription.length <= 160, `${template.slug} description is too long`);
  }

  const arrest = templateCatalog.find((item) => item.slug === "ai-arrest-ai");
  assert.equal(arrest?.pageTitle, "AI Arrest Prank Video Generator");
  assert.equal((arrest?.pageTitle.match(/AI/g) ?? []).length, 1);
  assert.equal(arrest?.seoTitle, "AI Arrest Video Generator | FaceOnTrend");
  assert.equal(templateCatalog.find((item) => item.slug === "gemini-rain-couple-ai"), undefined);

  const expectedDurations = new Map([
    ["halloween-dance-ai", /\b12(?: s|-second)\b/],
    ["millionaire-ai", /\b13(?: s|-second)\b/],
    ["bulin-47-ai", /\b15(?: s|-second)\b/],
  ]);
  for (const [slug, durationPattern] of expectedDurations) {
    const template = templateCatalog.find((item) => item.slug === slug)!;
    assert.match(template.seoDescription, durationPattern);
  }
});

test("each template has unique editorial copy and its FAQ set", () => {
  const introductions = new Set<string>();
  const refreshedEditorialSlugs = new Set([
    "damon-salvatore-ai", "window-peeper-ai", "millionaire-ai", "ai-arrest-ai",
    "bulin-47-ai", "coffee-making-ai", "end-of-watch-ai", "chipmunks-dance-ai",
    "flamingo-float-ai", "2027-new-year-ai-trend", "shake-it-off-dance-ai",
  ]);

  for (const template of templateCatalog) {
    const content = templateEditorialContent[template.slug];
    assert.ok(content, `${template.slug} editorial content is missing`);
    const introduction = content.paragraphs.join(" ");
    const wordCount = introduction.trim().split(/\s+/).length;
    assert.ok(wordCount >= 150 && wordCount <= 250, `${template.slug} introduction has ${wordCount} words`);
    const deepDiveSlugs = new Set(["halloween-dance-ai", "dime-dime-baby-ai"]);
    const expandedFaqSlugs = new Set(["pet-taxi-ai", "lil-yachty-walkout-ai", "jingle-bell-brazil-dance-ai", "te-he-perdido-ai", "never-let-her-pay-ai", "dancing-with-santa-ai", "king-jin-ai", "pretend-drive-ai", "pimpwalk-entrance-ai", "babydoll-dance-ai", "need-for-speed-ai", "bigxthaplug-give-it-all-ai", "la-mujer-del-pelotero-ai", "dog-grooming-time-ai", "misanthropy-meme-ai", "gangstas-paradise-ai", "husband-emporium-ai", "hey-boo-come-slide-with-me-ai", "celebrity-red-carpet-ai", "dancing-dog-pool-party-ai", "christmas-pajama-dance-ai", "drake-hotline-bling-ai", "no-scrubs-ai", "dito-ang-tingin-ai", "aint-you-my-gangsta-b-ai", "shut-up-stormzy-ai", "careless-whisper-car-ai", "schooling-seniors-ai", "manchester-united-locker-room-ai", "can-i-ride-dance-ai", "i-love-the-smiths-ai", "shoulder-carry-ai", "vossi-bop-ai", "fish-cutting-meme-ai", "tiny-desk-ai", "dame-hombro-ai", "burning-bridges-ai", "epic-dunk-ai", "my-ride-is-here-ai", "wassup-in-a-minute-ai", "toc-toc-dance-ai", "closing-door-prank-ai", "bicep-heart-ai", "money-flex-ai", "first-time-at-a-fancy-restaurant-ai", "hop-hop-hop-ai", "2027-new-year-ai-trend", "58th-floor-ai", "flamingo-float-ai", "chipmunks-dance-ai", "end-of-watch-ai", "bad-times-ai", "ai-arrest-ai", "coffee-making-ai", "jisoo-addicted-dance-ai", "first-time-in-a-fancy-cafe-ai"]);
    if (refreshedEditorialSlugs.has(template.slug)) {
      assert.match(content.heading, /^What Is the .+ Format\?$/);
      assert.ok(content.aliases && content.aliases.length >= 2, template.slug);
      const howTo = content.sections?.find(section => section.heading.startsWith("How to Make"));
      assert.equal(howTo?.subsections?.length, 3, template.slug);
      assert.equal(content.faqs.length, 5, template.slug);
    } else if (deepDiveSlugs.has(template.slug)) {
      assert.equal(content.faqs.length, 8, `${template.slug} must keep 8 FAQs`);
    } else if (["oh-my-carne-asada-ai", "riding-lion-ai", "dropped-truck-gta-6-ai", "bandit-juice-wrld-ai", "waiting-on-my-fries-ai", "the-box-ai", "eight-legends-ai", "ice-ice-baby-dance-ai", "365-elevator-ai", "heaven-hug-ai", "kung-fu-turkey-ai"].includes(template.slug)) {
      assert.equal(content.faqs.length, 5, `${template.slug} must keep 5 FAQs`);
    } else if (expandedFaqSlugs.has(template.slug)) {
      assert.ok(
        content.faqs.length >= 5 && content.faqs.length <= 8,
        `${template.slug} must keep between 5 and 8 FAQs`,
      );
    } else {
      assert.equal(content.faqs.length, 3, `${template.slug} must keep 3 FAQs`);
    }
    assert.equal(introductions.has(introduction), false, `${template.slug} introduction is duplicated`);
    introductions.add(introduction);
  }
});

test("photo reference bundles round-trip without changing the database schema", () => {
  const refs = [
    "r2:pioneertemplate-private:private/pioneertemplate/uploads/user/job-1.webp",
    "r2:pioneertemplate-private:private/pioneertemplate/uploads/user/job-2.webp",
  ];
  assert.deepEqual(decodePhotoStorageRefs(encodePhotoStorageRefs(refs)), refs);
  const slotted = encodePhotoStorageRefsWithSlots([refs[0]], [2]);
  assert.deepEqual(decodePhotoStorageBundle(slotted), { refs: [refs[0]], slots: [2] });
  assert.deepEqual(decodePhotoStorageRefs(slotted), [refs[0]]);
  assert.equal(encodePhotoStorageRefs([refs[0]]), refs[0]);
  assert.throws(() => encodePhotoStorageRefs([]), /PHOTO_COUNT_INVALID/);
  assert.throws(() => decodePhotoStorageRefs('photos:["https://example.com/a.jpg"]'), /PHOTO_STORAGE_REF_INVALID/);
});

test("Halloween uses ordered images and the exact submitted prompt", () => {
  const prompt = buildWan3DanceEditPrompt("BASE PROMPT", 3);
  assert.match(prompt, /exactly 3 subjects/);
  assert.match(prompt, /Image 3 to the front-right clown dancer/);
  assert.doesNotMatch(prompt, /Image 4 to the far-left/);
  assert.match(prompt, /BASE PROMPT/);
});

test("WindowPeeper is a reference-edit template and edit templates fail closed without a reference", () => {
  const windowTemplate = generationTemplates.find((item) => item.id === "window-peeper-ai")!;
  assert.equal(windowTemplate.generationMode, "reference-edit");
  const windowBody = buildWan3RequestBody({
    template: windowTemplate,
    prompt: windowTemplate.prompt,
    imageUrls: ["https://signed.example/image"],
    videoUrl: "https://signed.example/reference.mp4",
    duration: 14,
    resolution: "720P",
    aspectRatio: "9:16",
  });
  assert.deepEqual(windowBody.input.media.map((item) => item.type), ["reference_image", "reference_video"]);
  const damon = generationTemplates.find((item) => item.id === "damon-salvatore-ai")!;
  assert.throws(() => buildWan3RequestBody({
    template: damon,
    prompt: damon.prompt,
    imageUrls: ["https://signed.example/image"],
    duration: 10,
    resolution: "720P",
    aspectRatio: "9:16",
  }), /WAN3_REFERENCE_MISSING/);
});

test("AI Arrest, Dime and Gemini include video references with their two identity images", () => {
  const cases = [
    { id: "ai-arrest-ai", images: ["https://signed.example/arrest.jpg"], duration: 8, usesVideo: true },
    { id: "dime-dime-baby-ai", images: ["https://signed.example/dime.jpg"], duration: 9, usesVideo: true },
    { id: "gemini-rain-couple-ai", images: ["https://signed.example/person-1.jpg", "https://signed.example/person-2.jpg"], duration: 5, usesVideo: true },
  ] as const;
  for (const item of cases) {
    const template = generationTemplates.find((candidate) => candidate.id === item.id)!;
    const providerTemplate = { ...template, wan3Prompt: template.prompt };
    const body = buildWan3RequestBody({
      template: providerTemplate,
      prompt: getFinalWan3Prompt(providerTemplate, item.images.length),
      imageUrls: item.images,
      videoUrl: "https://signed.example/reference.mp4",
      duration: item.duration,
      resolution: "720P",
      aspectRatio: "9:16",
    });
    assert.deepEqual(body.input.media.map((media) => media.type), [
      ...item.images.map(() => "reference_image" as const),
      ...(item.usesVideo ? ["reference_video" as const] : []),
    ]);
    assert.equal(body.input.prompt, template.prompt);
  }
});

test("Coffee Making is a two-photo reference-edit kitchen meme at 15 seconds", () => {
  const coffee = generationTemplates.find((template) => template.id === "coffee-making-ai")!;
  assert.deepEqual(coffee.durationSeconds, [15]);
  assert.equal(calculateCreditsRequired(15), 150);
  assert.equal(coffee.generationMode, "reference-edit");
  assert.equal(coffee.minPhotos, 2);
  assert.equal(coffee.maxPhotos, 2);
  assert.equal(coffee.audio, false);
  assert.equal(coffee.promptExtend, false);
  assert.deepEqual(coffee.resolutions, ["480P", "720P", "1080P"]);
  assert.deepEqual(coffee.aspectRatios, ["9:16"]);
  assert.equal(coffee.display.showFile, "CoffeeMakingAI.mp4");
  assert.equal(coffee.display.posterUrl, "/posters/coffee-making-ai.webp");
  assert.equal(coffee.display.order, 11);
  assert.equal(coffee.referenceByDuration[coffee.durationSeconds[0]], "CoffeeMakingAI/CoffeeMakingAIreference.mp4");
  assert.match(coffee.prompt, /Image 1 defines Character A, positioned on the LEFT/);
  assert.match(coffee.prompt, /Image 2 defines Character B, positioned on the RIGHT/);
  assert.match(coffee.prompt, /Use Video 1 exclusively as a guide/);
  assert.match(coffee.prompt, /bright red rounded coffee mug/i);
  assert.match(coffee.prompt, /natural kitchen ambience without background music/i);
  assert.doesNotMatch(coffee.prompt, /TikTok|CapCut/i);
});

test("Jisoo and Fancy Cafe are public NanoAPI pages with show + R2 references wired", () => {
  const expected = {
    "jisoo-addicted-dance-ai": {
      showFile: "JisooAddictedDance.mp4",
      posterUrl: "/posters/jisoo-addicted-dance-7822c2bc.webp",
      reference: "JisooAddictedDance/JisooAddictedDancerefence.mp4",
    },
    "first-time-in-a-fancy-cafe-ai": {
      showFile: "FirstTimeinaFancyCafe.mp4",
      posterUrl: "/posters/first-time-in-a-fancy-cafe-ai.webp",
      reference: "FirstTimeinaFancyCafe/FirstTimeinaFancyCaferefence.mp4",
    },
  } as const;
  for (const id of Object.keys(expected) as (keyof typeof expected)[]) {
    const template = generationTemplates.find((item) => item.id === id)!;
    const gallery = templateCatalog.find((item) => item.slug === id);
    assert.equal(template.provider, "nanoapi");
    assert.equal(template.display.publicPage, true);
    assert.equal(template.generationMode, "reference-edit");
    assert.equal(template.minPhotos, 1);
    assert.equal(template.maxPhotos, 2);
    const duration = id === "first-time-in-a-fancy-cafe-ai" ? 21 : 15;
    assert.deepEqual(template.durationSeconds, id === "jisoo-addicted-dance-ai" ? [15, 23] : [21]);
    assert.deepEqual(template.resolutions, ["480P", "720P", "1080P"]);
    assert.deepEqual(template.aspectRatios, ["9:16"]);
    assert.equal(template.referenceByDuration[duration], expected[id].reference);
    if (id === "jisoo-addicted-dance-ai") {
      assert.equal(template.referenceByDuration[23], "JisooAddictedDance/JisooAddictedDancerefence23s.mp4");
    }
    assert.equal(template.display.posterUrl, expected[id].posterUrl);
    assert.equal(template.display.previewVideoUrl, undefined);
    assert.equal(template.display.showFile, expected[id].showFile);
    assert.equal(gallery?.showFile, expected[id].showFile);
    assert.equal(gallery?.posterUrl, expected[id].posterUrl);
    assert.equal(gallery?.creditQuote, id === "jisoo-addicted-dance-ai" ? "From 100 Credits" : "From 140 Credits");
  }
  assert.equal(
    generationTemplates.find((item) => item.id === "jisoo-addicted-dance-ai")?.prompt,
    "The subject in @Image1 is Dancer 1, the black-haired female character in @Video1. The subject in @Image2 is Dancer 2, the blonde-haired female character in @Video1.",
  );
  assert.equal(
    generationTemplates.find((item) => item.id === "first-time-in-a-fancy-cafe-ai")?.prompt,
    "The subject in @Image1 is the character on the table in @Video1. The subject in @Image2 is the character who walks into the scene in @Video1.",
  );
});

test("AI Arrest is framed as a staged, nonviolent film performance", () => {
  const prompt = generationTemplates.find((template) => template.id === "ai-arrest-ai")?.prompt ?? "";
  assert.match(prompt, /cinematic, fictional police arrest scene/);
  assert.match(prompt, /gentle, playful, harmless fictional arrest scene/);
  assert.match(prompt, /no distress/);
  assert.match(prompt, /no physical harm.*no blood.*no weapons/i);
  assert.doesNotMatch(prompt, /face swap|exclusive identity reference/i);
});

test("registered performer prompts support non-human subjects without changing their generation mode", () => {
  for (const template of generationTemplates) {
    // Dropped Truck replaces a vehicle, with its input covered by the Seedance request test.
    if (template.id === "dropped-truck-gta-6-ai") continue;
    // 365 Elevator is cast with two people, as covered by its Seedance request test.
    if (template.id === "365-elevator-ai") continue;
    if (!template.prompt.trim()) {
      assert.equal(template.provider, "nanoapi", `${template.id} may omit a prompt only on NanoAPI`);
      continue;
    }
    // These NanoAPI prompts only map uploaded subjects to roles in the
    // reference video; they add no scene or species-transformation instructions.
    if (["my-ride-is-here-ai", "2027-new-year-ai-trend", "chipmunks-dance-ai", "end-of-watch-ai", "jisoo-addicted-dance-ai", "first-time-in-a-fancy-cafe-ai"].includes(template.id)) continue;
    const finalPrompt = template.id === "pet-taxi-ai"
      ? nanoApiPromptForTemplate({ id: template.id, wan3Prompt: template.prompt }, [1, 2])!
      : template.prompt;
    assert.match(
      finalPrompt,
      /pet|animal|cartoon character|fictional character/i,
      `${template.id} must describe at least one supported non-human subject`,
    );
    assert.match(
      finalPrompt,
      /species|anatomy|non-human|animal/i,
      `${template.id} must preserve or adapt non-human anatomy`,
    );
  }

  const bulin = generationTemplates.find((template) => template.id === "bulin-47-ai")!;
  assert.match(bulin.prompt, /completely new performance video/i);
  assert.doesNotMatch(bulin.prompt, /face swap|complete character replacement/i);

  const gemini = generationTemplates.find((template) => template.id === "gemini-rain-couple-ai")!;
  assert.match(gemini.prompt, /both subjects are consenting adult humans/i);
  assert.match(gemini.prompt, /either subject is not human[\s\S]*family-safe companionship/i);
  assert.doesNotMatch(gemini.prompt, /human-animal romance/i);
});

test("Waffo readiness is bound to the configured FaceOnTrend store", () => {
  const stores = [
    { id: "other", status: "active", prodEnabled: true, onetimeProducts: [{ id: "p1", status: "active", hasProdVersion: true }] },
    { id: "pioneer", status: "active", prodEnabled: true, onetimeProducts: [{ id: "p1", status: "active", hasProdVersion: true }] },
  ];
  assert.equal(evaluateWaffoProductionReadiness(stores, ["p1"], "pioneer").ready, true);
  assert.deepEqual(evaluateWaffoProductionReadiness(stores, ["p1"], "missing"), { ready: false, reason: "store_not_found" });
});
