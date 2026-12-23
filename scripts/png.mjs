// Draws circles into a PNG image, without dependencies: the command works wherever Node does.
import { crc32, deflateSync } from "node:zlib";

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

export class Image {
  constructor(width, height, background) {
    this.width = width;
    this.height = height;
    this.data = new Uint8Array(width * height * 3);
    const [r, g, b] = rgb(background);
    for (let i = 0; i < this.data.length; i += 3) this.data.set([r, g, b], i);
  }

  circle(cx, cy, radius, color, opacity = 1) {
    const ink = rgb(color);
    const range = (center, limit) => [Math.max(0, Math.floor(center - radius - 1)), Math.min(limit - 1, Math.ceil(center + radius + 1))];
    const [x0, x1] = range(cx, this.width), [y0, y1] = range(cy, this.height);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      // The edge blends over one pixel, otherwise small dots look square.
      const cover = Math.min(1, Math.max(0, radius + 0.5 - Math.hypot(x + 0.5 - cx, y + 0.5 - cy))) * opacity;
      if (!cover) continue;
      const i = (y * this.width + x) * 3;
      for (let c = 0; c < 3; c++) this.data[i + c] = Math.round(this.data[i + c] * (1 - cover) + ink[c] * cover);
    }
  }

  png() {
    const chunk = (type, body) => {
      const out = Buffer.alloc(12 + body.length);
      out.writeUInt32BE(body.length, 0);
      out.write(type, 4, "latin1");
      body.copy(out, 8);
      out.writeUInt32BE(crc32(out.subarray(4, 8 + body.length)), 8 + body.length);
      return out;
    };
    const header = Buffer.alloc(13);
    header.writeUInt32BE(this.width, 0);
    header.writeUInt32BE(this.height, 4);
    header.set([8, 2, 0, 0, 0], 8);
    const line = this.width * 3;
    const raw = Buffer.alloc((line + 1) * this.height);
    for (let y = 0; y < this.height; y++) raw.set(this.data.subarray(y * line, (y + 1) * line), y * (line + 1) + 1);
    return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", header), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
  }
}
