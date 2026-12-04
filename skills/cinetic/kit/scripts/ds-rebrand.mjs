#!/usr/bin/env node
// ds-rebrand: map every colour literal in the kit and the library reels onto the Digital Sisco palette.
//
//   node scripts/ds-rebrand.mjs           rewrite the files in place and print a summary
//   node scripts/ds-rebrand.mjs --dry     print what would change, write nothing
//
// Re-runnable after merging upstream cinetic: colours already on the palette map to themselves.
// Rules (OKLab, so lightness and hue are judged the way the eye judges them):
//   - pure #FFFFFF / #000000 stay (white is a brand colour; pure black drives luminance masks)
//   - neutrals keep their lightness and take the brand's hue: darks go navy, lights go cream
//   - blues and violets go periwinkle, cyans go sky, warm colours go salmon, greens keep the success green
//   - rgba(0,0,0,a) shadows become navy shadows, so every lift in a film carries the brand's hue
// Left alone on purpose: third-party marks (logos) and the faithful copies of other products' UI (GitHub, VS Code).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const KIT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DRY = process.argv.includes('--dry');

const ROOTS = ['src/kit', 'src/films/library', 'src/Sheet.tsx', 'starter/Film.tsx'];
const SKIP = [/[\\/]logos\.tsx?$/, /[\\/]hosts[\\/](GitHub|VSCode)[^\\/]*\.tsx$/, /[\\/]brand\.ts$/];

// ---- OKLab ----
const toLin = (v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const toSrgb = (v) => { const c = v <= 0.0031308 ? v * 12.92 : 1.055 * Math.max(0, v) ** (1 / 2.4) - 0.055; return Math.round(Math.min(1, Math.max(0, c)) * 255); };
const toLab = ([R, G, B]) => {
  const [r, g, b] = [R, G, B].map(toLin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
};
const fromLab = ([L, A, B]) => {
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [toSrgb(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), toSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), toSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)];
};
const hex = (rgb) => '#' + rgb.map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();
const rgbOf = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

// ---- the Digital Sisco palette (brand guidelines 2024, plus the deep tones of the agency's page CSS) ----
const DS = {
  navy: '#23305E', night: '#141A33', periwinkle: '#9AA6F3', periDeep: '#6F7BD9', salmon: '#F99797', salmonDeep: '#E46F6F',
  red: '#B42318', sky: '#A8D0E6', cream: '#FFF8ED', grey: '#787878', white: '#FFFFFF', good: '#166534', goodSoft: '#8FD3A0',
};
const PALETTE = new Set(Object.values(DS));
const NAVY = toLab(rgbOf(DS.navy));
const CREAM = toLab(rgbOf(DS.cream));

/**
 * A neutral of lightness L in the brand's hue (navy below the middle, cream above), as Lab. Darks are lifted into the
 * navy range (an input of L 0.33 or less lands between L 0.2 and navy), so a black ground reads as a deep navy.
 * Its own output is recognised on a rerun by the lightness it lands at, so it maps from output lightness too.
 */
function neutral(L) {
  if (L < NAVY[0] + 0.005) {
    // inputs below 0.33 were lifted into [0.2, navy]; a value already in that range is its own image
    const L2 = L < 0.2 ? 0.2 + (L / 0.33) * (NAVY[0] - 0.2) : L;
    const k = L2 / NAVY[0];
    return [L2, NAVY[1] * k, NAVY[2] * k];
  }
  if (L < 0.75) {
    const t = (L - 0.33) / 0.42; // navy-tinted grey, fading toward a warm grey
    return [L, NAVY[1] * (1 - t) * 0.6 + CREAM[1] * t * 0.5, NAVY[2] * (1 - t) * 0.6 + CREAM[2] * t * 0.5];
  }
  if (L > 0.985) return toLab(rgbOf(DS.cream));
  return [L, CREAM[1] * 0.9, CREAM[2] * 0.9];
}

/** One colour onto the palette. Returns [r,g,b]. */
function mapRgb(rgb) {
  const h = hex(rgb);
  if (h === '#FFFFFF' || h === '#000000' || PALETTE.has(h)) return rgb;
  const [L, a, b] = toLab(rgb);
  const C = Math.hypot(a, b);
  const hue = ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
  // already a brand neutral (a rerun): leave it, so the script is a fixed point
  const n = neutral(L);
  if (Math.hypot(n[0] - L, n[1] - a, n[2] - b) < 0.012) return rgb;
  if (C < 0.035) return fromLab(neutral(L));
  if (hue >= 220 && hue < 320) return rgbOf(L > 0.78 ? DS.periwinkle : L > 0.42 ? DS.periDeep : DS.navy); // blue, violet
  if (hue >= 165 && hue < 220) return rgbOf(L > 0.68 ? DS.sky : L > 0.42 ? DS.periDeep : DS.navy); // cyan, teal
  if (hue >= 125 && hue < 165) return rgbOf(L > 0.62 ? DS.goodSoft : DS.good); // green: success stays green
  return rgbOf(L >= 0.72 ? DS.salmon : L >= 0.52 ? DS.salmonDeep : DS.red); // red, orange, yellow, pink
}

const HEX = /#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})\b/g;
const RGBA = /rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(,\s*[\d.]+\s*)?\)/g;

function rewrite(src, tally) {
  let out = src.replace(HEX, (m, body) => {
    let h = body;
    if (h.length === 3 || h.length === 4) h = h.split('').map((x) => x + x).join('');
    const alpha = h.length === 8 ? h.slice(6) : '';
    const rgb = rgbOf('#' + h.slice(0, 6));
    const to = hex(mapRgb(rgb));
    if (to === hex(rgb)) return m;
    tally.set(`${m} -> ${to}${alpha}`, (tally.get(`${m} -> ${to}${alpha}`) ?? 0) + 1);
    return to + alpha;
  });
  out = out.replace(RGBA, (m, r, g, b, a) => {
    const rgb = [+r, +g, +b];
    let to;
    if (rgb.every((v) => v === 0)) to = [20, 26, 51]; // navy shadow
    else if (rgb.every((v) => v === 255)) return m;
    else to = mapRgb(rgb);
    if (to.join() === rgb.join()) return m;
    const s = a ? `rgba(${to.join(',')}${a.replace(/\s+/g, '')})` : `rgb(${to.join(',')})`;
    tally.set(`${m} -> ${s}`, (tally.get(`${m} -> ${s}`) ?? 0) + 1);
    return s;
  });
  return out;
}

const files = [];
const walk = (p) => {
  const abs = path.join(KIT, p);
  if (!fs.existsSync(abs)) return;
  if (fs.statSync(abs).isDirectory()) for (const f of fs.readdirSync(abs)) walk(path.join(p, f));
  else if (/\.tsx?$/.test(p) && !SKIP.some((r) => r.test(p))) files.push(p);
};
ROOTS.forEach(walk);

const tally = new Map();
let changed = 0;
for (const f of files) {
  const abs = path.join(KIT, f);
  const src = fs.readFileSync(abs, 'utf-8');
  const out = rewrite(src, tally);
  if (out !== src) {
    changed++;
    if (!DRY) fs.writeFileSync(abs, out, 'utf-8');
  }
}
const n = [...tally.values()].reduce((s, v) => s + v, 0);
console.log(`${DRY ? 'would rewrite' : 'rewrote'} ${n} colour literals in ${changed} of ${files.length} files (${tally.size} distinct mappings)`);
if (process.argv.includes('--list')) for (const [k, v] of [...tally].sort((x, y) => y[1] - x[1])) console.log(`  ${String(v).padStart(4)}  ${k}`);
