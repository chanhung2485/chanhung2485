import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import * as simpleIcons from 'simple-icons';
import subsetFont from 'subset-font';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const CONFIG_PATH = path.join(__dirname, 'config.json');
const DATA_PATH = path.join(__dirname, 'data', 'github.json');
const CARDS_DIR = path.join(__dirname, 'cards');
const README_PATH = path.join(ROOT_DIR, 'README.md');
const FONT_REGULAR_PATH = path.join(__dirname, 'fonts', 'JetBrainsMono-Regular.ttf');
const FONT_BOLD_PATH = path.join(__dirname, 'fonts', 'JetBrainsMono-Bold.ttf');

const PIXEL_FONT_5X7 = {
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11100', '10010', '10001', '10001', '10001', '10010', '11100'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  F: ['11111', '10000', '10000', '11110', '10000', '10000', '10000'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01110'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  J: ['00111', '00010', '00010', '00010', '10010', '10010', '01100'],
  K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  Q: ['01110', '10001', '10001', '10001', '10101', '10010', '01101'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  X: ['10001', '10001', '01010', '00100', '01010', '10001', '10001'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  Z: ['11111', '00001', '00010', '00100', '01000', '10000', '11111'],
  '0': ['01110', '10011', '10101', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['01110', '10000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00001', '01110'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  '_': ['00000', '00000', '00000', '00000', '00000', '00000', '11111'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
};

const LINE_ICONS = {
  vscode:
    '<polyline points="8 7 3 12 8 17"/><polyline points="16 7 21 12 16 17"/><line x1="14" y1="5" x2="10" y2="19"/>',
  linkedin:
    '<rect x="3" y="3" width="18" height="18" rx="3"/><line x1="8" y1="11" x2="8" y2="16.5"/><circle cx="8" cy="7.8" r="0.9" fill="currentColor" stroke="none"/><path d="M12 16.5v-5.5m0 2c0-1.6 1.2-2.2 2.3-2.2s2.2.8 2.2 2.4v3.3"/>',
  email:
    '<rect x="3" y="5" width="18" height="14" rx="2.5"/><polyline points="3.5 7 12 13 20.5 7"/>',
  mail:
    '<rect x="3" y="5" width="18" height="14" rx="2.5"/><polyline points="3.5 7 12 13 20.5 7"/>',
  pin:
    '<path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/>',
  repo:
    '<path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H19v18H7.5A2.5 2.5 0 0 0 5 22z"/><path d="M5 4.5V20"/><path d="M9 7h6"/><path d="M9 11h4"/>',
  default:
    '<rect x="3" y="4" width="18" height="16" rx="3"/><polyline points="8 10 10.5 12.5 8 15"/><line x1="13" y1="15" x2="16.5" y2="15"/>',
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function unesc(str) {
  return str
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&');
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function mixHex(a, b, t) {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  const c = (x, y) => Math.round(x + (y - x) * t).toString(16).padStart(2, '0');
  return `#${c(r1, r2)}${c(g1, g2)}${c(b1, b2)}`;
}

function portraitPalette(theme, mode) {
  const sq = theme.squares;
  // Index 0 = empty background; indices 1..7 ordered from brightest photo highlight to darkest shadow.
  if (mode === 'light') {
    return [
      sq[0],
      mixHex(sq[0], sq[1], 0.55),
      sq[1],
      mixHex(sq[1], sq[2], 0.55),
      sq[2],
      sq[3],
      sq[4],
      mixHex(sq[4], theme.text, 0.35),
    ];
  }
  return [
    sq[0],
    mixHex(sq[4], theme.text, 0.42),
    sq[4],
    sq[3],
    mixHex(sq[2], sq[3], 0.45),
    sq[2],
    sq[1],
    mixHex(sq[0], sq[1], 0.55),
  ];
}

function seededRand(seedStr) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i += 1) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shortHash(text) {
  return crypto.createHash('sha1').update(text).digest('hex').slice(0, 7);
}

function truncate(text, maxChars) {
  if (text.length <= maxChars) return text;
  return `${text.slice(0, Math.max(1, maxChars - 1)).trimEnd()}…`;
}

function wrapText(text, maxChars, maxLines = 2) {
  const words = String(text ?? '').trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) {
        const idx = words.indexOf(word);
        const rest = words.slice(idx).join(' ');
        lines.push(truncate(rest, maxChars));
        return lines;
      }
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

function formatNumber(n) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 10_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}k`;
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function formatShortDate(iso, includeYear = false) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  const label = `${MONTHS[m - 1]} ${d}`;
  return includeYear ? `${label}, ${y}` : label;
}

function formatDateRange(start, end) {
  if (!start || !end) return 'No activity yet';
  if (start === end) return formatShortDate(start, true);
  const sameYear = start.slice(0, 4) === end.slice(0, 4);
  return `${formatShortDate(start, !sameYear)} - ${formatShortDate(end, true)}`;
}

function resolveSimpleIcon(slug) {
  if (!slug) return null;
  const cleaned = String(slug).toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!cleaned) return null;
  const key = `si${cleaned[0].toUpperCase()}${cleaned.slice(1)}`;
  return simpleIcons[key] ?? null;
}

function renderIconMarkup(slug, x, y, size, color) {
  const si = resolveSimpleIcon(slug);
  const scale = +(size / 24).toFixed(4);
  if (si) {
    return `<g transform="translate(${x} ${y}) scale(${scale})"><path d="${si.path}" fill="${color}"/></g>`;
  }
  const key = String(slug ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const inner = LINE_ICONS[key] ?? LINE_ICONS.default;
  return `<g transform="translate(${x} ${y}) scale(${scale})" color="${color}" fill="none" stroke="${color}" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${inner}</g>`;
}

async function createFontSubsetter() {
  const [regularBuf, boldBuf] = await Promise.all([
    fs.readFile(FONT_REGULAR_PATH),
    fs.readFile(FONT_BOLD_PATH),
  ]);
  const cache = new Map();

  async function subsetFor(weight, chars) {
    const unique = [...new Set(chars)].sort().join('');
    if (!unique) return null;
    const key = `${weight}:${unique}`;
    if (cache.has(key)) return cache.get(key);
    const buf = weight === 700 ? boldBuf : regularBuf;
    const out = await subsetFont(buf, unique, { targetFormat: 'woff2' });
    const b64 = out.toString('base64');
    cache.set(key, b64);
    return b64;
  }

  return async function buildFontCss(svgBody) {
    const regularChars = [];
    const boldChars = [];
    const textRegex = /<text\b([^>]*)>([\s\S]*?)<\/text>/g;
    let match;
    while ((match = textRegex.exec(svgBody)) !== null) {
      const attrs = match[1];
      const rawContent = match[2].replace(/<[^>]+>/g, '');
      const decoded = unesc(rawContent);
      const isBold = /font-weight=["'](?:700|bold)["']|class=["'][^"']*\bbold\b/.test(attrs);
      const bucket = isBold ? boldChars : regularChars;
      for (const ch of decoded) bucket.push(ch);
    }

    const rules = [];
    const regB64 = await subsetFor(400, regularChars);
    if (regB64) {
      rules.push(
        `@font-face{font-family:'JetBrains Mono';font-style:normal;font-weight:400;src:url('data:font/woff2;base64,${regB64}') format('woff2');}`,
      );
    }
    const boldB64 = await subsetFor(700, boldChars);
    if (boldB64) {
      rules.push(
        `@font-face{font-family:'JetBrains Mono';font-style:normal;font-weight:700;src:url('data:font/woff2;base64,${boldB64}') format('woff2');}`,
      );
    }
    return rules.join('\n');
  };
}

function sampleBadge(x, y, theme) {
  const label = 'Sample data';
  const w = Math.round(label.length * 11 * 0.6 + 18);
  return `
    <g>
      <rect x="${x - w}" y="${y - 14}" width="${w}" height="20" rx="5" fill="${theme.squares[0]}" stroke="${theme.border}" stroke-width="1"/>
      <text x="${x - w / 2}" y="${y}" text-anchor="middle" font-size="11" fill="${theme.secondaryText}">${label}</text>
    </g>
  `;
}

async function wrapSvg({ width, height, title, css, body, buildFontCss }) {
  const fontCss = await buildFontCss(body);
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(title)}">`,
    `  <title>${esc(title)}</title>`,
    `  <style><![CDATA[`,
    fontCss,
    `text { font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }`,
    `.bold { font-weight: 700; }`,
    css,
    `  ]]></style>`,
    body,
    `</svg>`,
    '',
  ].join('\n');
}

async function buildPortraitGrid(avatarPath, avatarCrop) {
  const size = 40;
  let img = sharp(avatarPath).rotate();
  const meta = await img.metadata();
  const w = meta.width ?? 400;
  const h = meta.height ?? 400;

  if (avatarCrop && typeof avatarCrop.scale === 'number') {
    const side = Math.max(40, Math.round(Math.min(w, h) * clamp(avatarCrop.scale, 0.2, 1)));
    const cx = clamp(avatarCrop.centerX ?? 0.5, 0, 1) * w;
    const cy = clamp(avatarCrop.centerY ?? 0.4, 0, 1) * h;
    const left = clamp(Math.round(cx - side / 2), 0, Math.max(0, w - side));
    const top = clamp(Math.round(cy - side / 2), 0, Math.max(0, h - side));
    img = img.extract({ left, top, width: side, height: side }).resize(256, 256, { kernel: 'lanczos3' });
  } else {
    img = img.resize(256, 256, { fit: 'cover', position: sharp.strategy.attention, kernel: 'lanczos3' });
  }

  // Two-step resize so CLAHE runs at 256x256 before Lanczos downsampling to 40x40.
  const mid = await img.clahe({ width: 48, height: 48, maxSlope: 2 }).removeAlpha().raw().toBuffer();
  const { data } = await sharp(mid, { raw: { width: 256, height: 256, channels: 3 } })
    .resize(size, size, { kernel: 'lanczos3' })
    .raw()
    .toBuffer({ resolveWithObject: true });

  const rgb = [];
  const lum = [];
  for (let i = 0; i < size * size; i += 1) {
    const r = data[i * 3];
    const g = data[i * 3 + 1];
    const b = data[i * 3 + 2];
    rgb.push([r, g, b]);
    lum.push(0.299 * r + 0.587 * g + 0.114 * b);
  }

  // Detect plain background from top & upper-side border pixels.
  const borderSamples = [];
  for (let c = 0; c < size; c += 1) borderSamples.push(rgb[c]);
  for (let r = 1; r < 26; r += 1) {
    borderSamples.push(rgb[r * size]);
    borderSamples.push(rgb[r * size + (size - 1)]);
  }
  const med = [0, 1, 2].map((ch) => {
    const sorted = borderSamples.map((p) => p[ch]).sort((a, b) => a - b);
    return sorted[Math.floor(sorted.length / 2)];
  });
  const distToMed = (p) => Math.hypot(p[0] - med[0], p[1] - med[1], p[2] - med[2]);
  const borderDists = borderSamples.map(distToMed).sort((a, b) => a - b);
  const borderMad = borderDists[Math.floor(borderDists.length / 2)];

  const medLum = 0.299 * med[0] + 0.587 * med[1] + 0.114 * med[2];
  const isPlainBackdrop = (borderMad < 18 && medLum > 145) || borderMad < 7;

  const isBg = new Uint8Array(size * size);

  if (isPlainBackdrop) {
    // Plain studio background: flood-fill connected border pixels near median color.
    const queue = [];
    const tryPush = (r, c) => {
      const idx = r * size + c;
      if (isBg[idx]) return;
      if (distToMed(rgb[idx]) < 42) {
        isBg[idx] = 1;
        queue.push([r, c]);
      }
    };
    for (let c = 0; c < size; c += 1) {
      tryPush(0, c);
      tryPush(size - 1, c);
    }
    for (let r = 0; r < size; r += 1) {
      tryPush(r, 0);
      tryPush(r, size - 1);
    }
    while (queue.length) {
      const [r, c] = queue.shift();
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < size && nc >= 0 && nc < size) tryPush(nr, nc);
      }
    }
  } else {
    // Close-up or mixed background: preserve dark hair at top, only clear bright plain edge wall patches.
    const queue = [];
    const tryEdgeWall = (r, c) => {
      const idx = r * size + c;
      if (isBg[idx]) return;
      const [pr, pg, pb] = rgb[idx];
      const sat = Math.max(pr, pg, pb) - Math.min(pr, pg, pb);
      if (lum[idx] > 178 && sat < 48) {
        isBg[idx] = 1;
        queue.push([r, c]);
      }
    };
    for (let c = 0; c < size; c += 1) tryEdgeWall(0, c);
    for (let r = 0; r < size; r += 1) {
      tryEdgeWall(r, 0);
      tryEdgeWall(r, size - 1);
    }
    while (queue.length) {
      const [r, c] = queue.shift();
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= 0 && nr < size && nc >= 0 && nc < size) tryEdgeWall(nr, nc);
      }
    }
  }

  // Gentle local contrast sharpening on luminance so facial features pop at 40x40.
  const sharpened = new Float64Array(size * size);
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      let sum = 0;
      let cnt = 0;
      for (let dr = -1; dr <= 1; dr += 1) {
        for (let dc = -1; dc <= 1; dc += 1) {
          const nr = clamp(r + dr, 0, size - 1);
          const nc = clamp(c + dc, 0, size - 1);
          sum += lum[nr * size + nc];
          cnt += 1;
        }
      }
      const avg = sum / cnt;
      const idx = r * size + c;
      sharpened[idx] = clamp(lum[idx] + 0.45 * (lum[idx] - avg), 0, 255);
    }
  }

  const fgVals = [];
  for (let i = 0; i < size * size; i += 1) {
    if (!isBg[i]) fgVals.push(sharpened[i]);
  }
  fgVals.sort((a, b) => a - b);
  const lo = fgVals[Math.floor(fgVals.length * 0.03)] ?? 0;
  const hi = fgVals[Math.floor(fgVals.length * 0.97)] ?? 255;
  const span = Math.max(hi - lo, 20);

  // Blend linear luminance with percentile rank so all 7 shades carry facial midtones cleanly.
  const grid = Array.from({ length: size }, () => new Array(size).fill(0));
  const fgCount = Math.max(1, fgVals.length - 1);
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const idx = r * size + c;
      if (isBg[idx]) {
        grid[r][c] = 0;
      } else {
        const val = sharpened[idx];
        const linear = clamp((val - lo) / span, 0, 1);
        let low = 0;
        let high = fgVals.length - 1;
        while (low < high) {
          const midIdx = (low + high) >> 1;
          if (fgVals[midIdx] < val) low = midIdx + 1;
          else high = midIdx;
        }
        const rank = low / fgCount;
        const blended = clamp(0.55 * linear + 0.45 * rank, 0, 1);
        grid[r][c] = 7 - Math.min(6, Math.floor(blended * 7));
      }
    }
  }
  return grid;
}

