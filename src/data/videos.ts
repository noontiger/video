// ============================================================================
//  VIDEO CONTENT  —  placeholder samples. REPLACE with your own videos.
//  Two kinds:
//   - type: 'embed'  -> set `embedUrl` to the iframe/embeddable player URL
//                       (YouTube: https://www.youtube.com/embed/<ID>
//                        Bilibili: https://player.bilibili.com/player.html?bvid=<BV>
//                        Vimeo:   https://player.vimeo.com/video/<ID>)
//   - type: 'file'   -> set `src` to a video file path/URL
//                       (local: put the file in /public/videos/foo.mp4 and use
//                        "/video/videos/foo.mp4"; or any public http(s) .mp4 URL)
//  `poster` (thumbnail) is optional; if omitted a gradient placeholder is used.
//  After editing, commit & push to `main`; GitHub Actions redeploys to Pages.
// ============================================================================

export interface Video {
  id: string;
  title: string;
  description: string;
  type: 'embed' | 'file';
  embedUrl?: string;
  src?: string;
  poster?: string;
  duration?: string;
}

export const videos: Video[] = [
  {
    id: 'v1',
    title: 'Never Gonna Give You Up',
    description: 'A classic embed example (YouTube). Click to play in the lightbox.',
    type: 'embed',
    embedUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    poster: 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
    duration: '3:33',
  },
  {
    id: 'v2',
    title: 'Big Buck Bunny (local <video>)',
    description: 'A self-hosted / file example using a public sample MP4 in a native player.',
    type: 'file',
    src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    duration: '9:56',
  },
  {
    id: 'v3',
    title: 'Big Buck Bunny (embed)',
    description: 'The same film embedded via YouTube — demonstrates the embed player path.',
    type: 'embed',
    embedUrl: 'https://www.youtube.com/embed/aqz-KE-bpKQ',
    poster: 'https://img.youtube.com/vi/aqz-KE-bpKQ/hqdefault.jpg',
    duration: '9:56',
  },
  {
    id: 'v4',
    title: 'Sample Clip (file)',
    description: 'Another file-type sample pointing at a public MP4.',
    type: 'file',
    src: 'https://www.w3schools.com/html/mov_bbb.mp4',
    duration: '0:10',
  },
  {
    id: 'v5',
    title: 'Mountain Timelapse (embed)',
    description: 'Placeholder embed card — replace embedUrl with your own video.',
    type: 'embed',
    embedUrl: 'https://www.youtube.com/embed/aqz-KE-bpKQ',
    poster: 'https://img.youtube.com/vi/aqz-KE-bpKQ/hqdefault.jpg',
    duration: '—',
  },
  {
    id: 'v6',
    title: 'Product Demo (file)',
    description: 'Placeholder file card — replace src with your own video file.',
    type: 'file',
    src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    duration: '—',
  },
];
