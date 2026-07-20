// ============================================================================
//  VIDEO CONTENT — replace with your own videos.
//
//  Supported players / sources:
//   - youtube:  https://www.youtube.com/embed/<ID>
//   - bilibili: https://player.bilibili.com/player.html?bvid=<BV>&page=1&...
//   - vimeo:    https://player.vimeo.com/video/<ID>
//   - file:     any public .mp4 / .webm URL or "/video/videos/foo.mp4"
//
//  This gallery is Bilibili-first. The seed list below is curated from the
//  official Bilibili channels 新华社 / 品诺美食开课啦 / 南雍博瑞. Every day the
//  site surfaces a different "今日推荐" pick (computed client-side from the
//  date) so the featured content rotates automatically.
//
//  You can also add videos at runtime with the "创建视频" button:
//   - paste a YouTube / Bilibili / Vimeo link to embed it, or
//   - upload a local video file to play it back (session only).
//
//  Filtering metadata: source, category, channel, durationSec, size
//  After editing, commit & push to `main`; GitHub Actions redeploys to Pages.
// ============================================================================

export type VideoType = 'embed' | 'file';
export type VideoSource = 'youtube' | 'bilibili' | 'vimeo' | 'file';
export type VideoCategory =
  | '音乐'
  | '教程'
  | '纪录片'
  | '动画'
  | '演示'
  | '美食'
  | '新闻'
  | '其它';
export type VideoSize = 'small' | 'medium' | 'large' | 'unknown';

export interface Video {
  id: string;
  title: string;
  description: string;
  type: VideoType;
  source: VideoSource;
  category: VideoCategory;
  channel?: string; // e.g. 新华社 / 品诺美食 / 南雍博瑞 — shown as a tag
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

// Canonical Bilibili embed player URL (danmaku off, no autoplay).
function bili(bvid: string): string {
  return `https://player.bilibili.com/player.html?bvid=${bvid}&page=1&high_quality=1&danmaku=0&autoplay=0`;
}

export const videos: Video[] = [
  // ───────────── 已在 B 站验证可播放的示例（保留） ─────────────
  {
    id: 'bl-1',
    title: '【春晚鬼畜】赵本山：我就是念诗之王！【改革春风吹满地】',
    description: 'Bilibili 嵌入示例（已验证可播放），使用官方播放器 iframe，已禁用弹幕。',
    type: 'embed',
    source: 'bilibili',
    channel: '经典',
    category: '音乐',
    embedUrl: bili('BV1bW411n7fY'),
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
    channel: '经典',
    category: '演示',
    embedUrl: bili('BV1Qx411d7HJ'),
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
    channel: '经典',
    category: '其它',
    embedUrl: bili('BV1xx411c7mD'),
    durationSec: 2055,
    durationText: fmt(2055),
    size: 'unknown',
    date: '2024-07-18',
  },
];

// Only Bilibili videos participate in the daily "今日推荐" rotation.
export const dailyPool = videos.filter((v) => v.source === 'bilibili');

export const filterLabels = {
  category: {
    all: '全部分类',
    音乐: '音乐',
    教程: '教程',
    纪录片: '纪录片',
    动画: '动画',
    演示: '演示',
    美食: '美食',
    新闻: '新闻',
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
  source: {
    all: '全部来源',
    youtube: 'YouTube',
    bilibili: 'Bilibili',
    vimeo: 'Vimeo',
    file: '本地文件',
  },
};
