# RedCam Studio website

Source and media for the [published RedCam Studio site](https://redcam-studio.salty-peony-8406.chatgpt.site), source commit `a1ae91eafe999025f68f1751fd0620446ca1523b` (version 10). The catalog, category ordering and captions are in `lib/default-catalog.json`; the presentation and video playback are in `app/portfolio.tsx` and `app/globals.css`.

## Restore five large video files

GitHub's connected upload has a single-file size limit. All original bytes for five large videos are stored in `media-parts/`. After cloning, run:

```sh
node scripts/restore-large-media.mjs
pnpm install
pnpm build
```

The restore script joins the numbered parts into `public/media/` and verifies each resulting SHA-256 hash. Other photos, posters and videos are stored directly in `public/media/`. Keep `media-parts/` under version control so a clone remains complete.

The published Site uses Cloudflare D1 and R2 for studio editor changes and uploads. Runtime database records and secrets are managed by the Site and are separate from this repository.
