// 160x120 two-tone framebuffer with a 5x7 bitmap font. Everything the
// calculator shows goes through here.

const FONT =
  "0000000000" + "00005F0000" + "0007000700" + "147F147F14" + "242A7F2A12" + "2313086462" + "3649562050" + "0008070300" +
  "001C224100" + "0041221C00" + "2A1C7F1C2A" + "08083E0808" + "0080703000" + "0808080808" + "0000606000" + "2010080402" +
  "3E5149453E" + "00427F4000" + "7249494946" + "2141494D33" + "1814127F10" + "2745454539" + "3C4A494931" + "4121110907" +
  "3649494936" + "464949291E" + "0000140000" + "0040340000" + "0008142241" + "1414141414" + "0041221408" + "0201590906" +
  "3E415D594E" + "7C1211127C" + "7F49494936" + "3E41414122" + "7F4141413E" + "7F49494941" + "7F09090901" + "3E41415173" +
  "7F0808087F" + "00417F4100" + "2040413F01" + "7F08142241" + "7F40404040" + "7F021C027F" + "7F0408107F" + "3E4141413E" +
  "7F09090906" + "3E4151215E" + "7F09192946" + "2649494932" + "03017F0103" + "3F4040403F" + "1F2040201F" + "3F4038403F" +
  "6314081463" + "0304780403" + "6159494D43" + "007F414141" + "0204081020" + "004141417F" + "0402010204" + "4040404040" +
  "0003070800" + "2054547840" + "7F28444438" + "3844444428" + "384444287F" + "3854545418" + "00087E0902" + "18A4A49C78" +
  "7F08040478" + "00447D4000" + "2040403D00" + "7F10284400" + "00417F4000" + "7C04780478" + "7C08040478" + "3844444438" +
  "FC18242418" + "18242418FC" + "7C08040408" + "4854545424" + "04043F4424" + "3C4040207C" + "1C2040201C" + "3C4030403C" +
  "4428102844" + "4C9090907C" + "4464544C44" + "0008364100" + "0000770000" + "0041360800" + "0201020402";

export const W = 160;
export const H = 120;

const INK = [22, 32, 26];
const PAPER = [186, 200, 164];

export class Screen {
  px = new Uint8Array(W * H);
  private img: ImageData;

  constructor(private ctx: CanvasRenderingContext2D) {
    this.img = ctx.createImageData(W, H);
  }

  clear() {
    this.px.fill(0);
  }

  set(x: number, y: number, v = 1) {
    x |= 0;
    y |= 0;
    if (x >= 0 && y >= 0 && x < W && y < H) this.px[y * W + x] = v;
  }

  rect(x: number, y: number, w: number, h: number, v = 1) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, v);
  }

  box(x: number, y: number, w: number, h: number) {
    this.rect(x, y, w, 1);
    this.rect(x, y + h - 1, w, 1);
    this.rect(x, y, 1, h);
    this.rect(x + w - 1, y, 1, h);
  }

  line(x0: number, y0: number, x1: number, y1: number) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++)
      this.set(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n));
  }

  text(s: string, x: number, y: number, v = 1, scale = 1) {
    for (const ch of s) {
      const c = ch.charCodeAt(0) - 32;
      if (c < 0 || c > 94) {
        // Anything outside printable ASCII shows up as a checkered block.
        for (let i = 0; i < 5 * scale; i++)
          for (let j = 0; j < 7 * scale; j++) if ((i + j) & 1) this.set(x + i, y + j, v);
      } else {
        for (let i = 0; i < 5; i++) {
          const col = parseInt(FONT.substr(c * 10 + i * 2, 2), 16);
          for (let j = 0; j < 8; j++)
            if ((col >> j) & 1) this.rect(x + i * scale, y + j * scale, scale, scale, v);
        }
      }
      x += 6 * scale;
    }
  }

  right(s: string, y: number, v = 1, scale = 1) {
    this.text(s, W - 3 - s.length * 6 * scale, y, v, scale);
  }

  title(left: string, right = "") {
    this.rect(0, 0, W, 11);
    this.text(left, 3, 2, 0);
    if (right) this.right(right, 2, 0);
  }

  hint(s: string) {
    for (let x = 0; x < W; x += 2) this.set(x, 107);
    this.text(s, 3, 111);
  }

  flush() {
    const d = this.img.data;
    for (let i = 0; i < this.px.length; i++) {
      const c = this.px[i] ? INK : PAPER;
      d[i * 4] = c[0];
      d[i * 4 + 1] = c[1];
      d[i * 4 + 2] = c[2];
      d[i * 4 + 3] = 255;
    }
    this.ctx.putImageData(this.img, 0, 0);
  }
}
