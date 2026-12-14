# Small Town TV

A scheduled web broadcast: every viewer sees the same frame at the same moment. Static Vite site, no server.

```sh
npm install
npm run placeholders   # needs ffmpeg with drawtext (macOS: brew install ffmpeg-full)
npm run dev            # http://localhost:5173  (add ?t=2026-12-14T03:00:00-06:00 to fake the clock)
npm run build          # dist/ (includes public/media/)
```

**Swap in a master:** `npm run ingest -- <master file> <ep number>` encodes it to `public/media/epNN.mp4` (1080p H.264/AAC) and writes its real length into `data/channels.json`. Rebuild.

Type specimen: `/specimen.html` (`?font=1–6` on the site; to use a licensed font, add one `@font-face` and set `--font` in `src/style.css`).

Schedule: `data/channels.json`. Bulletin slides: `data/bulletin.json` (`template` is `notice` or `list`). Epoch, hours, timings (including the page-load build) and weather location: `src/config.js` (live conditions from Open-Meteo, free, no key).