function buildSampleData(username) {
  const rand = seededRand(`sample-${username}`);
  const end = new Date();
  end.setUTCHours(0, 0, 0, 0);
  // Align end week to Saturday or today, spanning 53 weeks (~365-371 days).
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - 364 - start.getUTCDay());

  const weeks = [];
  let cursor = new Date(start);
  let totalContributions = 0;
  let dayIdx = 0;

  while (cursor <= end) {
    const week = [];
    for (let d = 0; d < 7 && cursor <= end; d += 1) {
      const iso = cursor.toISOString().slice(0, 10);
      let count = 0;
      // Plant a clear 21-day longest streak around mid-year and a 6-day current streak at the end.
      const daysFromEnd = Math.round((end - cursor) / 86_400_000);
      if (dayIdx >= 145 && dayIdx <= 165) {
        count = 2 + Math.floor(rand() * 8);
      } else if (daysFromEnd <= 5) {
        count = 1 + Math.floor(rand() * 6);
      } else {
        const roll = rand();
        if (roll > 0.88) count = 6 + Math.floor(rand() * 7);
        else if (roll > 0.72) count = 3 + Math.floor(rand() * 4);
        else if (roll > 0.52) count = 1 + Math.floor(rand() * 2);
      }
      totalContributions += count;
      week.push({ date: iso, count });
      cursor.setUTCDate(cursor.getUTCDate() + 1);
      dayIdx += 1;
    }
    weeks.push(week);
  }

  return {
    isSample: true,
    stats: {
      commits: 642,
      prs: 38,
      issues: 19,
      stars: 124,
      repos: 18,
      followers: 46,
    },
    languages: [
      { name: 'JavaScript', color: '#f1e05a', bytes: 420000 },
      { name: 'TypeScript', color: '#3178c6', bytes: 290000 },
      { name: 'CSS', color: '#663399', bytes: 140000 },
      { name: 'HTML', color: '#e34c26', bytes: 90000 },
      { name: 'Shell', color: '#89e051', bytes: 60000 },
    ],
    calendar: {
      totalContributions,
      weeks,
    },
  };
}

function computeStreaks(calendar) {
  const days = [];
  calendar.weeks.forEach((week, col) => {
    week.forEach((day, row) => {
      days.push({ ...day, col, row });
    });
  });

  let longestCount = 0;
  let longestStart = null;
  let longestEnd = null;
  let longestDays = [];

  let run = [];
  for (const day of days) {
    if (day.count > 0) {
      run.push(day);
      if (run.length >= longestCount) {
        longestCount = run.length;
        longestStart = run[0].date;
        longestEnd = run[run.length - 1].date;
        longestDays = [...run];
      }
    } else {
      run = [];
    }
  }

  // Current streak: start from today if non-zero, otherwise yesterday if non-zero.
  let currentCount = 0;
  let currentStart = null;
  let currentEnd = null;
  let idx = days.length - 1;
  if (idx >= 0 && days[idx].count === 0) idx -= 1;
  if (idx >= 0 && days[idx].count > 0) {
    currentEnd = days[idx].date;
    while (idx >= 0 && days[idx].count > 0) {
      currentStart = days[idx].date;
      currentCount += 1;
      idx -= 1;
    }
  }

  const firstDate = days[0]?.date ?? null;
  const lastDate = days[days.length - 1]?.date ?? null;

  return {
    days,
    totalContributions: calendar.totalContributions ?? days.reduce((s, d) => s + d.count, 0),
    dateRange: formatDateRange(firstDate, lastDate),
    current: {
      count: currentCount,
      range: currentCount > 0 ? formatDateRange(currentStart, currentEnd) : 'No active streak',
    },
    longest: {
      count: longestCount,
      range: longestCount > 0 ? formatDateRange(longestStart, longestEnd) : 'No activity yet',
      days: longestDays,
    },
  };
}

