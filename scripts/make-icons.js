// Generates a simple placeholder GOT7-themed icon (grass-green with a white baby-bird).
// Replace assets/icon.png with your own artwork before publishing.
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const SIZE = 1024;
const GREEN = [124, 179, 66];
const WHITE = [255, 255, 255];
const ORANGE = [251, 140, 0];

function crc32(buf) {
  let c;
  const table = crc32.table || (crc32.table = (() => {
    const t = [];
    for (let n = 0; n < 256; n++) {
      c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  })());
  c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = table[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

function encodePNG(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  // raw scanlines with filter byte 0
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0;
    rgba.copy(raw, y * (width * 4 + 1) + 1, y * width * 4, (y + 1) * width * 4);
  }
  const idat = zlib.deflateSync(raw);
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);
}

function makeIcon() {
  const buf = Buffer.alloc(SIZE * SIZE * 4);
  // fill green
  for (let i = 0; i < SIZE * SIZE; i++) {
    buf[i * 4] = GREEN[0];
    buf[i * 4 + 1] = GREEN[1];
    buf[i * 4 + 2] = GREEN[2];
    buf[i * 4 + 3] = 255;
  }
  const set = (x, y, c) => {
    if (x < 0 || y < 0 || x >= SIZE || y >= SIZE) return;
    const i = (y * SIZE + x) * 4;
    buf[i] = c[0]; buf[i + 1] = c[1]; buf[i + 2] = c[2]; buf[i + 3] = 255;
  };
  const cx = SIZE / 2, cy = SIZE / 2 + 40;
  const r = SIZE * 0.26;
  // body circle
  for (let y = -r; y <= r; y++) {
    for (let x = -r; x <= r; x++) {
      if (x * x + y * y <= r * r) set(Math.round(cx + x), Math.round(cy + y), WHITE);
    }
  }
  // head (smaller circle top-left)
  const hx = cx - r * 0.55, hy = cy - r * 0.7, hr = r * 0.55;
  for (let y = -hr; y <= hr; y++) {
    for (let x = -hr; x <= hr; x++) {
      if (x * x + y * y <= hr * hr) set(Math.round(hx + x), Math.round(hy + y), WHITE);
    }
  }
  // beak (orange triangle pointing right from head)
  for (let t = 0; t < r * 0.5; t++) {
    const bx = hx + hr + t;
    const half = (r * 0.5 - t) * 0.35;
    for (let yy = -half; yy <= half; yy++) set(Math.round(bx), Math.round(hy + yy), ORANGE);
  }
  // eye (small dark dot)
  const ex = hx, ey = hy - hr * 0.2;
  for (let y = -6; y <= 6; y++)
    for (let x = -6; x <= 6; x++)
      if (x * x + y * y <= 36) set(Math.round(ex + x), Math.round(ey + y), [40, 50, 35]);
  return encodePNG(SIZE, SIZE, buf);
}

const out = path.join(__dirname, '..', 'assets', 'icon.png');
fs.writeFileSync(out, makeIcon());
console.log('wrote', out);
