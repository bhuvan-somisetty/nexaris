// Generates docs/assets/tech-stack.svg, the tech-stack image shown in the README.
//
//   node scripts/brand/tech-stack.mjs
//
// Edit GROUPS / MODULES below when the stack changes, then re-run and commit the SVG.
// Logos come from Simple Icons (CC0, scripts/brand/icons/<slug>.svg); a tool without a
// logo there gets a lettered badge. Colours follow the storefront's Black Cherry palette.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const ICONS = path.join(here, 'icons');
const OUT = path.join(here, '..', '..', 'docs', 'assets', 'tech-stack.svg');

// [label, detail, simple-icons slug or badge letters, brand colour]
const GROUPS = [
  ['Frontend', [
    ['Next.js', '15 · App Router · ISR', 'nextdotjs', '#ffffff'],
    ['React', '19', 'react', '#61dafb'],
    ['TypeScript', '5', 'typescript', '#3178c6'],
    ['Tailwind CSS', '4', 'tailwindcss', '#38bdf8'],
    ['Lucide', 'icons', 'lucide', '#f56565'],
    ['sharp', '2,070 product photos', 'Sh', '#99cc00'],
  ]],
  ['Backend', [
    ['NestJS', '11', 'nestjs', '#e0234e'],
    ['Prisma', '6 · 57 models', 'prisma', '#8b9bd9'],
    ['Passport', 'JWT + refresh', 'passport', '#34e27a'],
    ['Swagger', 'OpenAPI docs', 'swagger', '#85ea2d'],
    ['class-validator', 'DTOs', 'CV', '#f59e0b'],
    ['Pino', 'structured logs', 'P', '#10b981'],
  ]],
  ['Data & jobs', [
    ['PostgreSQL', 'Neon', 'postgresql', '#6d8fe8'],
    ['Redis', 'ioredis', 'redis', '#ff4438'],
    ['BullMQ', 'queues', 'B', '#ef4444'],
    ['Cloudinary', 'images', 'cloudinary', '#3448c5'],
    ['Event Emitter', 'domain events', 'EE', '#f4a259'],
    ['Scheduler', 'cron jobs', 'S', '#94a3b8'],
  ]],
  ['Payments & ops', [
    ['Razorpay', 'payments', 'razorpay', '#3395ff'],
    ['Sentry', 'errors', 'sentry', '#e1567c'],
    ['Prometheus', 'metrics', 'prometheus', '#e6522c'],
    ['Helmet', 'headers', 'H', '#94a3b8'],
    ['Throttler', 'rate limits', 'T', '#fbbf24'],
  ]],
  ['Quality', [
    ['Jest', '30', 'jest', '#c21325'],
    ['Supertest', 'e2e', 'S', '#f97316'],
    ['ESLint', '9', 'eslint', '#8080f2'],
    ['Prettier', '3', 'prettier', '#f7b93e'],
  ]],
  ['Platform', [
    ['Vercel', 'storefront · CDN', 'vercel', '#ffffff'],
    ['Render', 'API · Docker', 'render', '#ffffff'],
    ['Docker', 'Postgres · API', 'docker', '#2496ed'],
    ['GitHub Actions', 'CI · keep-warm', 'githubactions', '#2088ff'],
  ]],
];
const MODULES = ['Auth', 'Catalog', 'Variants', 'Cart', 'Guest cart', 'Wishlist', 'Checkout', 'Payments', 'Inventory',
  'Shipping', 'Reviews', 'Promotions', 'Search', 'Recommendations', 'Notifications', 'Analytics', 'Seller ratings',
  'Catalog snapshot', 'Unique photos'];

const C = {
  bg: '#12040a', card: '#1d0a10', tile: '#26101a', line: '#ffffff', text: '#fff6ea', sub: '#c9b3ab',
  dim: '#8f7770', accent: '#ff493d', accentSoft: '#ff8a80', cherry: '#430d1c',
};
const W = 1280, PAD = 48, GAP = 22, COLS = 3;
const CARD_W = (W - 2 * PAD - (COLS - 1) * GAP) / COLS;
const TILE_W = 108, TILE_H = 112, TILE_GAP = 10, PER_ROW = 3;
const FONT = "'Segoe UI', 'Helvetica Neue', Helvetica, Arial, sans-serif";
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const iconPath = (slug) => {
  const file = path.join(ICONS, `${slug}.svg`);
  if (!fs.existsSync(file)) return null;
  return fs.readFileSync(file, 'utf8').match(/<path d="([^"]+)"/)[1];
};

