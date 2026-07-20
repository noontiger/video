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

  // ───────────── 品诺美食开课啦（官方 UP：352637817） ─────────────
  {
    id: 'pn-1',
    title: '一勺热油直接泼进芝麻酱里，没想到芝麻酱还能这么调？',
    description: '品诺美食：为什么这样泄出来的芝麻酱反而更香更浓厚？',
    type: 'embed',
    source: 'bilibili',
    channel: '品诺美食',
    category: '美食',
    embedUrl: bili('BV1baKU6TExL'),
    durationSec: 110,
    durationText: fmt(110),
    size: 'unknown',
    date: '2026-06-19',
  },
  {
    id: 'pn-2',
    title: '一个小小的油酥饼，做法和手法就有这么多讲究',
    description: '品诺美食：跟着面点老师傅学就是靠谱~',
    type: 'embed',
    source: 'bilibili',
    channel: '品诺美食',
    category: '美食',
    embedUrl: bili('BV1khNw6tE9t'),
    durationSec: 216,
    durationText: fmt(216),
    size: 'unknown',
    date: '2026-06-16',
  },
  {
    id: 'pn-3',
    title: '这个酱牛肉方法真是简单方便，在家轻松都能做出来',
    description: '品诺美食：配方无保留的家常酱牛肉教程。',
    type: 'embed',
    source: 'bilibili',
    channel: '品诺美食',
    category: '美食',
    embedUrl: bili('BV114Nw6cEiX'),
    durationSec: 157,
    durationText: fmt(157),
    size: 'unknown',
    date: '2026-06-14',
  },

  // ───────────── 南雍博瑞（官方 UP：1484963066） ─────────────
  {
    id: 'ny-1',
    title: '王府井的夜，全聚德的烟火',
    description: '南雍博瑞：王府井夜色与全聚德美食记录。',
    type: 'embed',
    source: 'bilibili',
    channel: '南雍博瑞',
    category: '美食',
    embedUrl: bili('BV1p3V86sEtV'),
    durationSec: 151,
    durationText: fmt(151),
    size: 'unknown',
    date: '2026-06-28',
  },
  {
    id: 'ny-2',
    title: '来广州必吃红米肠，叉烧包，虾饺皇，鲜虾干蒸烧卖，肠粉',
    description: '南雍博瑞：广州早茶美食巡礼。',
    type: 'embed',
    source: 'bilibili',
    channel: '南雍博瑞',
    category: '美食',
    embedUrl: bili('BV13nVc6RErJ'),
    durationSec: 18,
    durationText: fmt(18),
    size: 'unknown',
    date: '2026-06-25',
  },
  {
    id: 'ny-3',
    title: '会舞动的广州塔',
    description: '南雍博瑞：广州塔夜景记录。',
    type: 'embed',
    source: 'bilibili',
    channel: '南雍博瑞',
    category: '其它',
    embedUrl: bili('BV1JKVc6NEw4'),
    durationSec: 0,
    durationText: fmt(0),
    size: 'unknown',
    date: '2026-06-22',
  },

  // ───────────── 新华社（官方 UP：473837611） ─────────────
  {
    id: 'xh-1',
    title: '外交部：日方在核问题上错判形势将付出沉重代价',
    description: '新华社：外交部例行记者会快讯。',
    type: 'embed',
    source: 'bilibili',
    channel: '新华社',
    category: '新闻',
    embedUrl: bili('BV1D1Km6BECC'),
    durationSec: 50,
    durationText: fmt(50),
    size: 'unknown',
    date: '2026-06-19',
  },
  {
    id: 'xh-2',
    title: '日本防卫大臣称“有必要讨论核武器”',
    description: '新华社：国际时事快讯。',
    type: 'embed',
    source: 'bilibili',
    channel: '新华社',
    category: '新闻',
    embedUrl: bili('BV1QkKm66EXE'),
    durationSec: 54,
    durationText: fmt(54),
    size: 'unknown',
    date: '2026-06-19',
  },
  {
    id: 'xh-3',
    title: '新华社记者亲历一名17岁巴勒斯坦青年的葬礼',
    description: '新华社：记者前线纪实。',
    type: 'embed',
    source: 'bilibili',
    channel: '新华社',
    category: '新闻',
    embedUrl: bili('BV1cWKm69EXk'),
    durationSec: 109,
    durationText: fmt(109),
    size: 'unknown',
    date: '2026-06-19',
  },
];

// Only Bilibili videos participate in the daily "今日推荐" rotation.
export const dailyPool = videos.filter((v) => v.source === 'bilibili');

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
    美食: '美食',
    新闻: '新闻',
    其它: '其它',
  },
  channel: {
    all: '全部频道',
    新华社: '新华社',
    品诺美食: '品诺美食',
    南雍博瑞: '南雍博瑞',
    经典: '经典',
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
