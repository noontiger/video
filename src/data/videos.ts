// ============================================================================
//  VIDEO CONTENT — replace with your own videos.
//
//  Supported players / sources:
//   - youtube:  https://www.youtube.com/embed/<ID>
//   - bilibili: https://player.bilibili.com/player.html?bvid=<BV>&page=1&...
//   - vimeo:    https://player.vimeo.com/video/<ID>
//   - file:     any public .mp4 / .webm URL or "/video/videos/foo.mp4"
//
//  Filtering metadata: source, category, durationSec, size
//  After editing, commit & push to `main`; GitHub Actions redeploys to Pages.
// ============================================================================

export type VideoType = 'embed' | 'file';
export type VideoSource = 'youtube' | 'bilibili' | 'vimeo' | 'file';
export type VideoCategory = '音乐' | '教程' | '纪录片' | '动画' | '演示' | '其它';
export type VideoSize = 'small' | 'medium' | 'large' | 'unknown';

export interface Video {
  id: string;
  title: string;
  description: string;
  type: VideoType;
  source: VideoSource;
  category: VideoCategory;
  embedUrl?: string;
  src?: string;
  poster?: string;
  durationSec: number; // seconds, 0 if unknown
  durationText: string; // e.g. "3:33" or "—"
  size: VideoSize; // small <50MB, medium 50-100MB, large >100MB, unknown for embeds
  date: string; // ISO date for "newest" sort
}

