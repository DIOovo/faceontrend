# v0 UI source audit

Source reviewed: `../interactive-portfolio-gallery-with-hover-video-cards`

## Structure and reusable pieces

- `components/video-card.tsx` contains the large rounded card, image-to-video crossfade, muted inline looping preview, and expanding flex behavior.
- `components/works-gallery.tsx` coordinates the active card so one preview is emphasized at a time.
- `app/page.tsx` provides the dark gallery shell and fixed navigation treatment.
- Responsive behavior was implicit in the downloaded source and did not provide a usable mobile collapse.

The FaceOnTrend homepage adapts the card and gallery behavior into `components/templates/TemplateGallery.tsx`. It keeps the dark visual language, rounded cards, crossfade, and coordinated active state, while adding an explicit two-column/tablet and one-column/mobile layout.

## Pieces intentionally not reused

- `components/custom-cursor.tsx`: custom cursors reduce accessibility and are unnecessary for navigation.
- The hard-coded `projects` array: replaced by `lib/config/templateCatalog.ts`.
- `preload="auto"`: replaced with interaction-triggered video mounting and `preload="none"` so the gallery does not request every HD preview on first load.
- Google sample videos and unrelated fashion/architecture images: not used.
- Inline hand-drawn menu SVG: not used.

## Dependencies and media

- The downloaded v0 project declares a broad Radix/shadcn dependency set, but the gallery implementation itself only needs React and a class-name helper.
- No extra UI dependency was copied into FaceOnTrend.
- The downloaded folder contains still images but no local video files. Its configured videos point to public Google sample files.
- FaceOnTrend uses only confirmed Cloudflare R2 preview URLs under `https://assets.vidoro.io`.
- BadTimes AI and Bulin 47 do not currently expose a confirmed preview URL under that R2 origin in their existing source, so their catalog entries intentionally omit preview media rather than guessing a path.

## License check

No `LICENSE`, `NOTICE`, or README license statement is present in the downloaded v0 folder. The implementation therefore reuses only the narrowly reviewed interaction and layout pattern inside this private project copy. The downloaded sample images are not redistributed in FaceOnTrend.