function allocateLanguageSquares(languages) {
  if (!languages?.length) {
    return [{ name: 'No code yet', pct: 0, squares: 0, exactPct: 0 }];
  }
  const sorted = [...languages].filter((l) => l.bytes > 0).sort((a, b) => b.bytes - a.bytes);
  const totalBytes = sorted.reduce((s, l) => s + l.bytes, 0);
  if (!totalBytes) {
    return [{ name: 'No code yet', pct: 0, squares: 0, exactPct: 0 }];
  }

  const top = sorted.slice(0, 5);
  const restBytes = sorted.slice(5).reduce((s, l) => s + l.bytes, 0);
  if (restBytes > 0) {
    top.push({ name: 'Other', color: '#888888', bytes: restBytes });
  }

  // Largest-remainder method so squares always sum to exact 100.
  const raw = top.map((l) => {
    const exact = (l.bytes / totalBytes) * 100;
    return {
      name: l.name,
      exactPct: exact,
      squares: Math.floor(exact),
      rem: exact - Math.floor(exact),
    };
  });

  let remaining = 100 - raw.reduce((s, item) => s + item.squares, 0);
  const byRem = [...raw].sort((a, b) => b.rem - a.rem);
  for (let i = 0; i < remaining; i += 1) {
    byRem[i % byRem.length].squares += 1;
  }

  // Guarantee non-zero languages get at least 1 square if there is room.
  for (const item of raw) {
    if (item.squares === 0 && item.exactPct > 0) {
      const donor = raw.find((x) => x.squares > 1);
      if (donor) {
        donor.squares -= 1;
        item.squares += 1;
      }
    }
  }

  return raw;
}

// ---------- Card 1: Header (1280 x 420) ----------
async function renderHeaderCard(config, portraitGrid, mode, buildFontCss) {
  const width = 1280;
  const height = 420;
  const theme = config.theme[mode];
  const shades = portraitPalette(theme, mode);
  const sq = theme.squares;

  // Left portrait: 40x40 grid of 7x7 rounded squares with 2px gap -> 358x358.
  const pX = 36;
  const pY = 31;
  const pCell = 7;
  const pStep = 9;

  const portraitRects = [];
  for (let r = 0; r < 40; r += 1) {
    for (let c = 0; c < 40; c += 1) {
      const level = portraitGrid[r][c];
      const x = pX + c * pStep;
      const y = pY + r * pStep;
      if (level === 0) {
        portraitRects.push(
          `<rect x="${x}" y="${y}" width="${pCell}" height="${pCell}" rx="1.8" fill="${shades[0]}" opacity="0.65"/>`,
        );
      } else {
        const wave = Math.floor((r + c) / 2);
        portraitRects.push(
          `<rect class="p-sq pw${wave}" x="${x}" y="${y}" width="${pCell}" height="${pCell}" rx="1.8" fill="${shades[level]}"/>`,
        );
      }
    }
  }

  // Right 5x7 pixel-font name on contribution grid.
  const rawName = (config.shortName || config.username || 'DEV').toUpperCase().slice(0, 8);
  const chars = [...rawName].map((ch) => (PIXEL_FONT_5X7[ch] ? ch : ' '));
  const compact = chars.length > 5;
  const letterGap = compact ? 1 : 2;
  const gridCols = compact ? 49 : 39;
  const gridRows = 11;
  const nCell = compact ? 13 : 16;
  const nGap = compact ? 3 : 4;
  const nStep = nCell + nGap;
  const nX = 438;
  const nY = compact ? 74 : 58;
  const gridW = gridCols * nStep - nGap;
  const gridH = gridRows * nStep - nGap;

  const nameCols = chars.length * 5 + Math.max(0, chars.length - 1) * letterGap;
  const startCol = Math.max(1, Math.floor((gridCols - nameCols) / 2));
  const startRow = 2;

  const letterSet = new Set();
  chars.forEach((ch, ci) => {
    const glyph = PIXEL_FONT_5X7[ch];
    const colBase = startCol + ci * (5 + letterGap);
    for (let r = 0; r < 7; r += 1) {
      for (let c = 0; c < 5; c += 1) {
        if (glyph[r][c] === '1') {
          const gc = colBase + c;
          const gr = startRow + r;
          if (gc >= 0 && gc < gridCols && gr >= 0 && gr < gridRows) {
            letterSet.add(`${gr},${gc}`);
          }
        }
      }
    }
  });

  const rand = seededRand(`header-grid-${rawName}`);
  const litColor = mode === 'light' ? sq[3] : sq[4];
  const baseRects = [];
  const bgRandRects = [];
  const letterRandRects = [];
  const letterLitRects = [];
  const clipRects = [];

  for (let r = 0; r < gridRows; r += 1) {
    for (let c = 0; c < gridCols; c += 1) {
      const x = nX + c * nStep;
      const y = nY + r * nStep;
      const rx = compact ? 2.6 : 3.2;
      baseRects.push(
        `<rect x="${x}" y="${y}" width="${nCell}" height="${nCell}" rx="${rx}" fill="${sq[0]}"/>`,
      );

      const roll = rand();
      let randLvl = 0;
      if (roll > 0.87) randLvl = 3;
      else if (roll > 0.69) randLvl = 2;
      else if (roll > 0.45) randLvl = 1;

      const isLetter = letterSet.has(`${r},${c}`);
      if (isLetter) {
        if (randLvl > 0) {
          letterRandRects.push(
            `<rect class="n-bg" x="${x}" y="${y}" width="${nCell}" height="${nCell}" rx="${rx}" fill="${sq[randLvl]}"/>`,
          );
        }
        const colIdx = clamp(c - startCol, 0, 48);
        letterLitRects.push(
          `<rect class="n-lit nc${colIdx}" x="${x}" y="${y}" width="${nCell}" height="${nCell}" rx="${rx}" fill="${litColor}"/>`,
        );
        clipRects.push(`<rect x="${x}" y="${y}" width="${nCell}" height="${nCell}" rx="${rx}"/>`);
      } else if (randLvl > 0) {
        bgRandRects.push(
          `<rect class="n-bg" x="${x}" y="${y}" width="${nCell}" height="${nCell}" rx="${rx}" fill="${sq[randLvl]}"/>`,
        );
      }
    }
  }

  // Portrait wave delay classes (0..39) + name column delay classes (0..48).
  const waveRules = [];
  for (let w = 0; w <= 39; w += 1) {
    waveRules.push(`.pw${w}{animation-delay:${(w * 0.032).toFixed(3)}s;}`);
  }
  const colRules = [];
  for (let c = 0; c <= 48; c += 1) {
    colRules.push(`.nc${c}{animation-delay:${(0.9 + c * 0.036).toFixed(3)}s;}`);
  }

  const roleLines = wrapText(config.role || '', 58, 2);
  const roleStartY = compact ? 296 : 316;
  const roleMarkup = roleLines
    .map(
      (line, i) =>
        `<text class="bold meta-in" x="${nX}" y="${roleStartY + i * 28}" font-size="20" fill="${theme.text}">${esc(line)}</text>`,
    )
    .join('\n');

  const locY = roleStartY + roleLines.length * 28 + 16;
  const handleLabel = `@${config.username}`;
  const handleW = Math.round(handleLabel.length * 13 * 0.6 + 22);
  const sweepId = `sweep-${mode}`;
  const clipId = `name-clip-${mode}`;
  const sweepStop = mode === 'light' ? '#FFFFFF' : '#FFF4F2';

  const css = `
    .p-sq, .n-lit, .meta-in { opacity: 1; transform: none; transform-box: fill-box; transform-origin: center; }
    .n-bg { opacity: 0.22; }
    .sweep-bar { opacity: 0; }

    @media (prefers-reduced-motion: no-preference) {
      .p-sq {
        animation: portraitPop 13s cubic-bezier(0.22, 1, 0.36, 1) infinite both;
      }
      ${waveRules.join('\n      ')}

      .n-bg {
        animation: bgGraphCycle 13s ease-in-out infinite both;
      }

      .n-lit {
        animation: nameLightUp 13s cubic-bezier(0.22, 1, 0.36, 1) infinite both;
      }
      ${colRules.join('\n      ')}

      .sweep-bar {
        animation: lightSweep 13s ease-in-out infinite both;
      }

      .meta-in {
        animation: metaReveal 13s ease-out infinite both;
      }
    }

    @keyframes portraitPop {
      0% { opacity: 0; transform: scale(0.25); }
      4% { opacity: 1; transform: scale(1.08); }
      7%, 82% { opacity: 1; transform: scale(1); }
      87% { opacity: 0; transform: scale(0.3); }
      100% { opacity: 0; transform: scale(0.3); }
    }

    @keyframes bgGraphCycle {
      0% { opacity: 0.15; }
      4%, 11% { opacity: 0.92; }
      21%, 82% { opacity: 0.2; }
      87%, 93% { opacity: 0.65; }
      100% { opacity: 0.15; }
    }

    @keyframes nameLightUp {
      0% { opacity: 0; transform: scale(0.55); }
      3.5% { opacity: 1; transform: scale(1.16); }
      6.5%, 78% { opacity: 1; transform: scale(1); }
      83%, 100% { opacity: 0; transform: scale(0.6); }
    }

    @keyframes lightSweep {
      0%, 24% { opacity: 0; transform: translateX(${-gridW - 220}px) skewX(-18deg); }
      26% { opacity: 0.85; }
      39% { opacity: 0.85; transform: translateX(${gridW + 220}px) skewX(-18deg); }
      42%, 100% { opacity: 0; transform: translateX(${gridW + 220}px) skewX(-18deg); }
    }

    @keyframes metaReveal {
      0%, 10% { opacity: 0; transform: translateY(6px); }
      18%, 83% { opacity: 1; transform: translateY(0); }
      89%, 100% { opacity: 0; transform: translateY(4px); }
    }
  `;

  const body = `
    <defs>
      <clipPath id="${clipId}">
        ${clipRects.join('\n        ')}
      </clipPath>
      <linearGradient id="${sweepId}" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="${sweepStop}" stop-opacity="0"/>
        <stop offset="45%" stop-color="${sweepStop}" stop-opacity="0.62"/>
        <stop offset="55%" stop-color="${sweepStop}" stop-opacity="0.72"/>
        <stop offset="100%" stop-color="${sweepStop}" stop-opacity="0"/>
      </linearGradient>
    </defs>

    <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="16" fill="${theme.card}" stroke="${theme.border}" stroke-width="1.5"/>

    <!-- 40x40 Portrait Grid -->
    <g>
      ${portraitRects.join('\n      ')}
    </g>

    <!-- 5x7 Pixel Name on Contribution Grid -->
    <g>
      ${baseRects.join('\n      ')}
      ${bgRandRects.join('\n      ')}
      ${letterRandRects.join('\n      ')}
      ${letterLitRects.join('\n      ')}
      <g clip-path="url(#${clipId})">
        <rect class="sweep-bar" x="${nX}" y="${nY - 12}" width="180" height="${gridH + 24}" fill="url(#${sweepId})"/>
      </g>
    </g>

    <!-- Role & Location -->
    ${roleMarkup}
    <g class="meta-in">
      ${renderIconMarkup('pin', nX, locY - 14, 16, theme.secondaryText)}
      <text x="${nX + 24}" y="${locY}" font-size="14" fill="${theme.secondaryText}">${esc(config.location || '')}</text>
      <rect x="${nX + gridW - handleW}" y="${locY - 17}" width="${handleW}" height="24" rx="6" fill="${sq[0]}" stroke="${theme.border}" stroke-width="1"/>
      <text x="${nX + gridW - handleW / 2}" y="${locY - 1}" text-anchor="middle" font-size="13" fill="${theme.secondaryText}">${esc(handleLabel)}</text>
    </g>
  `;

  return wrapSvg({
    width,
    height,
    title: `${config.shortName} (${config.username}) — ${config.role}`,
    css,
    body,
    buildFontCss,
  });
}