function fmt(totalSeconds: number): string {
  if (!totalSeconds) return '—';
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export const videos: Video[] = [
  // ───────────── YouTube ─────────────
  {
    id: 'yt-1',
    title: 'Never Gonna Give You Up',
    description: 'YouTube 经典示例，点击在灯箱中播放。',
    type: 'embed',
    source: 'youtube',
    category: '音乐',
    embedUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    poster: 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
    durationSec: 213,
    durationText: fmt(213),
    size: 'unknown',
    date: '2024-01-15',
  },
  {
    id: 'yt-2',
    title: 'Big Buck Bunny',
    description: 'YouTube 上的开源动画短片，可自由分发。',
    type: 'embed',
    source: 'youtube',
    category: '动画',
    embedUrl: 'https://www.youtube.com/embed/aqz-KE-bpKQ',
    poster: 'https://img.youtube.com/vi/aqz-KE-bpKQ/hqdefault.jpg',
    durationSec: 596,
    durationText: fmt(596),
    size: 'unknown',
    date: '2024-02-08',
  },
  {
    id: 'yt-3',
    title: 'Gangnam Style',
    description: 'YouTube 音乐示例，来自官方频道。',
    type: 'embed',
    source: 'youtube',
    category: '音乐',
    embedUrl: 'https://www.youtube.com/embed/9bZkp7q19f0',
    poster: 'https://img.youtube.com/vi/9bZkp7q19f0/hqdefault.jpg',
    durationSec: 253,
    durationText: fmt(253),
    size: 'unknown',
    date: '2024-03-20',
  },
  {
    id: 'yt-4',
    title: 'YouTube Demo Video',
    description: 'YouTube 官方示例视频，用于测试播放器。',
    type: 'embed',
    source: 'youtube',
    category: '演示',
    embedUrl: 'https://www.youtube.com/embed/M7lc1UVf-VE',
    poster: 'https://img.youtube.com/vi/M7lc1UVf-VE/hqdefault.jpg',
    durationSec: 120,
    durationText: fmt(120),
    size: 'unknown',
    date: '2024-04-02',
  },
  // ───────────── Bilibili ─────────────
  {
    id: 'bl-1',
    title: '【春晚鬼畜】赵本山：我就是念诗之王！【改革春风吹满地】',
    description: 'Bilibili 嵌入示例（已验证可播放），使用官方播放器 iframe，已禁用弹幕。',
    type: 'embed',
    source: 'bilibili',
    category: '音乐',
    embedUrl: 'https://player.bilibili.com/player.html?bvid=BV1bW411n7fY&page=1&high_quality=1&danmaku=0&autoplay=0',
    durationSec: 152,
    durationText: fmt(152),
    size: 'unknown',
    date: '2024-05-10',
  },
  {
    id: 'bl-2',
    title: '试吃一款网红八爪鱼',
    description: 'Bilibili 演示类短视频示例（已验证可播放），用于测试短时长嵌入。',
    type: 'embed',
    source: 'bilibili',
    category: '演示',
    embedUrl: 'https://player.bilibili.com/player.html?bvid=BV1Qx411d7HJ&page=1&high_quality=1&danmaku=0&autoplay=0',
    durationSec: 139,
    durationText: fmt(139),
    size: 'unknown',
    date: '2024-06-05',
  },
  {
    id: 'bl-3',
    title: '字幕君交流场所',
    description: 'Bilibili 长视频示例（已验证可播放），用于测试长时长（>15 分钟）嵌入与筛选。',
    type: 'embed',
    source: 'bilibili',
    category: '其它',
    embedUrl: 'https://player.bilibili.com/player.html?bvid=BV1xx411c7mD&page=1&high_quality=1&danmaku=0&autoplay=0',
    durationSec: 2055,
    durationText: fmt(2055),
    size: 'unknown',
    date: '2024-07-18',
  },
  // ───────────── Local / file ─────────────
  {
    id: 'file-1',
    title: 'Tears of Steel (file)',
    description: '本地文件示例，较大体积（>100MB），用于测试大文件播放。',
    type: 'file',
    source: 'file',
    category: '动画',
    src: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    durationSec: 734,
    durationText: fmt(734),
    size: 'large',
    date: '2024-02-22',
  },
  {
    id: 'file-2',
    title: 'Big Buck Bunny (file)',
    description: '本地文件示例，中等体积，经典开源动画。',
    type: 'file',
    source: 'file',
    category: '动画',
    src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    durationSec: 596,
    durationText: fmt(596),
    size: 'medium',
    date: '2024-03-12',
  },
  {
    id: 'file-3',
    title: 'Sample Clip (file)',
    description: '本地文件示例，小体积短视频，快速加载。',
    type: 'file',
    source: 'file',
    category: '演示',
    src: 'https://www.w3schools.com/html/mov_bbb.mp4',
    durationSec: 10,
    durationText: fmt(10),
    size: 'small',
    date: '2024-08-01',
  },
  {
    id: 'file-4',
    title: 'Another Local Demo',
    description: '本地文件演示示例，中等体积，可替换为你自己的 MP4。',
    type: 'file',
    source: 'file',
    category: '演示',
    src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    durationSec: 596,
    durationText: fmt(596),
    size: 'medium',
    date: '2024-06-28',
  },
  // ───────────── Vimeo (bonus) ─────────────
  {
    id: 'vm-1',
    title: 'Vimeo Sample',
    description: 'Vimeo 嵌入示例，展示第三种嵌入来源。',
    type: 'embed',
    source: 'vimeo',
    category: '其它',
    embedUrl: 'https://player.vimeo.com/video/148751763?title=0&byline=0&portrait=0',
    poster: 'https://vumbnail.com/148751763.jpg',
    durationSec: 180,
    durationText: fmt(180),
    size: 'unknown',
    date: '2024-01-30',
  },
];

export const filterLabels = {
  source: {
    all: '全部来源',
    youtube: 'YouTube',
    bilibili: 'Bilibili',
    vimeo: 'Vimeo',
    file: '本地文件',
  },
  category: {
    all: '全部分类',
    音乐: '音乐',
    教程: '教程',
    纪录片: '纪录片',
    动画: '动画',
    演示: '演示',
    其它: '其它',
  },
  duration: {
    all: '全部时长',
    short: '5 分钟内',
    medium: '5 - 15 分钟',
    long: '15 分钟以上',
  },
  size: {
    all: '全部大小',
    small: '小于 50MB',
    medium: '50 - 100MB',
    large: '大于 100MB',
    unknown: '未知（嵌入）',
  },
  sort: {
    default: '默认排序',
    'duration-asc': '时长升序',
    'duration-desc': '时长降序',
    newest: '最新添加',
  },
};
