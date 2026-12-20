// World's Worst Guard Dog: The Snack Heist
// Wordless comedic scene drawn programmatically: a proud, clueless guard dog
// enthusiastically helping a tiny raccoon raid the cookie jar.
// Pure Node stdlib: shapes rasterized into a pixel buffer at 2x, downscaled
// for anti-aliasing, encoded as PNG with node:zlib. No text anywhere.
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUT = 1024;
const SS = 2;
const W = OUT * SS;
const buf = new Uint8Array(W * W * 3);

type C = [number, number, number];
const hex = (h: string): C => [
  parseInt(h.slice(1, 3), 16),
  parseInt(h.slice(3, 5), 16),
  parseInt(h.slice(5, 7), 16),
];

const INK = hex("#33231a");
const WALL = hex("#f6e3ba");
const WALL2 = hex("#efd49e");
const FLOOR = hex("#a96f43");
const FLOOR2 = hex("#96603a");
const COUNTER_TOP = hex("#8a5a36");
const CABINET = hex("#2e7d74");
const CABINET_D = hex("#25665e");
const DOG = hex("#eaa75e");
const DOG_D = hex("#c97f3d");
const CREAM = hex("#fff1d6");
const EAR = hex("#8a5527");
const PINK = hex("#f28ba8");
const RED = hex("#d64541");
const GOLD = hex("#f4c542");
const RAC = hex("#8d99a6");
const RAC_D = hex("#4a5560");
const RAC_L = hex("#dfe6ec");
const COOKIE = hex("#d99a4e");
const COOKIE_D = hex("#a96a2c");
const CHOC = hex("#5a3820");
const GLASS = hex("#bfe3ea");
const WHITE = hex("#ffffff");
const BLACK = hex("#201612");

function px(x: number, y: number, c: C) {
  if (x < 0 || y < 0 || x >= W || y >= W) return;
  const i = (y * W + x) * 3;
  buf[i] = c[0]; buf[i + 1] = c[1]; buf[i + 2] = c[2];
}

// coordinates below are in 1024-space, scaled by SS internally
function ellipse(cx: number, cy: number, rx: number, ry: number, c: C, rot = 0) {
  const cos = Math.cos(rot), sin = Math.sin(rot);
  const R = Math.max(rx, ry) + 2;
  for (let y = Math.floor((cy - R) * SS); y <= (cy + R) * SS; y++) {
    for (let x = Math.floor((cx - R) * SS); x <= (cx + R) * SS; x++) {
      const dx = x / SS - cx, dy = y / SS - cy;
      const u = dx * cos + dy * sin, v = -dx * sin + dy * cos;
      if ((u * u) / (rx * rx) + (v * v) / (ry * ry) <= 1) px(x, y, c);
    }
  }
}
function oEllipse(cx: number, cy: number, rx: number, ry: number, c: C, rot = 0, ow = 7) {
  ellipse(cx, cy, rx + ow, ry + ow, INK, rot);
  ellipse(cx, cy, rx, ry, c, rot);
}
function circle(cx: number, cy: number, r: number, c: C) { ellipse(cx, cy, r, r, c); }
function oCircle(cx: number, cy: number, r: number, c: C, ow = 7) { oEllipse(cx, cy, r, r, c, 0, ow); }

function rect(x: number, y: number, w: number, h: number, c: C) {
  for (let yy = Math.floor(y * SS); yy < (y + h) * SS; yy++)
    for (let xx = Math.floor(x * SS); xx < (x + w) * SS; xx++) px(xx, yy, c);
}
function rrect(x: number, y: number, w: number, h: number, r: number, c: C) {
  rect(x + r, y, w - 2 * r, h, c);
  rect(x, y + r, w, h - 2 * r, c);
  circle(x + r, y + r, r, c); circle(x + w - r, y + r, r, c);
  circle(x + r, y + h - r, r, c); circle(x + w - r, y + h - r, r, c);
}
function oRrect(x: number, y: number, w: number, h: number, r: number, c: C, ow = 7) {
  rrect(x - ow, y - ow, w + 2 * ow, h + 2 * ow, r + ow, INK);
  rrect(x, y, w, h, r, c);
}

function poly(pts: [number, number][], c: C) {
  const ys = pts.map((p) => p[1]);
  const y0 = Math.floor(Math.min(...ys) * SS), y1 = Math.ceil(Math.max(...ys) * SS);
  for (let y = y0; y <= y1; y++) {
    const yy = y / SS;
    const xs: number[] = [];
    for (let i = 0; i < pts.length; i++) {
      const [x1, yy1] = pts[i], [x2, yy2] = pts[(i + 1) % pts.length];
      if ((yy1 <= yy && yy2 > yy) || (yy2 <= yy && yy1 > yy))
        xs.push(x1 + ((yy - yy1) / (yy2 - yy1)) * (x2 - x1));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2)
      for (let x = Math.floor(xs[i] * SS); x <= xs[i + 1] * SS; x++) px(x, y, c);
  }
}
function oPoly(pts: [number, number][], c: C, ow = 7) {
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    line(a[0], a[1], b[0], b[1], ow * 2, INK);
  }
  poly(pts, c);
}

