import { rng } from "./netfault";
import { chunks } from "./page-text";
import type { Host, Program, ProgramId } from "./types";

export const PROGRAMS: { id: ProgramId; name: string }[] = [
  { id: "netfault", name: "netfault" },
  { id: "keel", name: "keel" },
  { id: "vigil", name: "vigil" },
  { id: "zbroux", name: "ZBRoux wiki" },
  { id: "venvsnap", name: "venvsnap" },
  { id: "recon", name: "reconciliation" },
  { id: "entropy", name: "ENTROPY" },
  { id: "calc", name: "just a calculator" },
];

export function menu(host: Host): Program {
  let row = 0;
  return {
    key(k) {
      if (k === "up") row = (row + PROGRAMS.length - 1) % PROGRAMS.length;
      if (k === "down") row = (row + 1) % PROGRAMS.length;
      if (k === "enter") host.launch(PROGRAMS[row].id);
      if (/^[1-8]$/.test(k)) host.launch(PROGRAMS[+k - 1].id);
    },
    draw(s) {
      s.title("PROGRAMS");
      PROGRAMS.forEach((p, i) => {
        const y = 16 + i * 11;
        if (i === row) s.rect(0, y - 2, 160, 11);
        s.text(`${i + 1}:${p.name}`, 4, y, i === row ? 0 : 1);
      });
      s.hint("arrows + ENTER, or 1-8");
    },
  };
}

// ---------------------------------------------------------------- vigil
// Byte histogram and entropy, two of the EMBER features the real classifier
// reads. The model isn't here, so there's no verdict.

export function vigil(host: Host): Program {
  let name = "this page's text";
  let size = 0;
  let pe = false;
  let entropy = 0;
  let hist = new Float64Array(256);

  function read(bytes: Uint8Array) {
    hist = new Float64Array(256);
    bytes.forEach((b) => hist[b]++);
    size = bytes.length;
    pe = bytes[0] === 0x4d && bytes[1] === 0x5a;
    entropy = 0;
    hist.forEach((n) => {
      if (n) entropy -= (n / size) * Math.log2(n / size);
    });
  }
  read(new TextEncoder().encode(chunks().map((c) => c.original).join("\n")));

  return {
    async key(k) {
      if (k !== "enter") return;
      const file = await host.pickFile();
      if (!file) return;
      const cap = 8 << 20;
      const bytes = new Uint8Array(await file.slice(0, cap).arrayBuffer());
      if (!bytes.length) return;
      name = file.name;
      read(bytes);
      size = file.size;
    },
    draw(s) {
      s.title("vigil: features");
      s.text(name.length > 25 ? name.slice(0, 22) + "..." : name, 3, 15);
      s.text(`${size.toLocaleString("en-US")} bytes`, 3, 25);
      s.right(pe ? "MZ header" : "not a PE", 25);
      const max = Math.log1p(Math.max(...Array.from(hist)));
      for (let i = 0; i < 128; i++) {
        const v = max ? Math.log1p(Math.max(hist[i * 2], hist[i * 2 + 1])) / max : 0;
        const h = Math.round(v * 42);
        s.rect(16 + i, 80 - h, 1, h);
      }
      s.rect(16, 80, 128, 1);
      s.text("00", 16, 83);
      s.text("ff", 132, 83);
      s.text(`entropy ${entropy.toFixed(3)} of 8`, 3, 95);
      s.hint("ENTER open a file");
    },
  };
}

// ---------------------------------------------------------------- recon
// Port of to_float / normalize_phone from recon_engine/utils.py.

const OCR: Record<string, string> = { O: "0", o: "0", I: "1", l: "1", "|": "1", S: "5", B: "8" };
const ocr = (s: string) => s.replace(/[OoIl|SB]/g, (c) => OCR[c]);

export function toFloat(value: string): number | null {
  let raw = ocr(value.replace(/\s/g, "").replace(/usd|eur|gbp|cad|aud|inr|jpy/gi, "")).replace(/[^0-9.,\-]/g, "");
  const commas = raw.split(",").length - 1;
  const dots = raw.split(".").length - 1;
  if (commas && dots) {
    // Whichever separator comes last is the decimal point.
    const european = raw.lastIndexOf(",") > raw.lastIndexOf(".");
    if ((european ? commas : dots) > 1) return null;
    raw = european ? raw.replace(/\./g, "").replace(",", ".") : raw.replace(/,/g, "");
  } else if (commas === 1) {
    const [l, r] = raw.split(",");
    raw = r.length === 3 && !["", "0"].includes(l.replace("-", "")) ? l + r : `${l}.${r}`;
  } else if (commas) {
    raw = raw.replace(/,/g, "");
  } else if (dots > 1) {
    if (!/^-?\d{1,3}(\.\d{3})+$/.test(raw)) return null;
    raw = raw.replace(/\./g, "");
  }
  return /\d/.test(raw) && !isNaN(+raw) ? +raw : null;
}

