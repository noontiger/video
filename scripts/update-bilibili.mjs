// update-bilibili.mjs
// Fetches the latest (and a few popular) videos for each configured Bilibili UP
// and regenerates src/data/videos.ts. Designed to run from GitHub Actions daily.
//
// Usage: node scripts/update-bilibili.mjs
//
// If the Bilibili API is unreachable or returns nothing, the script exits non-zero
// WITHOUT modifying videos.ts, so the last good state is preserved.

import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import crypto from 'node:crypto';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, '../src/data/videos.ts');

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

// Official UPs to pull from. Edit this list to add/remove sources.
const UPS = [
  { mid: '352637817', name: '品诺美食' },
  { mid: '1484963066', name: '南雍博瑞' },
  { mid: '473837611', name: '新华社' },
];

// How many videos to pull per UP: recent uploads + a few of their most-played.
const LATEST_PS = 12;
const HOT_PS = 5;

// WBI signing (Bilibili space API requires it since 2023).
const MIXIN_KEY_ENC_TAB = [
  46, 47, 18, 2, 53, 8, 23, 32, 15, 50, 10, 31, 58, 3, 45, 35, 27, 43, 5, 49,
  33, 9, 42, 19, 29, 28, 14, 39, 12, 38, 41, 13, 37, 48, 7, 16, 24, 55, 40,
  61, 26, 17, 0, 1, 60, 51, 30, 4, 22, 25, 54, 21, 56, 59, 6, 63, 57, 62, 11,
  36, 20, 34, 44, 52,
];

// Simple cookie jar so risk-control cookies (buvid3/buvid4) chain across requests.
const jar = [];
function cookieHeader() {
  return jar.join('; ');
}

function md5(s) {
  return crypto.createHash('md5').update(s).digest('hex');
}

function getMixinKey(orig) {
  return MIXIN_KEY_ENC_TAB.map((i) => orig[i]).join('').slice(0, 32);
}

async function getJson(url, headers, accumulate) {
  const r = await fetch(url, { headers });
  if (accumulate && typeof r.headers.getSetCookie === 'function') {
    for (const c of r.headers.getSetCookie()) jar.push(c.split(';')[0]);
  }
  if (!r.ok) {
    const t = await r.text();
    throw new Error('HTTP ' + r.status + ' for ' + url + ' :: ' + t.slice(0, 160));
  }
  return r.json();
}

async function getWbiKeys(cookie) {
  try {
    const j = await getJson(
      'https://api.bilibili.com/x/web-interface/nav',
      {
        'User-Agent': UA,
        'Referer': 'https://www.bilibili.com/',
        'Cookie': cookie,
      },
      true
    );
    const img = j.data.wbi_img.img_url.split('/').pop().split('.')[0];
    const sub = j.data.wbi_img.sub_url.split('/').pop().split('.')[0];
    return getMixinKey(img + sub);
  } catch (e) {
    console.warn('WBI key fetch failed, falling back to unsigned call: ' + e.message);
    return null;
  }
}

function sign(params, mixinKey) {
  const wts = Math.floor(Date.now() / 1000);
  const p = { ...params, wts };
  const sorted = Object.keys(p)
    .sort()
    .map((k) => k + '=' + encodeURIComponent(p[k]))
    .join('&');
  p.w_rid = md5(sorted + mixinKey);
  return p;
}

function mapCategory(tname) {
  const map = {
    美食: '美食',
    美食圈: '美食',
    动画: '动画',
    音乐: '音乐',
    纪录片: '纪录片',
    新闻: '新闻',
    资讯: '新闻',
    教程: '教程',
    科技: '教程',
    知识: '教程',
    学习: '教程',
    校园: '教程',
    科学: '教程',
    演示: '演示',
  };
  return map[tname] || '其它';
}

function parseLength(len, dur) {
  if (dur && Number(dur) > 0) return Number(dur);
  if (!len) return 0;
  const parts = String(len).split(':').map(Number);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 1) return parts[0];
  return 0;
}

function mapVideo(it, up) {
  const durationSec = parseLength(it.length, it.duration);
  const ts = it.created || it.pubdate;
  const date = ts ? new Date(ts * 1000).toISOString().slice(0, 10) : '';
  const pic = it.pic && it.pic.startsWith('//') ? 'https:' + it.pic : it.pic || '';
  return {
    bvid: it.bvid,
    title: it.title || '',
    description: it.description || it.title || '',
    category: mapCategory(it.tname),
    durationSec,
    date,
    poster: pic,
    channel: up.name,
    mid: up.mid,
  };
}