// ---------- Card 2: About (git log --graph) ----------
async function renderAboutCard(config, mode, buildFontCss) {
  const width = 1280;
  const commits = (config.about ?? []).slice(0, 6);
  const rowH = 52;
  const topY = 92;
  const height = Math.max(250, topY + commits.length * rowH + 22);
  const theme = config.theme[mode];
  const sq = theme.squares;
  const branchX = 56;
  const lineStartY = topY;
  const lineEndY = topY + Math.max(0, commits.length - 1) * rowH;
  const lineLen = Math.max(1, lineEndY - lineStartY);

  const headText = '(HEAD -> main)';
  const headPillW = Math.round(headText.length * 12 * 0.6 + 20);

  const rowsMarkup = commits
    .map((item, i) => {
      const y = topY + i * rowH;
      const hash = shortHash(`${item.message}|${item.date}`);
      const isHead = i === 0;
      const nodeFill = isHead ? (mode === 'light' ? sq[3] : sq[4]) : sq[Math.max(1, 3 - Math.min(i, 2))];
      const hashX = 86;
      const msgX = isHead ? hashX + 78 + headPillW + 14 : hashX + 78;
      const maxMsgChars = Math.floor((1130 - msgX) / (15 * 0.6));
      const msg = truncate(item.message || '', maxMsgChars);

      const headMarkup = isHead
        ? `
          <rect x="${hashX + 74}" y="${y - 14}" width="${headPillW}" height="22" rx="5" fill="${sq[0]}" stroke="${mode === 'light' ? sq[3] : sq[4]}" stroke-width="1.2"/>
          <text class="bold" x="${hashX + 74 + headPillW / 2}" y="${y + 1}" text-anchor="middle" font-size="12" fill="${mode === 'light' ? sq[4] : sq[4]}">${esc(headText)}</text>
        `
        : '';

      return `
        <g class="commit-row cr${i}">
          <rect x="${branchX - 6}" y="${y - 6}" width="12" height="12" rx="3" fill="${nodeFill}" stroke="${theme.card}" stroke-width="2"/>
          <text class="bold" x="${hashX}" y="${y + 5}" font-size="15" fill="${mode === 'light' ? sq[3] : sq[4]}">${hash}</text>
          ${headMarkup}
          <text x="${msgX}" y="${y + 5}" font-size="15" fill="${theme.text}">${esc(msg)}</text>
          <text x="1244" y="${y + 5}" text-anchor="end" font-size="13" fill="${theme.secondaryText}">${esc(item.date || '')}</text>
        </g>
      `;
    })
    .join('\n');

  const rowDelayCss = commits
    .map((_, i) => `.cr${i}{animation-delay:${(0.25 + i * 0.36).toFixed(2)}s;}`)
    .join('\n      ');

  const css = `
    .branch-line { stroke-dasharray: ${lineLen}; stroke-dashoffset: 0; }
    .commit-row { opacity: 1; transform: none; }

    @media (prefers-reduced-motion: no-preference) {
      .branch-line {
        animation: drawBranch 12s ease-out infinite both;
      }
      .commit-row {
        animation: commitPop 12s cubic-bezier(0.22, 1, 0.36, 1) infinite both;
      }
      ${rowDelayCss}
    }

    @keyframes drawBranch {
      0%, 2% { stroke-dashoffset: ${lineLen}; }
      18%, 83% { stroke-dashoffset: 0; }
      90%, 100% { stroke-dashoffset: ${lineLen}; }
    }

    @keyframes commitPop {
      0% { opacity: 0; transform: translateX(-10px); }
      5% { opacity: 1; transform: translateX(0); }
      81% { opacity: 1; transform: translateX(0); }
      87%, 100% { opacity: 0; transform: translateX(6px); }
    }
  `;

  const body = `
    <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="16" fill="${theme.card}" stroke="${theme.border}" stroke-width="1.5"/>

    <!-- Terminal Title Bar -->
    <text class="bold" x="36" y="42" font-size="14" fill="${mode === 'light' ? sq[3] : sq[4]}">$</text>
    <text class="bold" x="54" y="42" font-size="14" fill="${theme.text}">git log --graph --oneline</text>
    <g>
      <rect x="1202" y="31" width="10" height="10" rx="2.5" fill="${sq[1]}"/>
      <rect x="1218" y="31" width="10" height="10" rx="2.5" fill="${sq[2]}"/>
      <rect x="1234" y="31" width="10" height="10" rx="2.5" fill="${sq[3]}"/>
    </g>
    <line x1="36" y1="58" x2="1244" y2="58" stroke="${theme.border}" stroke-width="1"/>

    <!-- Branch Graph Line -->
    <line class="branch-line" x1="${branchX}" y1="${lineStartY}" x2="${branchX}" y2="${lineEndY}" stroke="${sq[2]}" stroke-width="2.5" stroke-linecap="round"/>

    <!-- Commits -->
    ${rowsMarkup}
  `;

  return wrapSvg({
    width,
    height,
    title: `About ${config.username} — git log`,
    css,
    body,
    buildFontCss,
  });
}

// ---------- Card 3: Stack (8 square tiles per row) ----------
async function renderStackCard(config, mode, buildFontCss) {
  const width = 1280;
  const tools = (config.stack ?? []).slice(0, 16);
  const cols = 8;
  const rows = Math.max(1, Math.ceil(tools.length / cols));
  const tile = 134;
  const gap = 16;
  const startX = 48;
  const startY = 66;
  const height = startY + rows * tile + Math.max(0, rows - 1) * gap + 32;
  const theme = config.theme[mode];
  const sq = theme.squares;
  const iconColor = mode === 'light' ? sq[4] : sq[4];

  const tilesMarkup = tools
    .map((tool, i) => {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const x = startX + c * (tile + gap);
      const y = startY + r * (tile + gap);
      const label = truncate(tool.name || '', 14);
      const cornerAccent = sq[(i % 3) + 2];

      return `
        <g class="tile t${i}">
          <rect x="${x}" y="${y}" width="${tile}" height="${tile}" rx="12" fill="${sq[0]}" stroke="${theme.border}" stroke-width="1.2"/>
          <rect x="${x + tile - 16}" y="${y + 10}" width="6" height="6" rx="1.5" fill="${cornerAccent}"/>
          ${renderIconMarkup(tool.icon || tool.name, x + 47, y + 29, 40, iconColor)}
          <text class="bold" x="${x + tile / 2}" y="${y + 105}" text-anchor="middle" font-size="13" fill="${theme.text}">${esc(label)}</text>
        </g>
      `;
    })
    .join('\n');

  const delayCss = tools
    .map((_, i) => `.t${i}{animation-delay:${(i * 0.09).toFixed(2)}s;}`)
    .join('\n      ');

  const css = `
    .tile { opacity: 1; transform: none; transform-box: fill-box; transform-origin: center; }

    @media (prefers-reduced-motion: no-preference) {
      .tile {
        animation: tileFlip 12s cubic-bezier(0.22, 1, 0.36, 1) infinite both;
      }
      ${delayCss}
    }

    @keyframes tileFlip {
      0% { opacity: 0; transform: scaleX(0.05) scaleY(0.94); }
      5% { opacity: 1; transform: scaleX(1.04) scaleY(1); }
      7.5%, 80% { opacity: 1; transform: scaleX(1) scaleY(1); }
      85%, 100% { opacity: 0; transform: scaleX(0.05) scaleY(0.94); }
    }
  `;

  const body = `
    <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="16" fill="${theme.card}" stroke="${theme.border}" stroke-width="1.5"/>
    <text class="bold" x="48" y="42" font-size="14" letter-spacing="1.5" fill="${theme.text}">STACK</text>
    <text x="1232" y="42" text-anchor="end" font-size="13" fill="${theme.secondaryText}">${tools.length} tools</text>
    ${tilesMarkup}
  `;

  return wrapSvg({
    width,
    height,
    title: `Tech stack — ${tools.map((t) => t.name).join(', ')}`,
    css,
    body,
    buildFontCss,
  });
}

