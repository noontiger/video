# video — Video Gallery

A video gallery site built with [Astro](https://astro.build), deployed to GitHub Pages at **https://noontiger.github.io/video/**.

Supports **both** playback styles:
- **Embedded** videos (YouTube / Bilibili / Vimeo, etc.) via an iframe lightbox.
- **Local / file** videos via the native HTML `<video>` player.

## Add your videos

Edit `src/data/videos.ts`. Each item has a `type`:
- `type: 'embed'` → set `embedUrl` to the embeddable player URL.
- `type: 'file'` → set `src` to a video file (put it in `public/videos/` and reference `/video/videos/your.mp4`, or any public `.mp4` URL).

`poster` (thumbnail) is optional; if omitted a gradient placeholder is shown.

## Develop

```bash
npm install
npm run dev      # local preview at http://localhost:4321/video/
npm run build    # static build to ./dist
```

## Deploy

Pushing to `main` triggers the GitHub Actions workflow (`.github/workflows/deploy.yml`) which builds and publishes to GitHub Pages automatically.