async function fetchUP(up, order, ps, mixinKey, cookie) {
  const headers = {
    'User-Agent': UA,
    'Referer': 'https://space.bilibili.com/' + up.mid + '/',
    'Cookie': cookie,
  };
  // accumulate any cookies the API sets (buvid refresh, etc.)
  const accumulate = true;
  let url;
  if (mixinKey) {
    const params = sign({ mid: up.mid, ps, pn: 1, order }, mixinKey);
    url = 'https://api.bilibili.com/x/space/wbi/arc/search?' + new URLSearchParams(params);
  } else {
    url =
      'https://api.bilibili.com/x/space/arc/search?' +
      new URLSearchParams({ mid: up.mid, ps, pn: 1, order });
  }
  const j = await getJson(url, headers, accumulate);
  if (j.code !== 0) throw new Error('Bilibili code ' + j.code + ': ' + j.message);
  const list = (j.data && j.data.list && j.data.list.vlist) || [];
  return list.map((it) => mapVideo(it, up));
}

async function withRetry(fn, n) {
  let lastErr;
  for (let i = 0; i < n; i++) {
    try {
      return await fn();
    } catch (e) {
      lastErr = e;
      console.warn('attempt ' + (i + 1) + ' failed: ' + e.message);
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
  throw lastErr;
}

function q(s) {
  return JSON.stringify(s);
}

function videoEntry(v) {
  return [
    '  {',
    "    id: 'bili-" + v.bvid.toLowerCase() + "',",
    '    title: ' + q(v.title) + ',',
    '    description: ' + q(v.description) + ',',
    "    type: 'embed',",
    "    source: 'bilibili',",
    '    channel: ' + q(v.channel) + ',',
    '    category: ' + q(v.category) + ',',
    "    embedUrl: bili('" + v.bvid + "'),",
    '    poster: ' + q(v.poster) + ',',
    '    durationSec: ' + v.durationSec + ',',
    '    durationText: fmt(' + v.durationSec + '),',
    "    size: 'unknown',",
    '    date: ' + q(v.date) + ',',
    '  },',
  ].join('\n');
}

export function buildVideosTs(allVideos) {
  const header = [
    '// ============================================================================',
    '//  VIDEO CONTENT — AUTO-GENERATED daily by scripts/update-bilibili.mjs',
    '//  (GitHub Actions: .github/workflows/daily-bilibili-update.yml).',
    '//  Do not edit this file by hand; changes are overwritten on the next run.',
    '// ============================================================================',
    '',
    "export type VideoType = 'embed' | 'file';",
    "export type VideoSource = 'youtube' | 'bilibili' | 'vimeo' | 'file';",
    "export type VideoCategory =",
    "  | '音乐'",
    "  | '教程'",
    "  | '纪录片'",
    "  | '动画'",
    "  | '演示'",
    "  | '美食'",
    "  | '新闻'",
    "  | '其它';",
    "export type VideoSize = 'small' | 'medium' | 'large' | 'unknown';",
    '',
    'export interface Video {',
    '  id: string;',
    '  title: string;',
    '  description: string;',
    '  type: VideoType;',
    '  source: VideoSource;',
    '  category: VideoCategory;',
    '  channel?: string; // shown as a tag',
    '  embedUrl?: string;',
    '  src?: string;',
    '  poster?: string;',
    '  durationSec: number;',
    '  durationText: string;',
    '  size: VideoSize;',
    '  date: string;',
    '}',
    '',
    'function fmt(totalSeconds: number): string {',
    '  if (!totalSeconds) return "—";',
    "  const h = Math.floor(totalSeconds / 3600);",
    '  const m = Math.floor((totalSeconds % 3600) / 60);',
    '  const s = totalSeconds % 60;',
    '  if (h > 0) return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;',
    '  return `${m}:${s.toString().padStart(2, "0")}`;',
    '}',
    '',
    'function bili(bvid: string): string {',
    "  return 'https://player.bilibili.com/player.html?bvid=' + bvid + '&page=1&high_quality=1&danmaku=0&autoplay=0';",
    '}',
  ].join('\n');

  const groups = UPS.map((up) => {
    const items = allVideos.filter((v) => v.channel === up.name);
    const entries = items.map(videoEntry).join('\n');
    return '  // ── ' + up.name + '（官方 UP：' + up.mid + '）──\n' + entries;
  }).join('\n\n');

  const videosArray = 'export const videos: Video[] = [\n' + groups + '\n];';

  const dailyPool =
    '// Only Bilibili videos participate in the daily "今日推荐" rotation.\n' +
    "export const dailyPool = videos.filter((v) => v.source === 'bilibili');";

  const filterLabels = [
    'export const filterLabels = {',
    '  category: {',
    "    all: '全部分类',",
    "    音乐: '音乐',",
    "    教程: '教程',",
    "    纪录片: '纪录片',",
    "    动画: '动画',",
    "    演示: '演示',",
    "    美食: '美食',",
    "    新闻: '新闻',",
    "    其它: '其它',",
    '  },',
    '  duration: {',
    "    all: '全部时长',",
    "    short: '5 分钟内',",
    "    medium: '5 - 15 分钟',",
    "    long: '15 分钟以上',",
    '  },',
    '  size: {',
    "    all: '全部大小',",
    "    small: '小于 50MB',",
    "    medium: '50 - 100MB',",
    "    large: '大于 100MB',",
    "    unknown: '未知（嵌入）',",
    '  },',
    '  sort: {',
    "    default: '默认排序',",
    "    'duration-asc': '时长升序',",
    "    'duration-desc': '时长降序',",
    "    newest: '最新添加',",
    '  },',
    '  source: {',
    "    all: '全部来源',",
    "    youtube: 'YouTube',",
    "    bilibili: 'Bilibili',",
    "    vimeo: 'Vimeo',",
    "    file: '本地文件',",
    '  },',
    '};',
  ].join('\n');

  return header + '\n\n' + videosArray + '\n\n' + dailyPool + '\n\n' + filterLabels + '\n';
}

async function freshCookies() {
  // Seed risk-control cookies so Bilibili doesn't answer with HTTP 412.
  try {
    await getJson('https://www.bilibili.com/', { 'User-Agent': UA }, true);
  } catch (e) {
    console.warn('homepage cookie seed failed: ' + e.message);
  }
  let cookie = cookieHeader();
  try {
    const f = await getJson(
      'https://api.bilibili.com/x/frontend/finger/spi',
      { 'User-Agent': UA, 'Cookie': cookie },
      true
    );
    const d = f.data || {};
    const b3 = d.buvid3 || d.b_3;
    const b4 = d.buvid4 || d.b_4;
    if (b3) jar.push('buvid3=' + b3);
    if (b4) jar.push('buvid4=' + b4);
  } catch (e) {
    console.warn('finger/spi failed: ' + e.message);
  }
  cookie = cookieHeader();
  await getWbiKeys(cookie); // also accumulates nav's Set-Cookie
  return cookieHeader();
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const all = [];
  const seen = new Set();
  for (const up of UPS) {
    // Re-seed a fresh session per UP — Bilibili tightens risk control mid-batch.
    const cookie = await freshCookies();
    const mixinKey = await getWbiKeys(cookie);
    const c2 = cookieHeader();
    const latest = await withRetry(
      () => fetchUP(up, 'pubdate', LATEST_PS, mixinKey, c2),
      4
    );
    await sleep(1500);
    const hot = await withRetry(
      () => fetchUP(up, 'click', HOT_PS, mixinKey, c2),
      4
    );
    for (const v of [...latest, ...hot]) {
      if (!seen.has(v.bvid)) {
        seen.add(v.bvid);
        all.push(v);
      }
    }
    console.log(up.name + ': +' + latest.length + ' latest, +' + hot.length + ' popular');
    await sleep(1500);
  }

  if (all.length === 0) {
    console.error('No videos fetched from Bilibili; aborting to preserve last good videos.ts.');
    process.exit(1);
  }

  const ts = buildVideosTs(all);
  writeFileSync(OUT, ts, 'utf8');
  console.log('Wrote ' + all.length + ' videos to ' + OUT);
}

// Run only when executed directly (allows importing buildVideosTs in tests).
import { pathToFileURL } from 'node:url';
import { resolve as pathResolve } from 'node:path';
const __filename = fileURLToPath(import.meta.url);
if (process.argv[1] && __filename === pathResolve(process.argv[1])) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