// ---------- Card 4: Stats (630 x 340, half width) ----------
async function renderStatsCard(config, data, mode, buildFontCss) {
  const width = 630;
  const height = 340;
  const theme = config.theme[mode];
  const sq = theme.squares;
  const stats = data.stats;

  const items = [
    { label: 'Commits', value: stats.commits ?? 0 },
    { label: 'PRs', value: stats.prs ?? 0 },
    { label: 'Issues', value: stats.issues ?? 0 },
    { label: 'Stars', value: stats.stars ?? 0 },
    { label: 'Repos', value: stats.repos ?? 0 },
  ];

  const maxVal = Math.max(1, ...items.map((x) => x.value));
  const maxLevels = 10;
  const cell = 15;
  const gap = 3;
  const step = cell + gap;
  const towerW = cell * 2 + gap; // 33px wide (2 squares per level)
  const baseBottomY = 282;
  const centers = [92, 204, 315, 426, 538];

  const blocksMarkup = [];
  const delayRules = [];
  let delayId = 0;

  items.forEach((item, colIdx) => {
    const cx = centers[colIdx];
    const leftX = Math.round(cx - towerW / 2);
    const filledLevels =
      item.value <= 0
        ? 0
        : clamp(
            Math.max(1, Math.round((Math.log10(item.value + 1) / Math.log10(maxVal + 1)) * maxLevels)),
            1,
            maxLevels,
          );

    // Draw empty background slots for full 10-level square matrix.
    for (let lvl = 0; lvl < maxLevels; lvl += 1) {
      const y = baseBottomY - (lvl + 1) * step + gap;
      blocksMarkup.push(
        `<rect x="${leftX}" y="${y}" width="${cell}" height="${cell}" rx="3" fill="${sq[0]}" opacity="0.55"/>`,
        `<rect x="${leftX + cell + gap}" y="${y}" width="${cell}" height="${cell}" rx="3" fill="${sq[0]}" opacity="0.55"/>`,
      );
    }

    // Draw filled stacked blocks dropping in bottom-to-top.
    for (let lvl = 0; lvl < filledLevels; lvl += 1) {
      const y = baseBottomY - (lvl + 1) * step + gap;
      const ratio = filledLevels === 1 ? 1 : lvl / (filledLevels - 1);
      const shadeIdx = 1 + Math.min(3, Math.floor(ratio * 4));
      const d = (colIdx * 0.14 + lvl * 0.085).toFixed(3);
      const cls = `sb${delayId}`;
      delayRules.push(`.${cls}{animation-delay:${d}s;}`);
      delayId += 1;

      blocksMarkup.push(
        `<g class="s-blk ${cls}">`,
        `  <rect x="${leftX}" y="${y}" width="${cell}" height="${cell}" rx="3" fill="${sq[shadeIdx]}"/>`,
        `  <rect x="${leftX + cell + gap}" y="${y}" width="${cell}" height="${cell}" rx="3" fill="${sq[shadeIdx]}"/>`,
        `</g>`,
      );
    }

    const numY = filledLevels > 0 ? baseBottomY - filledLevels * step - 10 : baseBottomY - 12;
    const numDelay = (colIdx * 0.14 + filledLevels * 0.085 + 0.12).toFixed(3);
    const nCls = `sn${colIdx}`;
    delayRules.push(`.${nCls}{animation-delay:${numDelay}s;}`);

    blocksMarkup.push(
      `<text class="bold s-num ${nCls}" x="${cx}" y="${numY}" text-anchor="middle" font-size="16" fill="${theme.text}">${esc(formatNumber(item.value))}</text>`,
      `<text x="${cx}" y="310" text-anchor="middle" font-size="12.5" fill="${theme.secondaryText}">${esc(item.label)}</text>`,
    );
  });

  const rightHeader = data.isSample
    ? sampleBadge(width - 32, 40, theme)
    : `<text x="${width - 32}" y="42" text-anchor="end" font-size="12" fill="${theme.secondaryText}">${formatNumber(stats.followers ?? 0)} followers · log scale</text>`;

  const css = `
    .s-blk, .s-num { opacity: 1; transform: none; }

    @media (prefers-reduced-motion: no-preference) {
      .s-blk {
        animation: blockDrop 11s cubic-bezier(0.22, 1, 0.36, 1) infinite both;
      }
      .s-num {
        animation: numPop 11s ease-out infinite both;
      }
      ${delayRules.join('\n      ')}
    }

    @keyframes blockDrop {
      0% { opacity: 0; transform: translateY(-24px); }
      4.5% { opacity: 1; transform: translateY(2px); }
      6.5%, 81% { opacity: 1; transform: translateY(0); }
      87%, 100% { opacity: 0; transform: translateY(10px); }
    }

    @keyframes numPop {
      0% { opacity: 0; transform: translateY(-8px); }
      5%, 80% { opacity: 1; transform: translateY(0); }
      86%, 100% { opacity: 0; transform: translateY(-4px); }
    }
  `;

  const body = `
    <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="16" fill="${theme.card}" stroke="${theme.border}" stroke-width="1.5"/>
    <text class="bold" x="32" y="42" font-size="14" letter-spacing="1.5" fill="${theme.text}">STATS</text>
    ${rightHeader}
    <line x1="32" y1="58" x2="${width - 32}" y2="58" stroke="${theme.border}" stroke-width="1"/>
    ${blocksMarkup.join('\n    ')}
  `;

  return wrapSvg({
    width,
    height,
    title: `GitHub Stats — ${items.map((i) => `${i.label}: ${i.value}`).join(', ')}`,
    css,
    body,
    buildFontCss,
  });
}

// ---------- Card 5: Languages (630 x 340, half width, 10x10 grid) ----------
async function renderLanguagesCard(config, data, mode, buildFontCss) {
  const width = 630;
  const height = 340;
  const theme = config.theme[mode];
  const sq = theme.squares;
  const langs = allocateLanguageSquares(data.languages);

  const langPalette =
    mode === 'light'
      ? [sq[3], sq[2], sq[4], sq[1], theme.secondaryText, mixHex(sq[0], theme.secondaryText, 0.45)]
      : [sq[4], sq[2], sq[3], sq[1], theme.secondaryText, mixHex(sq[0], theme.secondaryText, 0.45)];

  // Flatten 100 squares in row-major order.
  const cellColors = [];
  langs.forEach((lang, idx) => {
    const color = langPalette[idx % langPalette.length];
    for (let k = 0; k < lang.squares; k += 1) cellColors.push(color);
  });
  while (cellColors.length < 100) cellColors.push(sq[0]);

  const gX = 36;
  const gY = 76;
  const cell = 19;
  const gap = 4;
  const step = cell + gap;

  const gridBase = [];
  const gridFilled = [];
  const delayCss = [];

  for (let i = 0; i < 100; i += 1) {
    const r = Math.floor(i / 10);
    const c = i % 10;
    const x = gX + c * step;
    const y = gY + r * step;
    gridBase.push(`<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="4" fill="${sq[0]}"/>`);
    if (cellColors[i] !== sq[0]) {
      gridFilled.push(
        `<rect class="l-sq lq${i}" x="${x}" y="${y}" width="${cell}" height="${cell}" rx="4" fill="${cellColors[i]}"/>`,
      );
      delayCss.push(`.lq${i}{animation-delay:${(i * 0.017).toFixed(3)}s;}`);
    }
  }

  const legendX = 296;
  const legendY = 98;
  const legendMarkup = langs
    .map((lang, idx) => {
      const y = legendY + idx * 38;
      const color = langPalette[idx % langPalette.length];
      const name = truncate(lang.name, 14);
      const pctText = lang.exactPct > 0 ? `${lang.exactPct.toFixed(1)}%` : '0%';
      return `
        <g class="leg-row lr${idx}">
          <rect x="${legendX}" y="${y - 12}" width="14" height="14" rx="3.5" fill="${color}"/>
          <text class="bold" x="${legendX + 24}" y="${y}" font-size="14" fill="${theme.text}">${esc(name)}</text>
          <text x="${width - 36}" y="${y}" text-anchor="end" font-size="14" fill="${theme.secondaryText}">${pctText}</text>
        </g>
      `;
    })
    .join('\n');

  const legDelayCss = langs
    .map((_, idx) => `.lr${idx}{animation-delay:${(0.25 + idx * 0.16).toFixed(2)}s;}`)
    .join('\n      ');

  const rightHeader = data.isSample
    ? sampleBadge(width - 32, 40, theme)
    : `<text x="${width - 32}" y="42" text-anchor="end" font-size="12" fill="${theme.secondaryText}">1 square = 1%</text>`;

  const css = `
    .l-sq, .leg-row { opacity: 1; transform: none; transform-box: fill-box; transform-origin: center; }

    @media (prefers-reduced-motion: no-preference) {
      .l-sq {
        animation: sqFill 11s cubic-bezier(0.22, 1, 0.36, 1) infinite both;
      }
      .leg-row {
        animation: legIn 11s ease-out infinite both;
      }
      ${delayCss.join('\n      ')}
      ${legDelayCss}
    }

    @keyframes sqFill {
      0% { opacity: 0; transform: scale(0.25); }
      3.5% { opacity: 1; transform: scale(1.1); }
      6%, 80% { opacity: 1; transform: scale(1); }
      85%, 100% { opacity: 0; transform: scale(0.3); }
    }

    @keyframes legIn {
      0% { opacity: 0; transform: translateX(8px); }
      6%, 81% { opacity: 1; transform: translateX(0); }
      87%, 100% { opacity: 0; transform: translateX(6px); }
    }
  `;

  const body = `
    <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="16" fill="${theme.card}" stroke="${theme.border}" stroke-width="1.5"/>
    <text class="bold" x="32" y="42" font-size="14" letter-spacing="1.5" fill="${theme.text}">LANGUAGES</text>
    ${rightHeader}
    <line x1="32" y1="58" x2="${width - 32}" y2="58" stroke="${theme.border}" stroke-width="1"/>

    <g>
      ${gridBase.join('\n      ')}
      ${gridFilled.join('\n      ')}
    </g>

    ${legendMarkup}
    <text x="${gX}" y="320" font-size="11" fill="${theme.secondaryText}">10×10 grid · public repos</text>
  `;

  return wrapSvg({
    width,
    height,
    title: `Top Languages — ${langs.map((l) => `${l.name} ${l.exactPct.toFixed(1)}%`).join(', ')}`,
    css,
    body,
    buildFontCss,
  });
}

