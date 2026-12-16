/*
 * 生成 tabBar 线性图标（PNG，81x81），无外部依赖。
 * 用 zlib 手写 PNG：IHDR + IDAT + IEND。
 * 图标为 2px 描边的简约几何图形，灰色 / 品牌红两态。
 */
const fs = require('fs');
const zlib = require('zlib');
const path = require('path');

const SIZE = 81;
const OUT = path.join(__dirname, '..', 'src', 'static', 'tab');
fs.mkdirSync(OUT, { recursive: true });

const GRAY = [154, 160, 166, 255];
const RED = [225, 37, 27, 255];
const CLEAR = [0, 0, 0, 0];

function blank() {
  const px = [];
  for (let y = 0; y < SIZE; y++) px.push(new Array(SIZE).fill(null));
  return px;
}

function set(px, x, y, color, w = 2) {
  for (let dy = 0; dy < w; dy++)
    for (let dx = 0; dx < w; dx++) {
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && nx < SIZE && ny >= 0 && ny < SIZE) px[ny][nx] = color;
    }
}

function line(px, x1, y1, x2, y2, color, w = 3) {
  const dx = Math.abs(x2 - x1), dy = Math.abs(y2 - y1);
  const sx = x1 < x2 ? 1 : -1, sy = y1 < y2 ? 1 : -1;
  let err = dx - dy, x = x1, y = y1;
  for (;;) {
    set(px, x, y, color, w);
    if (x === x2 && y === y2) break;
    const e2 = 2 * err;
    if (e2 > -dy) { err -= dy; x += sx; }
    if (e2 < dx) { err += dx; y += sy; }
  }
}

function rectStroke(px, x, y, w, h, color, t = 3) {
  line(px, x, y, x + w, y, color, t);
  line(px, x, y + h, x + w, y + h, color, t);
  line(px, x, y, x, y + h, color, t);
  line(px, x + w, y, x + w, y + h, color, t);
}

function circleStroke(px, cx, cy, r, color, t = 3) {
  for (let a = 0; a < 360; a += 2) {
    const rad = (a * Math.PI) / 180;
    set(px, Math.round(cx + r * Math.cos(rad)), Math.round(cy + r * Math.sin(rad)), color, t);
  }
}

function fillCircle(px, cx, cy, r, color) {
  for (let y = cy - r; y <= cy + r; y++)
    for (let x = cx - r; x <= cx + r; x++)
      if ((x - cx) ** 2 + (y - cy) ** 2 <= r ** 2) set(px, x, y, color, 1);
}

function drawHome(px, c) {
  line(px, 12, 40, 40, 14, c);
  line(px, 40, 14, 68, 40, c);
  line(px, 18, 36, 18, 68, c);
  line(px, 62, 36, 62, 68, c);
  line(px, 18, 68, 62, 68, c);
  rectStroke(px, 33, 50, 14, 18, c, 3);
}

function drawCategory(px, c) {
  rectStroke(px, 12, 12, 25, 25, c);
  rectStroke(px, 44, 12, 25, 25, c);
  rectStroke(px, 12, 44, 25, 25, c);
  rectStroke(px, 44, 44, 25, 25, c);
}

function drawCart(px, c) {
  line(px, 10, 18, 22, 18, c);
  line(px, 22, 18, 30, 58, c);
  line(px, 30, 58, 68, 58, c);
  line(px, 68, 58, 74, 28, c);
  line(px, 22, 28, 72, 28, c);
  circleStroke(px, 34, 68, 6, c, 3);
  circleStroke(px, 62, 68, 6, c, 3);
}

function drawProfile(px, c) {
  fillCircle(px, 40, 28, 13, c);
  // 肩部半圆
  for (let a = 180; a <= 360; a += 2) {
    const rad = (a * Math.PI) / 180;
    set(px, Math.round(40 + 24 * Math.cos(rad)), Math.round(70 + 24 * Math.sin(rad)), c, 3);
  }
}

const ICONS = [
  ['home', drawHome],
  ['category', drawCategory],
  ['cart', drawCart],
  ['profile', drawProfile],
];

function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const t = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([t, data])));
  return Buffer.concat([len, t, data, crc]);
}

function png(px, file) {
  const raw = Buffer.alloc((SIZE * 4 + 1) * SIZE);
  let o = 0;
  for (let y = 0; y < SIZE; y++) {
    raw[o++] = 0; // filter none
    for (let x = 0; x < SIZE; x++) {
      const p = px[y][x] || CLEAR;
      raw[o++] = p[0]; raw[o++] = p[1]; raw[o++] = p[2]; raw[o++] = p[3];
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(SIZE, 0); ihdr.writeUInt32BE(SIZE, 4);
  ihdr[8] = 8; ihdr[9] = 6; // 8-bit RGBA
  const buf = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
  fs.writeFileSync(file, buf);
}

for (const [name, draw] of ICONS) {
  for (const [suffix, color] of [['', GRAY], ['-active', RED]]) {
    const px = blank();
    draw(px, color);
    png(px, path.join(OUT, `${name}${suffix}.png`));
  }
}
console.log('Generated 8 tab icons in', OUT);