function tile(x, y, [label, detail, slug, colour]) {
  const cx = x + TILE_W / 2;
  const out = [
    `<rect x="${x}" y="${y}" width="${TILE_W}" height="${TILE_H}" rx="16" fill="${C.tile}" stroke="${C.line}" stroke-opacity="0.07"/>`,
    `<rect x="${cx - 24}" y="${y + 14}" width="48" height="48" rx="13" fill="${colour}" fill-opacity="0.14"/>`,
  ];
  const d = iconPath(slug);
  if (d) {
    out.push(`<path transform="translate(${cx - 13} ${y + 25}) scale(1.0833)" d="${d}" fill="${colour}"/>`);
  } else {
    out.push(`<text x="${cx}" y="${y + 45}" text-anchor="middle" font-family="${FONT}" font-size="${slug.length > 1 ? 15 : 19}" font-weight="800" fill="${colour}">${esc(slug)}</text>`);
  }
  out.push(`<text x="${cx}" y="${y + 82}" text-anchor="middle" font-family="${FONT}" font-size="13.5" font-weight="700" fill="${C.text}">${esc(label)}</text>`);
  out.push(`<text x="${cx}" y="${y + 99}" text-anchor="middle" font-family="${FONT}" font-size="11" fill="${C.sub}">${esc(detail)}</text>`);
  return out.join('\n');
}

const body = [];
let y = 150;
for (let r = 0; r < GROUPS.length; r += COLS) {
  const row = GROUPS.slice(r, r + COLS);
  const rows = Math.max(...row.map(([, items]) => Math.ceil(items.length / PER_ROW)));
  const cardH = 58 + rows * (TILE_H + TILE_GAP) + 12;
  row.forEach(([title, items], c) => {
    const x = PAD + c * (CARD_W + GAP);
    body.push(`<rect x="${x}" y="${y}" width="${CARD_W}" height="${cardH}" rx="22" fill="${C.card}" stroke="${C.line}" stroke-opacity="0.08"/>`);
    body.push(`<rect x="${x + 22}" y="${y + 26}" width="4" height="16" rx="2" fill="${C.accent}"/>`);
    body.push(`<text x="${x + 34}" y="${y + 39}" font-family="${FONT}" font-size="15" font-weight="800" letter-spacing="0.6" fill="${C.text}">${esc(title.toUpperCase())}</text>`);
    items.forEach((item, i) => {
      const tx = x + 18 + (i % PER_ROW) * (TILE_W + TILE_GAP);
      const ty = y + 58 + Math.floor(i / PER_ROW) * (TILE_H + TILE_GAP);
      body.push(tile(tx, ty, item));
    });
  });
  y += cardH + GAP;
}

// Module chips
y += 14;
body.push(`<text x="${PAD}" y="${y + 18}" font-family="${FONT}" font-size="13" font-weight="800" letter-spacing="1" fill="${C.accentSoft}">MODULES</text>`);
let cx = PAD + 140, cy = y;
for (const m of MODULES) {
  const w = Math.round(m.length * 6.9 + 24);
  if (cx + w > W - PAD) { cx = PAD + 140; cy += 34; }
  body.push(`<rect x="${cx}" y="${cy}" width="${w}" height="26" rx="13" fill="${C.tile}" stroke="${C.accent}" stroke-opacity="0.45"/>`);
  body.push(`<text x="${cx + w / 2}" y="${cy + 17.5}" text-anchor="middle" font-family="${FONT}" font-size="12" fill="${C.text}">${esc(m)}</text>`);
  cx += w + 8;
}
const H = cy + 26 + 52;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Nexaris tech stack">
<title>Nexaris tech stack</title>
<defs>
<radialGradient id="g1" cx="10%" cy="0%" r="65%"><stop offset="0" stop-color="${C.cherry}" stop-opacity="0.95"/><stop offset="1" stop-color="${C.cherry}" stop-opacity="0"/></radialGradient>
<radialGradient id="g2" cx="96%" cy="100%" r="55%"><stop offset="0" stop-color="${C.accent}" stop-opacity="0.22"/><stop offset="1" stop-color="${C.accent}" stop-opacity="0"/></radialGradient>
</defs>
<rect width="${W}" height="${H}" rx="28" fill="${C.bg}"/>
<rect width="${W}" height="${H}" rx="28" fill="url(#g1)"/>
<rect width="${W}" height="${H}" rx="28" fill="url(#g2)"/>
<text x="${PAD}" y="74" font-family="${FONT}" font-size="34" font-weight="800" fill="${C.text}" letter-spacing="-0.5">Built with</text>
<text x="230" y="74" font-family="Georgia, serif" font-style="italic" font-size="34" fill="${C.accentSoft}">NestJS, Next.js and Prisma</text>
<text x="${PAD}" y="108" font-family="${FONT}" font-size="15.5" fill="${C.sub}">Multi-vendor marketplace · 2,073 products · 122 REST endpoints · 57 Prisma models · Redis queues · Razorpay payments</text>
${body.join('\n')}
<text x="${W - PAD}" y="${H - 22}" text-anchor="end" font-family="${FONT}" font-size="12" fill="${C.dim}">nexaris-shopping.vercel.app</text>
</svg>
`;
fs.writeFileSync(OUT, svg);
console.log(`wrote ${path.relative(process.cwd(), OUT)} (${W}x${H}, ${(svg.length / 1024).toFixed(0)} KB)`);