// ---------- Card 6: Streak (1280 x 264) ----------
async function renderStreakCard(config, data, mode, buildFontCss) {
  const width = 1280;
  const height = 264;
  const theme = config.theme[mode];
  const sq = theme.squares;
  const streak = computeStreaks(data.calendar);
  const weeks = data.calendar.weeks ?? [];

  const maxCount = Math.max(1, ...streak.days.map((d) => d.count));
  const levelFor = (count) => {
    if (count <= 0) return 0;
    const ratio = count / maxCount;
    if (ratio >= 0.75) return 4;
    if (ratio >= 0.45) return 3;
    if (ratio >= 0.2) return 2;
    return 1;
  };

  const gX = 36;
  const gY = 86;
  const cell = 13;
  const gap = 3;
  const step = cell + gap;

  // Month labels above the first column where a new month begins.
  const monthLabels = [];
  let prevMonth = -1;
  let lastLabelCol = -3;
  weeks.forEach((week, col) => {
    if (!week.length) return;
    const sampleDay = week[Math.min(3, week.length - 1)];
    const m = Number(sampleDay.date.slice(5, 7)) - 1;
    if (m !== prevMonth && col - lastLabelCol >= 2) {
      monthLabels.push(
        `<text x="${gX + col * step}" y="${gY - 12}" font-size="11" fill="${theme.secondaryText}">${MONTHS[m]}</text>`,
      );
      lastLabelCol = col;
    }
    prevMonth = m;
  });

  const longestMap = new Map();
  streak.longest.days.forEach((d, idx) => {
    longestMap.set(d.date, idx);
  });

  const calRects = [];
  const streakOverlays = [];
  const colDelayCss = [];
  const streakDelayCss = [];
  const highlightFill = mode === 'light' ? sq[3] : sq[4];
  const highlightRing = mode === 'light' ? sq[4] : '#FFF1EE';

  weeks.forEach((week, col) => {
    colDelayCss.push(`.wc${col}{animation-delay:${(col * 0.024).toFixed(3)}s;}`);
    week.forEach((day, row) => {
      const x = gX + col * step;
      const y = gY + row * step;
      const lvl = levelFor(day.count);
      calRects.push(
        `<rect class="cal-sq wc${col}" x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2.8" fill="${sq[lvl]}"/>`,
      );

      if (longestMap.has(day.date)) {
        const sIdx = longestMap.get(day.date);
        const sSpan = Math.min(1.8, Math.max(0.4, streak.longest.days.length * 0.085));
        const sStep = streak.longest.days.length > 1 ? sSpan / (streak.longest.days.length - 1) : 0;
        const delay = (1.7 + sIdx * sStep).toFixed(3);
        streakDelayCss.push(`.st${sIdx}{animation-delay:${delay}s;}`);
        streakOverlays.push(
          `<rect class="st-sq st${sIdx}" x="${x - 0.5}" y="${y - 0.5}" width="${cell + 1}" height="${cell + 1}" rx="3" fill="${highlightFill}" stroke="${highlightRing}" stroke-width="1.4"/>`,
        );
      }
    });
  });

  // Legend row underneath calendar.
  const legY = 224;
  const legendSquares = sq
    .map((c, i) => `<rect x="${74 + i * 16}" y="${legY - 10}" width="12" height="12" rx="2.5" fill="${c}"/>`)
    .join('');

  const rightHeader = data.isSample ? sampleBadge(width - 36, 38, theme) : '';
  const unit = (n) => (n === 1 ? 'day' : 'days');

  const css = `
    .cal-sq, .st-sq, .stat-blk { opacity: 1; transform: none; transform-box: fill-box; transform-origin: center; }

    @media (prefers-reduced-motion: no-preference) {
      .cal-sq {
        animation: calWave 14s cubic-bezier(0.22, 1, 0.36, 1) infinite both;
      }
      .st-sq {
        animation: streakLight 14s cubic-bezier(0.22, 1, 0.36, 1) infinite both;
      }
      .stat-blk {
        animation: statFade 14s ease-out infinite both;
      }
      ${colDelayCss.join('\n      ')}
      ${streakDelayCss.join('\n      ')}
    }

    @keyframes calWave {
      0% { opacity: 0; transform: scale(0.35); }
      3.5% { opacity: 1; transform: scale(1.06); }
      6%, 82% { opacity: 1; transform: scale(1); }
      87%, 100% { opacity: 0; transform: scale(0.35); }
    }

    @keyframes streakLight {
      0% { opacity: 0; transform: scale(0.4); }
      3% { opacity: 1; transform: scale(1.32); }
      6%, 72% { opacity: 1; transform: scale(1.04); }
      78%, 100% { opacity: 0; transform: scale(0.4); }
    }

    @keyframes statFade {
      0%, 8% { opacity: 0; transform: translateY(6px); }
      16%, 82% { opacity: 1; transform: translateY(0); }
      88%, 100% { opacity: 0; transform: translateY(4px); }
    }
  `;

  const body = `
    <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="16" fill="${theme.card}" stroke="${theme.border}" stroke-width="1.5"/>
    <text class="bold" x="36" y="40" font-size="14" letter-spacing="1.5" fill="${theme.text}">CONTRIBUTIONS &amp; STREAK</text>
    ${rightHeader}
    <line x1="36" y1="54" x2="1244" y2="54" stroke="${theme.border}" stroke-width="1"/>

    <!-- Full-Year Contribution Graph -->
    <g>
      ${monthLabels.join('\n      ')}
      ${calRects.join('\n      ')}
      ${streakOverlays.join('\n      ')}
    </g>

    <!-- Legend -->
    <text x="36" y="${legY}" font-size="11" fill="${theme.secondaryText}">Less</text>
    ${legendSquares}
    <text x="160" y="${legY}" font-size="11" fill="${theme.secondaryText}">More</text>
    <rect x="218" y="${legY - 10}" width="12" height="12" rx="2.5" fill="${highlightFill}" stroke="${highlightRing}" stroke-width="1.4"/>
    <text x="238" y="${legY}" font-size="11" fill="${theme.secondaryText}">Longest streak</text>

    <!-- Divider -->
    <line x1="908" y1="68" x2="908" y2="236" stroke="${theme.border}" stroke-width="1"/>

    <!-- Streak Summary -->
    <g class="stat-blk">
      <text x="936" y="88" font-size="11" letter-spacing="1" fill="${theme.secondaryText}">TOTAL CONTRIBUTIONS</text>
      <text class="bold" x="936" y="114" font-size="22" fill="${theme.text}">${esc(formatNumber(streak.totalContributions))}</text>
      <text x="1244" y="112" text-anchor="end" font-size="11.5" fill="${theme.secondaryText}">${esc(streak.dateRange)}</text>

      <line x1="936" y1="128" x2="1244" y2="128" stroke="${theme.border}" stroke-width="1"/>

      <text x="936" y="150" font-size="11" letter-spacing="1" fill="${theme.secondaryText}">CURRENT STREAK</text>
      <text class="bold" x="936" y="176" font-size="22" fill="${theme.text}">${streak.current.count} ${unit(streak.current.count)}</text>
      <text x="1244" y="174" text-anchor="end" font-size="11.5" fill="${theme.secondaryText}">${esc(streak.current.range)}</text>

      <line x1="936" y1="190" x2="1244" y2="190" stroke="${theme.border}" stroke-width="1"/>

      <text class="bold" x="936" y="212" font-size="11" letter-spacing="1" fill="${highlightFill}">LONGEST STREAK</text>
      <text class="bold" x="936" y="238" font-size="22" fill="${highlightFill}">${streak.longest.count} ${unit(streak.longest.count)}</text>
      <text x="1244" y="236" text-anchor="end" font-size="11.5" fill="${theme.secondaryText}">${esc(streak.longest.range)}</text>
    </g>
  `;

  return wrapSvg({
    width,
    height,
    title: `Contribution Streak — ${streak.totalContributions} total, ${streak.current.count} day current, ${streak.longest.count} day longest`,
    css,
    body,
    buildFontCss,
  });
}

