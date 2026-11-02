import { PageShell } from "@/components/layout/PageShell";
import { GeneratorTool } from "@/components/generator/GeneratorTool";
import { VideoExampleCard } from "@/components/content/VideoExampleCard";
import { getActiveTemplate } from "@/lib/config/templates";
import { generationPublicEnabled } from "@/lib/config/features";
import { getDemoVideoUrls, getGeneratorDemoVideoUrl, videoConfigurationReady } from "@/lib/config/video";
import { content as en, pages as enPages } from "@/content/en";
import { content as es, pages as esPages } from "@/content/es";
import { content as de, pages as dePages } from "@/content/de";
import { content as it, pages as itPages } from "@/content/it";
import type { Lang } from "@/lib/i18n/dictionaries";
import { oneTimeCheckoutReady } from "@/lib/config/oneTime";
import { getCreditPackReference } from "@/lib/config/credits";

const localized = { en: { content: en, pages: enPages }, es: { content: es, pages: esPages }, de: { content: de, pages: dePages }, it: { content: it, pages: itPages } };
const exampleLabels = { en: "Video example", es: "Video de ejemplo", de: "Beispielvideo", it: "Video di esempio" };
const generatorPreviewLabels = { en: "Generator preview", es: "Vista previa del generador", de: "Generator-Vorschau", it: "Anteprima del generatore" };
const videoPlayerLabels = {
  en: { play: "Play video", muted: "Playback started muted. Use the video controls to turn on sound.", error: "Playback could not start. Use the video controls to try again." },
  es: { play: "Reproducir vídeo", muted: "La reproducción comenzó sin sonido. Usa los controles del vídeo para activarlo.", error: "No se pudo iniciar la reproducción. Usa los controles del vídeo para intentarlo de nuevo." },
  de: { play: "Video abspielen", muted: "Die Wiedergabe wurde stumm gestartet. Aktiviere den Ton über die Videosteuerung.", error: "Die Wiedergabe konnte nicht gestartet werden. Versuche es über die Videosteuerung erneut." },
  it: { play: "Riproduci video", muted: "La riproduzione è iniziata senza audio. Usa i controlli del video per attivarlo.", error: "Impossibile avviare la riproduzione. Riprova usando i controlli del video." },
};

export async function ConfiguredLanding({ lang, keyword = false }: { lang: Lang; keyword?: boolean }) {
  const copy = localized[lang];
  const template = getActiveTemplate();
  const generationEnabled = generationPublicEnabled && videoConfigurationReady() && Boolean(template);
  const page = keyword ? copy.pages.keyword : copy.pages.home;
  const demoVideoUrls = getDemoVideoUrls();
  const generatorDemoVideoUrl = getGeneratorDemoVideoUrl();
  return (
    <PageShell lang={lang}>
      <div className="mx-auto max-w-5xl px-4 py-10">
        <section>
          <div>
            <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-4xl">{page.title}</h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-400">{page.intro}</p>
          </div>
          {!keyword && template && (
            <div className={`mt-8 grid gap-8 ${generatorDemoVideoUrl ? "lg:grid-cols-2 lg:items-stretch" : "max-w-xl"}`}>
              <div className="min-w-0 [&>section]:h-full">
                <GeneratorTool
                  lang={lang}
                  generationEnabled={generationEnabled}
                  oneTimePurchaseAvailable={oneTimeCheckoutReady(template.id)}
                  templateId={template.id}
                  duration={template.durationSeconds}
                  resolution="720P"
                  aspectRatio={template.height >= template.width ? "9:16" : "16:9"}
                  minPhotos={template.minPhotos}
                  maxPhotos={template.maxPhotos}
                  creditPackReference={getCreditPackReference()}
                />
              </div>
              {generatorDemoVideoUrl && (
                <div className="min-w-0 lg:h-full">
                  <VideoExampleCard
                    title={generatorPreviewLabels[lang]}
                    src={generatorDemoVideoUrl}
                    playLabel={videoPlayerLabels[lang].play}
                    mutedFallbackLabel={videoPlayerLabels[lang].muted}
                    playbackErrorLabel={videoPlayerLabels[lang].error}
                    autoPlayMuted
                    featured
                  />
                </div>
              )}
            </div>
          )}
          {!keyword && "howTitle" in page && (
            <div className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
              <h2 className="text-lg font-bold">{page.howTitle}</h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{page.howBody}</p>
            </div>
          )}
        </section>
        {demoVideoUrls.length > 0 && (
          <section className="mt-12" aria-label={exampleLabels[lang]}>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-[repeat(auto-fit,minmax(16rem,1fr))]">
              {demoVideoUrls.map((src, index) => (
                <div key={`${src}-${index}`} className="w-full max-w-72 min-w-0 justify-self-center">
                  <VideoExampleCard
                    title={`${exampleLabels[lang]} ${index + 1}`}
                    src={src}
                    playLabel={videoPlayerLabels[lang].play}
                    mutedFallbackLabel={videoPlayerLabels[lang].muted}
                    playbackErrorLabel={videoPlayerLabels[lang].error}
                  />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </PageShell>
  );
}