const SAMPLES: { from: string; raw: string; kind: "money" | "phone"; why?: [string, string] }[] = [
  { from: "finance.xlsx", raw: "$1,25O.0O", kind: "money" },
  { from: "invoice.pdf", raw: "55O-l23-4S67", kind: "phone" },
  { from: "crm.csv", raw: "1,234", kind: "money", why: ["3 digits after the comma,", "so it's a thousands mark"] },
  { from: "berlin.csv", raw: "1.234,56 EUR", kind: "money", why: ["the last mark is always", "the decimal point"] },
  { from: "api.json", raw: "89,9O EUR", kind: "money" },
  { from: "scan.pdf", raw: "l (7I8) 555-OlBB", kind: "phone" },
];

export function recon(host: Host): Program {
  let i = 0;
  let t = 0;
  return {
    key(k) {
      const d = k === "left" || k === "up" ? -1 : k === "right" || k === "down" || k === "enter" ? 1 : 0;
      if (!d) return;
      i = (i + d + SAMPLES.length) % SAMPLES.length;
      t = 0;
    },
    tick(dt) {
      t += host.reducedMotion ? 9 : dt;
    },
    draw(s) {
      const { from, raw, kind, why } = SAMPLES[i];
      s.title("reconcile", `${i + 1}/${SAMPLES.length}`);
      s.text(`${from} says`, 3, 16);
      const scale = raw.length > 13 ? 1 : 2;
      const w = 6 * scale;
      const x0 = 4;
      const bare = kind === "money" ? raw.replace(/[A-Z]{3}$/, "") : raw;
      Array.from(raw).forEach((ch, n) => {
        const hit = n < bare.length && ch in OCR;
        if (hit && t > 0.7) s.rect(x0 + n * w - 1, 28, w, 8 * scale + 1);
        s.text(ch, x0 + n * w, 30, hit && t > 0.7 ? 0 : 1, scale);
      });
      if (t > 1.5) {
        const fixes = Array.from(bare).filter((c) => c in OCR);
        s.text(why ? why[0] : "letters that are digits:", 3, 51);
        s.text(
          why ? why[1] : Array.from(new Set(fixes)).map((c) => `${c}=${OCR[c]}`).join("  "),
          3, 61
        );
      }
      if (t > 2.3) {
        let out: string;
        if (kind === "money") out = (toFloat(raw) ?? 0).toFixed(2);
        else {
          out = ocr(raw).replace(/\D+/g, "");
          if (out.length === 11 && out[0] === "1") out = out.slice(1);
        }
        s.rect(0, 75, 160, 24);
        s.text(out, 4, 80, 0, 2);
      }
      s.hint("ENTER next record");
    },
  };
}

// ---------------------------------------------------------------- entropy
// Follows the dialogue contract in ENTROPY's source: no exclamation marks, no
// caps, no threats. It only mentions things you actually did.

const PHASES = ["STABILITY", "INCONSISTENCY", "AWARENESS", "CORRUPTION", "COLLAPSE"];
const seen = { start: 0, left: 0, keys: 0, bottom: false };

export function watchVisitor() {
  if (seen.start) return;
  seen.start = Date.now();
  document.addEventListener("visibilitychange", () => document.hidden && seen.left++);
  addEventListener("scroll", () => {
    if (innerHeight + scrollY > document.body.scrollHeight - 80) seen.bottom = true;
  }, { passive: true });
}
export const countKey = () => void seen.keys++;