// ---------- Card 7a: Projects Heading (1280 x 76) ----------
async function renderProjectsHeadingCard(config, mode, buildFontCss) {
  const width = 1280;
  const height = 76;
  const theme = config.theme[mode];
  const sq = theme.squares;

  const count = 18;
  const squares = [];
  const delays = [];
  for (let i = 0; i < count; i += 1) {
    const x = 1244 - (count - i) * 18;
    const shade = sq[(i % 4) + 1];
    squares.push(
      `<rect class="ph-sq ph${i}" x="${x}" y="31" width="14" height="14" rx="3" fill="${shade}"/>`,
    );
    delays.push(`.ph${i}{animation-delay:${(i * 0.055).toFixed(3)}s;}`);
  }

  const css = `
    .ph-sq { opacity: 1; transform: none; transform-box: fill-box; transform-origin: center; }

    @media (prefers-reduced-motion: no-preference) {
      .ph-sq {
        animation: headingRipple 10s cubic-bezier(0.22, 1, 0.36, 1) infinite both;
      }
      ${delays.join('\n      ')}
    }

    @keyframes headingRipple {
      0% { opacity: 0; transform: scale(0.25); }
      5% { opacity: 1; transform: scale(1.15); }
      8%, 82% { opacity: 1; transform: scale(1); }
      88%, 100% { opacity: 0; transform: scale(0.25); }
    }
  `;

  const body = `
    <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="16" fill="${theme.card}" stroke="${theme.border}" stroke-width="1.5"/>
    <rect x="36" y="30" width="16" height="16" rx="4" fill="${mode === 'light' ? sq[3] : sq[4]}"/>
    <text class="bold" x="64" y="43" font-size="15" letter-spacing="1.6" fill="${theme.text}">PROJECTS</text>
    <text x="168" y="43" font-size="13" fill="${theme.secondaryText}">// selected repositories</text>
    ${squares.join('\n    ')}
  `;

  return wrapSvg({
    width,
    height,
    title: 'Selected Projects',
    css,
    body,
    buildFontCss,
  });
}

// ---------- Card 7b: Single Project Card (630 x 212) ----------
async function renderProjectCard(config, project, index, mode, buildFontCss) {
  const width = 630;
  const height = 212;
  const theme = config.theme[mode];
  const sq = theme.squares;
  const accent = mode === 'light' ? sq[3] : sq[4];
  const titleText = truncate(project.name || `project-${index + 1}`, 34);
  const descLines = wrapText(project.description || '', 58, 2);
  const tags = (project.tags ?? []).slice(0, 3);

  // Lay out tags from right to left so they stay neatly aligned and never collide with language.
  let rightCursor = width - 32;
  const tagMarkup = [...tags]
    .reverse()
    .map((tag, ti) => {
      const text = truncate(String(tag), 14);
      const pillW = Math.round(text.length * 11.5 * 0.6 + 18);
      rightCursor -= pillW;
      const x = rightCursor;
      rightCursor -= 8;
      return `
        <g class="p-tag pt${tags.length - 1 - ti}">
          <rect x="${x}" y="154" width="${pillW}" height="24" rx="6" fill="${sq[0]}" stroke="${theme.border}" stroke-width="1"/>
          <text x="${x + pillW / 2}" y="170" text-anchor="middle" font-size="11.5" fill="${theme.secondaryText}">${esc(text)}</text>
        </g>
      `;
    })
    .reverse()
    .join('\n');

  const cornerSquares = [0, 1, 2, 3]
    .map(
      (i) =>
        `<rect class="p-sq ps${i}" x="${width - 32 - (4 - i) * 14}" y="30" width="10" height="10" rx="2.5" fill="${sq[i + 1]}"/>`,
    )
    .join('\n    ');

  const css = `
    .p-sq, .p-body, .p-tag { opacity: 1; transform: none; transform-box: fill-box; transform-origin: center; }

    @media (prefers-reduced-motion: no-preference) {
      .p-sq { animation: projSq 12s cubic-bezier(0.22, 1, 0.36, 1) infinite both; }
      .ps0 { animation-delay: ${(index * 0.15 + 0.05).toFixed(2)}s; }
      .ps1 { animation-delay: ${(index * 0.15 + 0.13).toFixed(2)}s; }
      .ps2 { animation-delay: ${(index * 0.15 + 0.21).toFixed(2)}s; }
      .ps3 { animation-delay: ${(index * 0.15 + 0.29).toFixed(2)}s; }

      .p-body { animation: projReveal 12s ease-out infinite both; animation-delay: ${(index * 0.15 + 0.12).toFixed(2)}s; }

      .p-tag { animation: projSq 12s cubic-bezier(0.22, 1, 0.36, 1) infinite both; }
      .pt0 { animation-delay: ${(index * 0.15 + 0.36).toFixed(2)}s; }
      .pt1 { animation-delay: ${(index * 0.15 + 0.46).toFixed(2)}s; }
      .pt2 { animation-delay: ${(index * 0.15 + 0.56).toFixed(2)}s; }
    }

    @keyframes projSq {
      0% { opacity: 0; transform: scale(0.35); }
      5% { opacity: 1; transform: scale(1.08); }
      8%, 81% { opacity: 1; transform: scale(1); }
      87%, 100% { opacity: 0; transform: scale(0.35); }
    }

    @keyframes projReveal {
      0% { opacity: 0; transform: translateY(6px); }
      7%, 81% { opacity: 1; transform: translateY(0); }
      87%, 100% { opacity: 0; transform: translateY(4px); }
    }
  `;

  const body = `
    <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="16" fill="${theme.card}" stroke="${theme.border}" stroke-width="1.5"/>

    <!-- Corner Square Motif -->
    ${cornerSquares}

    <g class="p-body">
      ${renderIconMarkup('repo', 32, 26, 20, accent)}
      <text class="bold" x="62" y="42" font-size="18" fill="${theme.text}">${esc(titleText)}</text>

      ${descLines
        .map(
          (line, li) =>
            `<text x="32" y="${88 + li * 24}" font-size="13.5" fill="${theme.secondaryText}">${esc(line)}</text>`,
        )
        .join('\n      ')}

      <line x1="32" y1="138" x2="${width - 32}" y2="138" stroke="${theme.border}" stroke-width="1"/>

      <!-- Language Dot -->
      <rect x="32" y="160" width="12" height="12" rx="3.5" fill="${esc(project.languageColor || accent)}"/>
      <text class="bold" x="52" y="171" font-size="13" fill="${theme.text}">${esc(project.language || 'Code')}</text>
    </g>

    ${tagMarkup}
  `;

  return wrapSvg({
    width,
    height,
    title: `${project.name} — ${project.description}`,
    css,
    body,
    buildFontCss,
  });
}

// ---------- Card 8: Link Button Card (300 x 88) ----------
async function renderLinkCard(config, link, index, mode, buildFontCss) {
  const width = 300;
  const height = 88;
  const theme = config.theme[mode];
  const sq = theme.squares;
  const accent = mode === 'light' ? sq[3] : sq[4];
  const label = truncate(link.label || 'Link', 14);
  const handle = truncate(link.handle || '', 26);

  const dots = [
    { x: 266, y: 18, c: sq[1], d: 0 },
    { x: 276, y: 18, c: sq[2], d: 1 },
    { x: 266, y: 28, c: sq[2], d: 1 },
    { x: 276, y: 28, c: accent, d: 2 },
  ];

  const css = `
    .lk-in, .lk-sq { opacity: 1; transform: none; transform-box: fill-box; transform-origin: center; }

    @media (prefers-reduced-motion: no-preference) {
      .lk-in {
        animation: linkReveal 10s cubic-bezier(0.22, 1, 0.36, 1) infinite both;
        animation-delay: ${(index * 0.14).toFixed(2)}s;
      }
      .lk-sq {
        animation: linkSq 10s cubic-bezier(0.22, 1, 0.36, 1) infinite both;
      }
      .ld0 { animation-delay: ${(index * 0.14 + 0.12).toFixed(2)}s; }
      .ld1 { animation-delay: ${(index * 0.14 + 0.22).toFixed(2)}s; }
      .ld2 { animation-delay: ${(index * 0.14 + 0.32).toFixed(2)}s; }
    }

    @keyframes linkReveal {
      0% { opacity: 0; transform: translateY(6px); }
      6%, 82% { opacity: 1; transform: translateY(0); }
      88%, 100% { opacity: 0; transform: translateY(4px); }
    }

    @keyframes linkSq {
      0% { opacity: 0; transform: scale(0.25); }
      6% { opacity: 1; transform: scale(1.15); }
      9%, 81% { opacity: 1; transform: scale(1); }
      87%, 100% { opacity: 0; transform: scale(0.25); }
    }
  `;

  const body = `
    <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="14" fill="${theme.card}" stroke="${theme.border}" stroke-width="1.5"/>

    <g class="lk-in">
      <rect x="18" y="18" width="52" height="52" rx="10" fill="${sq[0]}" stroke="${theme.border}" stroke-width="1.2"/>
      ${renderIconMarkup(link.icon || link.label, 31, 31, 26, accent)}
      <text class="bold" x="86" y="42" font-size="16" fill="${theme.text}">${esc(label)}</text>
      <text x="86" y="63" font-size="12" fill="${theme.secondaryText}">${esc(handle)}</text>
    </g>

    ${dots
      .map(
        (dot) =>
          `<rect class="lk-sq ld${dot.d}" x="${dot.x}" y="${dot.y}" width="7" height="7" rx="1.8" fill="${dot.c}"/>`,
      )
      .join('\n    ')}
  `;

  return wrapSvg({
    width,
    height,
    title: `${link.label}: ${link.handle}`,
    css,
    body,
    buildFontCss,
  });
}

