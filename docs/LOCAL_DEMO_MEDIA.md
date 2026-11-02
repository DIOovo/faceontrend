# Local demo media

The six videos in `demovideo/` are the user's replacement display media for
Damon Salvatore, WindowPeeper, JME, Halloween Dance, BadTimes, and Bulin 47.
Millionaire keeps its existing configuration.

Run `npm run media:prepare` with ffmpeg installed to create:

- A WebP poster up to 640px wide from the supplied clip.
- A 6-second H.264 hover preview up to 480px wide at 24fps, with no audio track.
- A full-length H.264 detail demo up to 720px wide with its original audio.

Smaller sources keep their native width instead of being upscaled. To prepare
just one new video, run `npm run media:prepare -- bad-times-ai`.

The original source files are preserved. Prepared videos use MP4 fast-start.
Neither source nor display-video duration is used for generation billing.
The generation durations, models, reference videos, and 10 Credits/second
policy remain separate and unchanged.

## Local acceptance

Set `LOCAL_DEMO_MEDIA=true` when building the local site. The server resolves
the six templates to their prepared `/demos/` assets and passes those URLs to
the gallery. Hover mounts only the requested lightweight preview; detail pages
use the full-length demo with `preload="none"` and native controls.

## Production

`LOCAL_DEMO_MEDIA` defaults to false. Production therefore continues to use
the existing verified Cloudflare R2 URLs. New R2 paths must be supplied or
verified after upload before replacing those URLs. This change does not upload
media or invent object names on `https://assets.vidoro.io`.
