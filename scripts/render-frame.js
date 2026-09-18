// Headless renderer: integrates a scenario and writes a PNG of the frame,
// using only Node built-ins (zlib) — no native canvas dependency.
// Run with:  node scripts/render-frame.js
import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { getScenario } from '../src/scenarios.js';
import { Simulation } from '../src/simulation.js';

const W = 900, H = 640;
const buf = Buffer.alloc(W * H * 4);

function px(x, y, r, g, b, a = 1) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 4;
  buf[i] = buf[i] * (1 - a) + r * a;
  buf[i + 1] = buf[i + 1] * (1 - a) + g * a;
  buf[i + 2] = buf[i + 2] * (1 - a) + b * a;
  buf[i + 3] = 255;
}

function disc(cx, cy, radius, [r, g, b], alpha = 1, soft = 3) {
  for (let y = Math.floor(cy - radius - soft); y <= cy + radius + soft; y++) {
    for (let x = Math.floor(cx - radius - soft); x <= cx + radius + soft; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d <= radius) px(x, y, r, g, b, alpha);
      else if (d <= radius + soft) px(x, y, r, g, b, alpha * (1 - (d - radius) / soft));
    }
  }
}

const hex = (s) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];

// background
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const d = Math.hypot(x - W / 2, y - H * 0.42) / (W * 0.7);
    const t = Math.max(0, 1 - d);
    px(x, y, 15 + t * 8, 20 + t * 14, 28 + t * 22, 1);
  }
}
for (let i = 0; i < 120; i++) {
  const x = Math.abs((Math.sin(i * 12.9898) * 43758.5453) % W);
  const y = Math.abs((Math.cos(i * 78.233) * 12543.123) % H);
  px(x | 0, y | 0, 200, 220, 240, 0.06 + (i % 5) * 0.03);
}

const scenarioName = process.argv[2] || 'figureEight';
const sys = getScenario(scenarioName);
const sim = new Simulation(sys, { dt: 0.0008, integrator: 'velocityVerlet', record: false });

// advance most of a period, tracking trails
const trails = new Map(sys.bodies.map((b) => [b, []]));
for (let i = 0; i < 7900; i++) {
  sim.step();
  for (const [b, pts] of trails) { pts.push({ ...b.position }); if (pts.length > 8000) pts.shift(); }
}

let maxR = 1;
for (const b of sys.bodies) maxR = Math.max(maxR, Math.hypot(b.position.x, b.position.y));
const span = maxR * 1.3;
const scale = Math.min(W, H) / (2 * span);
const proj = (p) => ({ x: W / 2 + p.x * scale, y: H / 2 - p.y * scale });

for (const [b, pts] of trails) {
  const c = hex(b.color);
  for (const p of pts) {
    const q = proj(p);
    disc(q.x, q.y, 1.4, c, 0.16, 1);
  }
}
for (const b of sys.bodies) {
  const q = proj(b.position);
  const c = hex(b.color);
  disc(q.x, q.y, Math.max(4, b.radius * scale * 1.1), c, 1, 4);
}

// PNG encode
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crcTable = [];
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crcTable[n] = c >>> 0; }
  let crc = 0xffffffff;
  for (const byte of body) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  const crcBuf = Buffer.alloc(4); crcBuf.writeUInt32BE((crc ^ 0xffffffff) >>> 0);
  return Buffer.concat([len, body, crcBuf]);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 6;
const raw = Buffer.alloc(H * (W * 4 + 1));
for (let y = 0; y < H; y++) { raw[y * (W * 4 + 1)] = 0; buf.copy(raw, y * (W * 4 + 1) + 1, y * W * 4, (y + 1) * W * 4); }
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk('IHDR', ihdr),
  chunk('IDAT', deflateSync(raw, { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
]);
const outDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs');
mkdirSync(outDir, { recursive: true });
const out = join(outDir, 'screenshot.png');
writeFileSync(out, png);
console.log(`wrote ${out} (${W}x${H}, ${(png.length / 1024).toFixed(1)} KB) — scenario: ${scenarioName}`);