function line(x1: number, y1: number, x2: number, y2: number, w: number, c: C) {
  const r = w / 2;
  const minX = Math.floor((Math.min(x1, x2) - r - 2) * SS), maxX = Math.ceil((Math.max(x1, x2) + r + 2) * SS);
  const minY = Math.floor((Math.min(y1, y2) - r - 2) * SS), maxY = Math.ceil((Math.max(y1, y2) + r + 2) * SS);
  const dx = x2 - x1, dy = y2 - y1, len2 = dx * dx + dy * dy || 1;
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const xx = x / SS, yy = y / SS;
      let t = ((xx - x1) * dx + (yy - y1) * dy) / len2;
      t = Math.max(0, Math.min(1, t));
      const ex = xx - (x1 + t * dx), ey = yy - (y1 + t * dy);
      if (ex * ex + ey * ey <= r * r) px(x, y, c);
    }
  }
}
function oLine(x1: number, y1: number, x2: number, y2: number, w: number, c: C, ow = 7) {
  line(x1, y1, x2, y2, w + ow * 2, INK);
  line(x1, y1, x2, y2, w, c);
}
function arc(cx: number, cy: number, r: number, a0: number, a1: number, w: number, c: C) {
  const steps = Math.max(8, Math.floor(Math.abs(a1 - a0) * r / 4));
  let prev: [number, number] | null = null;
  for (let i = 0; i <= steps; i++) {
    const a = a0 + ((a1 - a0) * i) / steps;
    const p: [number, number] = [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    if (prev) line(prev[0], prev[1], p[0], p[1], w, c);
    prev = p;
  }
}
function sparkle(cx: number, cy: number, r: number, c: C) {
  poly([[cx, cy - r], [cx + r * 0.28, cy - r * 0.28], [cx + r, cy], [cx + r * 0.28, cy + r * 0.28],
        [cx, cy + r], [cx - r * 0.28, cy + r * 0.28], [cx - r, cy], [cx - r * 0.28, cy - r * 0.28]], c);
}
function cookie(cx: number, cy: number, r: number) {
  oCircle(cx, cy, r, COOKIE, 6);
  const chips: [number, number][] = [[-0.4, -0.3], [0.3, -0.45], [0.05, 0.1], [-0.35, 0.4], [0.45, 0.35], [0.55, -0.05]];
  for (const [dx, dy] of chips) circle(cx + dx * r, cy + dy * r, Math.max(4, r * 0.14), CHOC);
}

// ---------- kitchen ----------
rect(0, 0, 1024, 770, WALL);
for (let x = 0; x < 1024; x += 128) rect(x, 0, 4, 770, WALL2);
for (let y = 0; y < 770; y += 128) rect(0, y, 1024, 4, WALL2);
rect(0, 770, 1024, 254, FLOOR);
for (let i = 0; i < 6; i++) rect(0, 800 + i * 42, 1024, 5, FLOOR2);
rect(0, 762, 1024, 12, INK);

// window with sun, top-left
oRrect(48, 48, 210, 210, 18, hex("#bfe6f2"), 8);
circle(120, 118, 34, GOLD);
ellipse(196, 108, 42, 22, WHITE); ellipse(168, 92, 34, 20, WHITE);
line(153, 48, 153, 258, 10, INK); line(48, 153, 258, 153, 10, INK);

// wall cabinets top-right, one door hanging open and empty
oRrect(600, 56, 392, 190, 14, CABINET, 8);
line(796, 56, 796, 246, 8, INK);
circle(772, 160, 11, GOLD); circle(820, 160, 11, GOLD);
rect(812, 76, 160, 150, hex("#1d4f49"));           // emptied shelf
rect(812, 148, 160, 10, CABINET_D);
oPoly([[972, 66], [1014, 96], [1014, 276], [972, 246]], CABINET_D, 7); // open door
circle(992, 176, 10, GOLD);

// counter
oRrect(548, 560, 476, 42, 10, COUNTER_TOP, 8);
rect(566, 602, 440, 168, CABINET);
line(566, 602, 1006, 602, 8, INK);
line(786, 602, 786, 770, 8, INK);
rrect(596, 630, 160, 112, 10, CABINET_D);
rrect(816, 630, 160, 112, 10, CABINET_D);
circle(736, 686, 11, GOLD); circle(836, 686, 11, GOLD);
line(548, 770, 1024, 770, 10, INK);

// tipped cookie jar on the counter, cookies spilling out
ellipse(918, 556, 96, 20, hex("#000000")); // soft shadow base (overpainted by jar)
oEllipse(918, 478, 82, 86, GLASS, 0.5, 8);
cookie(892, 492, 34); cookie(942, 452, 30); cookie(928, 516, 28);
oEllipse(848, 402, 56, 32, GLASS, 0.5, 7);       // jar mouth
ellipse(848, 402, 41, 20, hex("#7fb6c4"), 0.5);
oCircle(806, 548, 30, RED, 6);                    // lid tossed aside
circle(806, 548, 12, GOLD);
cookie(768, 540, 30); cookie(700, 548, 26); cookie(838, 552, 24);
for (const [x, y, r] of [[660, 556, 7], [724, 560, 6], [880, 560, 7], [640, 548, 5]] as const)
  circle(x, y, r, COOKIE_D);

// ---------- raccoon thief (on the counter) ----------
// striped tail curling behind
const tailPts: [number, number][] = [[798, 522], [856, 502], [890, 446], [884, 386], [846, 348]];
for (let i = 0; i < tailPts.length - 1; i++) {
  const a = tailPts[i], b = tailPts[i + 1];
  oLine(a[0], a[1], b[0], b[1], 54 - i * 6, RAC, 6);
}
// dark tail rings so it reads as a raccoon tail, not a pipe
for (const [x, y, r] of [[838, 508, 24], [878, 462, 22], [888, 406, 20], [862, 362, 18]] as const)
  ellipse(x, y, r, r * 0.62, RAC_D, 0.7);
circle(846, 348, 17, RAC_D);
// feet + body
oEllipse(688, 556, 34, 16, RAC_D, 0, 6);
oEllipse(778, 556, 34, 16, RAC_D, 0, 6);
oEllipse(733, 486, 82, 84, RAC, 0, 8);
ellipse(733, 506, 50, 56, RAC_L);
// ears
oPoly([[676, 330], [660, 268], [724, 300]], RAC, 7);
oPoly([[790, 330], [806, 268], [742, 300]], RAC, 7);
poly([[682, 318], [674, 286], [706, 304]], PINK);
poly([[784, 318], [792, 286], [760, 304]], PINK);
// head
oCircle(733, 372, 82, RAC, 8);
// bulging stuffed cheeks
oCircle(672, 420, 40, RAC_L, 6);
oCircle(794, 420, 40, RAC_L, 6);
circle(660, 404, 9, COOKIE); circle(806, 404, 9, COOKIE);
// bandit mask
ellipse(733, 360, 76, 34, RAC_D);
ellipse(733, 372, 60, 26, RAC_D);
// sly eyes glancing sideways at the dog
oCircle(700, 358, 17, WHITE, 4);
oCircle(766, 358, 17, WHITE, 4);
circle(692, 360, 8, BLACK); circle(758, 360, 8, BLACK);
circle(689, 356, 3, WHITE); circle(755, 356, 3, WHITE);
// raised sneaky brows
arc(700, 332, 22, Math.PI * 1.15, Math.PI * 1.8, 8, INK);
arc(766, 332, 22, Math.PI * 1.2, Math.PI * 1.85, 8, INK);
// nose + stuffed mouth with cookie sticking out
oEllipse(733, 402, 15, 11, BLACK, 0, 4);
cookie(733, 438, 26);
arc(733, 414, 30, Math.PI * 0.15, Math.PI * 0.85, 7, INK);
// arms clutching another cookie to its belly
oLine(676, 470, 712, 508, 34, RAC, 6);
oLine(790, 470, 754, 508, 34, RAC, 6);
cookie(733, 512, 34);
circle(706, 506, 13, RAC_D); circle(760, 506, 13, RAC_D);

// ---------- the world's worst guard dog ----------
// wagging tail + motion arcs
oLine(212, 700, 128, 640, 46, DOG, 7);
oLine(128, 640, 104, 566, 40, DOG, 7);
circle(104, 560, 24, CREAM);
arc(150, 620, 118, Math.PI * 0.72, Math.PI * 1.28, 11, INK);
arc(150, 620, 158, Math.PI * 0.78, Math.PI * 1.22, 11, INK);
// legs + big feet
oLine(282, 742, 268, 872, 62, DOG, 7);
oLine(412, 742, 428, 872, 62, DOG, 7);
oEllipse(252, 896, 66, 30, CREAM, 0, 7);
oEllipse(448, 896, 66, 30, CREAM, 0, 7);
for (const fx of [228, 252, 276, 424, 448, 472]) line(fx, 878, fx, 900, 6, INK);
// body
oEllipse(348, 632, 152, 178, DOG, 0, 9);
ellipse(348, 668, 96, 128, CREAM);
circle(300, 560, 26, DOG_D); // spot
// left arm: proud thumbs-up to the viewer
oLine(228, 566, 140, 500, 56, DOG, 7);
oCircle(128, 488, 40, CREAM, 7);
oLine(118, 462, 104, 398, 34, CREAM, 6);       // thumb
for (const fy of [472, 492, 512]) arc(132, fy, 26, -0.7, 0.9, 6, INK);
// right arm: handing the raccoon yet another cookie
oLine(462, 566, 576, 498, 56, DOG, 7);
cookie(618, 474, 42);
circle(588, 492, 30, CREAM);
arc(588, 492, 30, -0.4, 2.2, 7, INK);
// collar + blank tag
arc(348, 452, 118, Math.PI * 0.18, Math.PI * 0.82, 30, RED);
oCircle(348, 578, 24, GOLD, 6);
circle(348, 578, 9, hex("#c9962a"));
// ears
oEllipse(216, 318, 52, 118, EAR, 0.35, 8);
oEllipse(480, 318, 52, 118, EAR, -0.35, 8);
ellipse(224, 336, 26, 78, hex("#a06a35"), 0.35);
ellipse(472, 336, 26, 78, hex("#a06a35"), -0.35);
// head
oEllipse(348, 322, 158, 146, DOG, 0, 9);
ellipse(348, 212, 60, 34, DOG_D); // forehead patch
// blush
ellipse(232, 392, 30, 18, PINK);
ellipse(464, 392, 30, 18, PINK);
// muzzle
oEllipse(348, 398, 98, 70, CREAM, 0, 7);
// huge proud grin: open mouth, teeth, tongue
ellipse(348, 424, 72, 46, hex("#6e2b2b"));
rrect(292, 388, 112, 30, 12, WHITE);
for (const tx of [320, 348, 376]) line(tx, 390, tx, 416, 5, INK);
ellipse(348, 452, 38, 20, PINK);
arc(348, 398, 74, Math.PI * 0.08, Math.PI * 0.92, 9, INK);
// nose
oEllipse(348, 362, 36, 25, BLACK, 0, 5);
ellipse(336, 354, 12, 7, WHITE);
// eyes: wide, beaming straight at viewer
oCircle(282, 296, 36, WHITE, 6);
oCircle(414, 296, 36, WHITE, 6);
circle(282, 300, 17, BLACK); circle(414, 300, 17, BLACK);
circle(276, 292, 6, WHITE); circle(408, 292, 6, WHITE);
// eyebrows raised sky-high with pride
arc(282, 238, 40, Math.PI * 1.12, Math.PI * 1.88, 13, INK);
arc(414, 238, 40, Math.PI * 1.12, Math.PI * 1.88, 13, INK);
// pride sparkles
sparkle(150, 300, 34, GOLD);
sparkle(556, 268, 28, GOLD);
sparkle(520, 392, 22, GOLD);
sparkle(96, 420, 24, GOLD);

// crumbs on the floor under the counter
for (const [x, y, r] of [[620, 806, 8], [700, 838, 7], [790, 812, 9], [880, 846, 7], [660, 884, 6]] as const)
  circle(x, y, r, COOKIE_D);
cookie(742, 872, 30);

// ---------- downscale 2x -> 1024 ----------
const img = new Uint8Array(OUT * OUT * 3);
for (let y = 0; y < OUT; y++) {
  for (let x = 0; x < OUT; x++) {
    for (let ch = 0; ch < 3; ch++) {
      let s = 0;
      for (let dy = 0; dy < SS; dy++)
        for (let dx = 0; dx < SS; dx++)
          s += buf[((y * SS + dy) * W + (x * SS + dx)) * 3 + ch];
      img[(y * OUT + x) * 3 + ch] = Math.round(s / (SS * SS));
    }
  }
}

// ---------- PNG encode ----------
const crcTable = new Int32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c;
}
function crc32(data: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < data.length; i++) c = crcTable[(c ^ data[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Uint8Array): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), Buffer.from(data)]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(OUT, 0);
ihdr.writeUInt32BE(OUT, 4);
ihdr[8] = 8; // bit depth
ihdr[9] = 2; // color type RGB
const raw = Buffer.alloc(OUT * (OUT * 3 + 1));
for (let y = 0; y < OUT; y++) {
  raw[y * (OUT * 3 + 1)] = 0; // filter: none
  raw.set(img.subarray(y * OUT * 3, (y + 1) * OUT * 3), y * (OUT * 3 + 1) + 1);
}
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk("IHDR", ihdr),
  chunk("IDAT", deflateSync(raw, { level: 9 })),
  chunk("IEND", new Uint8Array(0)),
]);

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.png"), png);
console.log(`wrote ${join(outDir, "entry.png")} ${png.length} bytes ${OUT}x${OUT}`);
