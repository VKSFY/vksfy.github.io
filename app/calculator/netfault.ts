import type { Screen } from "./screen";
import type { Program } from "./types";
import { chunks, restore } from "./page-text";

// Port of netfault's per-chunk pipeline (src/fault.rs): latency, then drop,
// then corrupt, in that order, with the same seed derivation. The RNG behind it
// is mulberry32 rather than Rust's StdRng, so a seed gives a repeatable run here
// but not the same run you'd get from the Rust binary.

const MASK = (BigInt(1) << BigInt(64)) - BigInt(1);
const mul = (a: bigint, b: string) => (a * BigInt(b)) & MASK;

export function deriveSeed(master: number, conn: number, dir: number): number {
  let x = BigInt(master) ^ mul(BigInt(conn), "0x9E3779B97F4A7C15") ^ mul(BigInt(dir), "0xBF58476D1CE4E5B9");
  x = mul(x ^ (x >> BigInt(30)), "0xBF58476D1CE4E5B9");
  x = mul(x ^ (x >> BigInt(27)), "0x94D049BB133111EB");
  return Number((x ^ (x >> BigInt(31))) & BigInt(0xffffffff));
}

export function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function flipBits(text: string, bits: number, rand: () => number): string {
  const bytes = new TextEncoder().encode(text);
  const total = bytes.length * 8;
  const picked = new Set<number>(); // without replacement: exactly `bits` flips
  while (picked.size < Math.min(bits, total)) picked.add(Math.floor(rand() * total));
  picked.forEach((i) => (bytes[i >> 3] ^= 1 << (i & 7)));
  return Array.from(bytes, (b) =>
    b < 32 || b === 127 ? "\u2592" : b > 127 && b < 160 ? "\u2593" : String.fromCharCode(b)
  ).join("");
}

const FIELDS = [
  { key: "latency", unit: "ms", step: 10, max: 100 },
  { key: "drop", unit: "%", step: 5, max: 100 },
  { key: "corrupt", unit: "%", step: 5, max: 100 },
  { key: "bits", unit: "", step: 1, max: 32 },
  { key: "seed", unit: "", step: 1, max: 999 },
] as const;

export function netfault(): Program {
  const cfg = { latency: 10, drop: 10, corrupt: 40, bits: 4, seed: 256 };
  let row = 0;
  let run = 0;
  let stat = { sent: 0, total: 0, dropped: 0, corrupted: 0 };

  async function send() {
    const id = ++run;
    restore();
    const list = chunks();
    const rand = rng(deriveSeed(cfg.seed, 1, 0));
    stat = { sent: 0, total: list.length, dropped: 0, corrupted: 0 };
    for (const c of list) {
      const wait = cfg.latency ? cfg.latency + rand() * cfg.latency : 0;
      if (wait) await new Promise((r) => setTimeout(r, wait));
      if (id !== run) return;
      if (rand() < cfg.drop / 100) {
        stat.dropped++;
        c.node.data = c.original.replace(/\S/g, "\u00b7");
      } else if (rand() < cfg.corrupt / 100) {
        stat.corrupted++;
        c.node.data = flipBits(c.original, cfg.bits, rand);
      }
      stat.sent++;
    }
  }

  return {
    key(k) {
      if (k === "up") row = (row + FIELDS.length - 1) % FIELDS.length;
      if (k === "down") row = (row + 1) % FIELDS.length;
      if (k === "left" || k === "right") {
        const f = FIELDS[row];
        const v = cfg[f.key] + (k === "left" ? -f.step : f.step);
        cfg[f.key] = Math.min(f.max, Math.max(0, v));
      }
      if (k === "enter") send();
      if (k === "clear") {
        run++;
        restore();
        stat = { sent: 0, total: 0, dropped: 0, corrupted: 0 };
      }
    },
    draw(s: Screen) {
      s.title("netfault", "this page");
      FIELDS.forEach((f, i) => {
        const y = 16 + i * 11;
        if (i === row) s.rect(0, y - 2, 104, 11);
        s.text(f.key, 4, y, i === row ? 0 : 1);
        const v = `${cfg[f.key]}${f.unit}`;
        s.text(v, 100 - v.length * 6, y, i === row ? 0 : 1);
      });
      if (row >= 0) s.text("< >", 116, 16 + row * 11);
      s.box(3, 74, 154, 7);
      if (stat.total) s.rect(5, 76, Math.round((150 * stat.sent) / stat.total), 3);
      s.text(stat.total ? `${stat.sent}/${stat.total} chunks` : "nothing sent yet", 3, 85);
      if (stat.total) s.text(`${stat.dropped} dropped ${stat.corrupted} corrupt`, 3, 95);
      s.hint("ENTER send   CLEAR repair");
    },
    stop() {
      // Leave finished damage on the page; venvsnap can find and fix it.
      run++;
    },
  };
}
