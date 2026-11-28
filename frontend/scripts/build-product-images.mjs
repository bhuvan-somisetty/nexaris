// Give every catalog product its own image, so no two listings share a picture.
//
//   node scripts/build-product-images.mjs
//
// Inputs:  src/data/catalog.json, src/data/image-pools.json, public/img/p/* (base photos)
// Outputs: public/img/u/<fnv(name)>.webp and src/data/unique-images.json (list of ids)
//
// How each image is made:
//   - Books get a generated cover (title, publisher, colour from the listing).
//   - Soft goods on a white background (clothes, shoes, bags...) are recoloured to the
//     listing's colour, keeping the original shading.
//   - Everything else uses a distinct view of a base photo: another angle, or the same
//     photo framed closer/wider (never mirrored or tilted).
// Each (base photo, colour, view) combination is used at most once.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'src/data/catalog.json'), 'utf8'));
const pools = JSON.parse(fs.readFileSync(path.join(root, 'src/data/image-pools.json'), 'utf8'));
const OUT = path.join(root, 'public/img/u');
const SIZE = 520;

// Must match hash() in src/lib/product-image.ts
function fnv(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(16).padStart(8, '0');
}

const TYPES = Object.entries(pools.types).sort((a, b) => b[0].length - a[0].length);
const groupOf = (name) => TYPES.find(([t]) => name.includes(t))?.[1] ?? null;

const COLORS = {
  Black: [34, 34, 37], White: [238, 236, 231], Navy: [33, 46, 86], Grey: [132, 134, 138],
  Blue: [44, 96, 172], Maroon: [112, 28, 42], Olive: [104, 108, 54], Beige: [206, 186, 152],
  Teal: [20, 121, 126], Charcoal: [62, 64, 68],
};
const RECOLOR = new Set([
  'shirt', 'tshirt', 'polo', 'jacket', 'jeans', 'trousers', 'shorts', 'sneakers', 'formalshoes',
  'handbag', 'heels', 'kidsdress', 'dress', 'top', 'kurti', 'backpack', 'yogamat', 'cyclehelmet', 'storagebox', 'basket',
]);

// ── base photo analysis ─────────────────────────────────────────────────────
const baseCache = new Map();
async function loadBase(file) {
  if (baseCache.has(file)) return baseCache.get(file);
  const buf = fs.readFileSync(path.join(root, 'public', file));
  const { data, info } = await sharp(buf).removeAlpha().resize(SIZE, SIZE, { fit: 'contain', background: '#ffffff' }).raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height;
  // background = near-white pixels connected to the border
  const bg = new Uint8Array(W * H);
  const isLight = (i) => {
    const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2];
    return Math.min(r, g, b) > 232 && Math.max(r, g, b) - Math.min(r, g, b) < 12;
  };
  const stack = [];
  for (let x = 0; x < W; x++) stack.push(x, (H - 1) * W + x);
  for (let y = 0; y < H; y++) stack.push(y * W, y * W + W - 1);
  while (stack.length) {
    const i = stack.pop();
    if (bg[i] || !isLight(i)) continue;
    bg[i] = 1;
    const x = i % W, y = (i / W) | 0;
    if (x > 0) stack.push(i - 1);
    if (x < W - 1) stack.push(i + 1);
    if (y > 0) stack.push(i - W);
    if (y < H - 1) stack.push(i + W);
  }
  let bgCount = 0;
  for (let i = 0; i < W * H; i++) bgCount += bg[i];
  const cutout = bgCount / (W * H) > 0.15;
  const entry = { buf, data, W, H, bg, cutout, id: crypto.createHash('sha1').update(buf).digest('hex') };
  baseCache.set(file, entry);
  return entry;
}

function recolor(base, rgb) {
  const { data, W, H, bg } = base;
  const out = Buffer.from(data);
  let sum = 0, n = 0;
  for (let i = 0; i < W * H; i++) if (!bg[i]) { sum += 0.299 * data[i * 3] + 0.587 * data[i * 3 + 1] + 0.114 * data[i * 3 + 2]; n++; }
  const mean = n ? sum / n : 128;
  for (let i = 0; i < W * H; i++) {
    if (bg[i]) continue;
    const L = 0.299 * data[i * 3] + 0.587 * data[i * 3 + 1] + 0.114 * data[i * 3 + 2];
    const d = (L - mean) * 0.8;
    for (let c = 0; c < 3; c++) out[i * 3 + c] = Math.max(0, Math.min(255, Math.round(rgb[c] + d)));
  }
  return sharp(out, { raw: { width: W, height: H, channels: 3 } });
}

// Views, ordered so consecutive uses of one photo look as different as possible.
const VIEWS = [];
for (const zoom of [1, 1.15, 1.3, 1.45]) for (const pos of ['centre', 'west', 'east', 'north', 'south']) {
  if (zoom === 1 && pos !== 'centre') continue;
  VIEWS.push({ zoom, pos });
}

async function render(pipeline, view) {
  const img = sharp(await pipeline.png().toBuffer());
  const meta = await img.metadata();
  const crop = Math.round(Math.min(meta.width, meta.height) / view.zoom);
  const spareX = meta.width - crop, spareY = meta.height - crop;
  const left = view.pos === 'west' ? 0 : view.pos === 'east' ? spareX : Math.round(spareX / 2);
  const top = view.pos === 'north' ? 0 : view.pos === 'south' ? spareY : Math.round(spareY / 2);
  return img
    .extract({ left, top, width: crop, height: crop })
    .resize(480, 480)
    .flatten({ background: '#ffffff' })
    .webp({ quality: 70 });
}