export function entropy(): Program {
  let phase = 0;
  let t = 0;
  let frame = 0;
  const secs = () => Math.round((Date.now() - seen.start) / 1000);
  const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const say = (): string[] => {
    switch (phase) {
      case 0:
        return ["session restored.", "all systems nominal.", "", "you are the only user."];
      case 1:
        return ["session restored.", "", `uptime: ${plural(secs(), "second")}.`, `keys pressed: ${seen.keys}.`, "", "there are two users."];
      case 2:
        return [
          seen.left ? `you left ${plural(seen.left, "time")}.` : "you have not looked away.",
          seen.left ? "the shell stayed open." : "that is noted.",
          "",
          seen.bottom ? "you went to the bottom" : "you have not reached",
          seen.bottom ? "and came back up." : "the bottom of the page.",
        ];
      case 3:
        return [
          `it is ${new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).toLowerCase()}`,
          "where you are.", "", "it is always this time", "in here.",
        ];
      default:
        return ["the last user also", "pressed enter.", "", `they stayed ${plural(secs() + 1, "second")}.`];
    }
  };
  return {
    key(k) {
      if (k === "enter") (phase = (phase + 1) % 5), (t = 0);
      if (k === "clear") (phase = 0), (t = 0);
    },
    tick(dt) {
      t += dt;
      frame += dt * 3;
    },
    draw(s) {
      s.title("ENTROPY", PHASES[phase].toLowerCase());
      let budget = Math.floor(t * 28);
      const noise = rng(Math.floor(frame) + phase * 1000);
      const intensity = [0, 0, 0.02, 0.07, 0.14][phase];
      say().forEach((line, i) => {
        const shown = Array.from(line.slice(0, Math.max(0, budget)))
          .map((c) => (c !== " " && noise() < intensity ? "\u2592" : c)).join("");
        budget -= line.length;
        s.text(shown, 5, 20 + i * 12);
      });
      if (budget >= 0) s.rect(5, 96, 5, 7, Math.floor(t * 2) % 2);
      if (phase > 2) for (let y = 12; y < 106; y++) if (noise() < 0.03) s.rect(0, y, 160, 1, 0);
      s.hint(phase === 4 ? "ENTER start over" : "ENTER continue");
    },
  };
}

// ---------------------------------------------------------------- calc

const FACTS = [
  "Wrote my first antivirus before I could drive.",
  "Spent a whole week just learning how Postgres handles MVCC. No project came out of it. Still worth it.",
  "The game engine has full audio support. I still don't know why I did that.",
  "Ask me about compilers. I dare you.",
];

/** Recursive descent over + - * / and parentheses. Throws on bad syntax. */
export function evaluate(src: string): number {
  let i = 0;
  const atom = (): number => {
    if (src[i] === "-") return i++, -atom();
    if (src[i] === "(") {
      i++;
      const v = sum();
      if (src[i] === ")") i++;
      return v;
    }
    const m = /^(\d+\.?\d*|\.\d+)/.exec(src.slice(i));
    if (!m) throw new SyntaxError("syntax");
    i += m[0].length;
    return +m[0];
  };
  const product = (): number => {
    let v = atom();
    while (i < src.length && (src[i] === "*" || src[i] === "/" || src[i] === "(")) {
      if (src[i] === "/") i++, (v /= atom());
      else {
        if (src[i] === "*") i++;
        v *= atom();
      }
    }
    return v;
  };
  const sum = (): number => {
    let v = product();
    while (src[i] === "+" || src[i] === "-") v = src[i++] === "+" ? v + product() : v - product();
    return v;
  };
  const v = sum();
  if (i < src.length) throw new SyntaxError("syntax");
  return v;
}

export function calc(): Program {
  let lines: { s: string; right?: boolean }[] = [];
  let input = "";
  let ans = "";
  let fact = 0;
  let t = 0;
  return {
    key(k) {
      t = 0;
      if (/^[0-9.+\-*/()]$/.test(k)) {
        if (!input && ans && /[+\-*/]/.test(k)) input = ans;
        if (input.length < 24) input += k;
      } else if (k === "del") input = input.slice(0, -1);
      else if (k === "clear") input ? (input = "") : (lines = []);
      else if (k === "enter" && input) {
        lines.push({ s: input });
        if (input === "84") {
          let row = "";
          for (const w of FACTS[fact++ % FACTS.length].split(" ")) {
            if ((row + w).length > 25) lines.push({ s: row }), (row = "");
            row += w + " ";
          }
          lines.push({ s: row });
          ans = "84";
        } else {
          try {
            const v = evaluate(input);
            ans = Number.isFinite(v) ? String(+v.toPrecision(10)) : "";
            lines.push({ s: ans || "divide by zero", right: true });
          } catch {
            lines.push({ s: "check the brackets", right: true });
          }
        }
        input = "";
      }
    },
    tick(dt) {
      t += dt;
    },
    draw(s) {
      s.title("calculator");
      const view = [...lines, { s: input }].slice(-9) as typeof lines;
      view.forEach((l, i) => (l.right ? s.right(l.s, 16 + i * 10) : s.text(l.s, 3, 16 + i * 10)));
      if (Math.floor(t * 2) % 2 === 0) s.rect(3 + input.length * 6, 16 + (view.length - 1) * 10, 5, 7);
      s.hint("MENU for programs");
    },
  };
}