// ---------- Card 9: Footer (1280 x 108) ----------
async function renderFooterCard(config, mode, buildFontCss) {
  const width = 1280;
  const height = 108;
  const theme = config.theme[mode];
  const sq = theme.squares;
  const accent = mode === 'light' ? sq[3] : sq[4];

  const barCount = 32;
  const barX = 368;
  const barY = 47;
  const cell = 14;
  const step = 18;

  const trackRects = [];
  const fillRects = [];
  const delayCss = [];

  for (let i = 0; i < barCount; i += 1) {
    const x = barX + i * step;
    const shadeIdx = 1 + Math.min(3, Math.floor((i / barCount) * 4));
    trackRects.push(
      `<rect x="${x}" y="${barY}" width="${cell}" height="${cell}" rx="3" fill="${sq[0]}"/>`,
    );
    fillRects.push(
      `<rect class="f-sq fq${i}" x="${x}" y="${barY}" width="${cell}" height="${cell}" rx="3" fill="${sq[shadeIdx]}"/>`,
    );
    delayCss.push(`.fq${i}{animation-delay:${(0.35 + i * 0.048).toFixed(3)}s;}`);
  }

  const doneDelay = (0.35 + barCount * 0.048 + 0.08).toFixed(3);

  const css = `
    .f-sq, .f-done { opacity: 1; transform: none; transform-box: fill-box; transform-origin: center; }

    @media (prefers-reduced-motion: no-preference) {
      .f-sq {
        animation: barFill 10s cubic-bezier(0.22, 1, 0.36, 1) infinite both;
      }
      .f-done {
        animation: doneReveal 10s ease-out infinite both;
        animation-delay: ${doneDelay}s;
      }
      ${delayCss.join('\n      ')}
    }

    @keyframes barFill {
      0% { opacity: 0; transform: scale(0.25); }
      4% { opacity: 1; transform: scale(1.12); }
      7%, 78% { opacity: 1; transform: scale(1); }
      84%, 100% { opacity: 0; transform: scale(0.25); }
    }

    @keyframes doneReveal {
      0% { opacity: 0; transform: translateX(-8px); }
      5%, 64% { opacity: 1; transform: translateX(0); }
      71%, 100% { opacity: 0; transform: translateX(4px); }
    }
  `;

  const body = `
    <rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="16" fill="${theme.card}" stroke="${theme.border}" stroke-width="1.5"/>
    <text class="bold" x="36" y="59" font-size="16" fill="${accent}">$</text>
    <text class="bold" x="56" y="59" font-size="16" fill="${theme.text}">git push origin main</text>

    <g>
      ${trackRects.join('\n      ')}
      ${fillRects.join('\n      ')}
    </g>

    <text class="bold f-done" x="1244" y="59" text-anchor="end" font-size="15" fill="${accent}">Everything up-to-date</text>
  `;

  return wrapSvg({
    width,
    height,
    title: 'git push origin main — Everything up-to-date',
    css,
    body,
    buildFontCss,
  });
}

function pictureTag(name, alt, widthPct) {
  return [
    `<picture>`,
    `<source media="(prefers-color-scheme: dark)" srcset="profile/cards/${name}-dark.svg">`,
    `<source media="(prefers-color-scheme: light)" srcset="profile/cards/${name}-light.svg">`,
    `<img alt="${esc(alt)}" src="profile/cards/${name}-light.svg" width="${widthPct}">`,
    `</picture>`,
  ].join('');
}

function buildReadme(config, data) {
  const projects = (config.projects ?? []).slice(0, 4);
  const links = (config.links ?? []).slice(0, 4);
  const streak = computeStreaks(data.calendar);
  const stats = data.stats;

  const projectRows = [];
  for (let i = 0; i < projects.length; i += 2) {
    const pair = projects.slice(i, i + 2).map((p, offset) => {
      const idx = i + offset + 1;
      const alt = `${p.name} — ${p.description} (${p.language})`;
      return `<a href="${esc(p.url)}">${pictureTag(`project-${idx}`, alt, '49%')}</a>`;
    });
    projectRows.push(`<p align="center">\n  ${pair.join(' ')}\n</p>`);
  }

  const linkItems = links.map((l, i) => {
    const alt = `${l.label} (${l.handle})`;
    return `<a href="${esc(l.url)}">${pictureTag(`link-${i + 1}`, alt, '23%')}</a>`;
  });

  const sampleNote = data.isSample ? ' (sample data)' : '';

  return [
    `<p align="center">`,
    `  ${pictureTag('header', `${config.shortName} (${config.username}) — ${config.role}, ${config.location}`, '100%')}`,
    `</p>`,
    ``,
    `<p align="center">`,
    `  ${pictureTag('about', `About ${config.username} as git log`, '100%')}`,
    `</p>`,
    ``,
    `<p align="center">`,
    `  ${pictureTag('stack', `Tech stack: ${(config.stack ?? []).map((t) => t.name).join(', ')}`, '100%')}`,
    `</p>`,
    ``,
    `<p align="center">`,
    `  ${pictureTag('stats', `GitHub stats${sampleNote}: ${stats.commits} commits, ${stats.prs} PRs, ${stats.issues} issues, ${stats.stars} stars, ${stats.repos} repos`, '49%')} ${pictureTag('languages', `Top languages breakdown${sampleNote}`, '49%')}`,
    `</p>`,
    ``,
    `<p align="center">`,
    `  ${pictureTag('streak', `Contribution graph and streak${sampleNote}: ${streak.totalContributions} contributions, ${streak.longest.count} day longest streak`, '100%')}`,
    `</p>`,
    ``,
    `<p align="center">`,
    `  ${pictureTag('projects-heading', 'Projects section heading', '100%')}`,
    `</p>`,
    ``,
    ...projectRows.flatMap((row) => [row, '']),
    `<p align="center">`,
    `  ${linkItems.join(' ')}`,
    `</p>`,
    ``,
    `<p align="center">`,
    `  ${pictureTag('footer', 'git push origin main — Everything up-to-date', '100%')}`,
    `</p>`,
    ``,
  ].join('\n');
}

async function loadData(username) {
  try {
    const raw = await fs.readFile(DATA_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed?.stats && parsed?.calendar?.weeks) {
      return { ...parsed, isSample: false };
    }
  } catch {
    // Missing or unreadable fetched data falls back cleanly to sample data.
  }
  return buildSampleData(username);
}

async function main() {
  const config = JSON.parse(await fs.readFile(CONFIG_PATH, 'utf8'));
  const data = await loadData(config.username);
  const avatarPath = path.resolve(ROOT_DIR, config.avatar || 'avatar.jpg');
  const portraitGrid = await buildPortraitGrid(avatarPath, config.avatarCrop);
  const buildFontCss = await createFontSubsetter();

  await fs.mkdir(CARDS_DIR, { recursive: true });

  const jobs = [];
  const queue = (baseName, fn) => {
    for (const mode of ['light', 'dark']) {
      jobs.push(
        fn(mode).then((svg) =>
          fs.writeFile(path.join(CARDS_DIR, `${baseName}-${mode}.svg`), svg, 'utf8'),
        ),
      );
    }
  };

  queue('header', (mode) => renderHeaderCard(config, portraitGrid, mode, buildFontCss));
  queue('about', (mode) => renderAboutCard(config, mode, buildFontCss));
  queue('stack', (mode) => renderStackCard(config, mode, buildFontCss));
  queue('stats', (mode) => renderStatsCard(config, data, mode, buildFontCss));
  queue('languages', (mode) => renderLanguagesCard(config, data, mode, buildFontCss));
  queue('streak', (mode) => renderStreakCard(config, data, mode, buildFontCss));
  queue('projects-heading', (mode) => renderProjectsHeadingCard(config, mode, buildFontCss));

  (config.projects ?? []).slice(0, 4).forEach((project, idx) => {
    queue(`project-${idx + 1}`, (mode) => renderProjectCard(config, project, idx, mode, buildFontCss));
  });

  (config.links ?? []).slice(0, 4).forEach((link, idx) => {
    queue(`link-${idx + 1}`, (mode) => renderLinkCard(config, link, idx, mode, buildFontCss));
  });

  queue('footer', (mode) => renderFooterCard(config, mode, buildFontCss));

  await Promise.all(jobs);
  await fs.writeFile(README_PATH, buildReadme(config, data), 'utf8');

  console.log(
    `Rendered ${jobs.length} SVG cards into profile/cards/ and updated README.md (${data.isSample ? 'sample data' : 'fetched GitHub data'}).`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