// ── book covers ─────────────────────────────────────────────────────────────
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/'/g, '&#39;');
function wrap(text, max) {
  const lines = [];
  let line = '';
  for (const w of text.split(' ')) {
    if ((line + ' ' + w).trim().length > max) { lines.push(line.trim()); line = w; } else line += ' ' + w;
  }
  if (line.trim()) lines.push(line.trim());
  return lines;
}
function bookCover(p, k) {
  const rgb = COLORS[p.color] ?? [67, 13, 28];
  const dark = rgb[0] * 0.299 + rgb[1] * 0.587 + rgb[2] * 0.114 < 150;
  const ink = dark ? '#FFF6E8' : '#2A0A12';
  const accent = ['#FF493D', '#F5C26B', '#8EC5FF', '#9CAF88', '#FFF0D5', '#E8412C'][k % 6];
  const title = wrap(p.type ?? p.name, 13);
  const layout = k % 4;
  const shapes = [
    `<circle cx="300" cy="170" r="70" fill="${accent}" opacity="0.9"/>`,
    `<rect x="120" y="96" width="250" height="10" fill="${accent}"/><rect x="120" y="116" width="160" height="10" fill="${accent}" opacity="0.6"/>`,
    `<path d="M120 300 L370 120 L370 300 Z" fill="${accent}" opacity="0.85"/>`,
    `<g fill="none" stroke="${accent}" stroke-width="6"><circle cx="245" cy="190" r="40"/><circle cx="245" cy="190" r="70" opacity="0.6"/><circle cx="245" cy="190" r="100" opacity="0.3"/></g>`,
  ][layout];
  const ty = layout === 2 ? 340 : 300;
  const titleSvg = title.map((l, i) => `<text x="130" y="${ty + i * 34}" font-family="Georgia, 'Times New Roman', serif" font-size="30" font-weight="700" fill="${ink}">${esc(l)}</text>`).join('');
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480">
  <defs><linearGradient id="s" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity="0.35"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
  <filter id="d" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="10" dy="14" stdDeviation="12" flood-opacity="0.28"/></filter></defs>
  <rect width="480" height="480" fill="#ffffff"/>
  <g filter="url(#d)"><rect x="100" y="40" width="290" height="400" rx="4" fill="rgb(${rgb.join(',')})"/></g>
  ${shapes}
  <rect x="100" y="40" width="18" height="400" fill="url(#s)"/>
  ${titleSvg}
  <text x="130" y="${ty + title.length * 34 + 6}" font-family="Arial, sans-serif" font-size="13" letter-spacing="2" fill="${ink}" opacity="0.75">${esc((p.color ?? '').toUpperCase())} EDITION</text>
  <line x1="130" y1="402" x2="360" y2="402" stroke="${ink}" stroke-opacity="0.35"/>
  <text x="130" y="424" font-family="Arial, sans-serif" font-size="15" font-weight="700" letter-spacing="1" fill="${ink}">${esc(p.brand.toUpperCase())}</text>
</svg>`);
}

// ── main ────────────────────────────────────────────────────────────────────
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const products = catalog.products.filter((p) => !p.image).sort((a, b) => a.slug.localeCompare(b.slug));
const byGroup = new Map();
for (const p of products) {
  const g = groupOf(p.name);
  if (!g) continue;
  if (!byGroup.has(g)) byGroup.set(g, []);
  byGroup.get(g).push(p);
}

const used = new Set();
const ids = [];
let bytes = 0;
for (const [group, list] of byGroup) {
  // Recolourable cutouts can serve many listings (one per colour), so they get a larger share.
  const sets = [];
  for (const set of pools.groups[group]) {
    const recolourable = RECOLOR.has(group) && (await loadBase(set[0])).cutout;
    sets.push(...(recolourable ? [set, set, set] : [set]));
  }
  let bookIndex = 0;
  for (let i = 0; i < list.length; i++) {
    const p = list[i];
    const id = fnv(p.name);
    if (ids.includes(id)) throw new Error(`hash collision for ${p.name}`);
    let pipeline;
    if (group === 'books') {
      pipeline = sharp(bookCover(p, bookIndex++)).webp({ quality: 72 });
    } else {
      // Spread products across the group's photos, then across angles and views of each;
      // when a photo's views are used up, move on to the group's next photo.
      let made = null;
      for (let k = 0; k < sets.length && !made; k++) {
        const set = sets[(i + k) % sets.length];
        for (let attempt = 0; attempt < set.length * VIEWS.length && !made; attempt++) {
          const file = set[(Math.floor(i / sets.length) + attempt) % set.length];
          const view = VIEWS[Math.floor(attempt / set.length)];
          const base = await loadBase(file);
          const tint = RECOLOR.has(group) && base.cutout && COLORS[p.color] ? p.color : 'orig';
          const key = `${base.id}|${tint}|${JSON.stringify(view)}`;
          if (used.has(key)) continue;
          used.add(key);
          const src = tint === 'orig' ? sharp(base.data, { raw: { width: base.W, height: base.H, channels: 3 } }) : recolor(base, COLORS[tint]);
          made = await render(src, view);
        }
      }
      if (!made) throw new Error(`ran out of unique views for ${group}`);
      pipeline = made;
    }
    const info = await pipeline.toFile(path.join(OUT, `${id}.webp`));
    bytes += info.size;
    ids.push(id);
  }
  process.stdout.write(`${group}:${list.length} `);
}

fs.writeFileSync(path.join(root, 'src/data/unique-images.json'), JSON.stringify(ids.sort()));
console.log(`\nproduct images: ${ids.length} unique files, ${(bytes / 1e6).toFixed(1)} MB`);
