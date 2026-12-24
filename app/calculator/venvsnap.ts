import type { Program } from "./types";
import { chunks, restore, sha256 } from "./page-text";
import { flipBits } from "./netfault";

// Same idea as venvsnap: lock by sha256, verify against the lock, restore from
// a cache without touching the network. Here the packages are bits of this page.

export function venvsnap(): Program {
  let lock: string[] = [];
  let now: string[] = [];
  let cur = 0;
  let alive = true;
  let failed = false;
  let timer = 0;

  async function verify() {
    try {
      const list = chunks();
      if (!lock.length) lock = await Promise.all(list.map((c) => sha256(c.original)));
      now = await Promise.all(list.map((c) => sha256(c.node.data)));
    } catch {
      failed = true;
    }
    if (alive) timer = window.setTimeout(verify, 400);
  }
  verify();

  return {
    key(k) {
      const n = chunks().length;
      const move = { left: -1, right: 1, up: -18, down: 18 }[k];
      if (move) cur = Math.min(n - 1, Math.max(0, cur + move));
      if (k === "clear") {
        for (let i = 0; i < 6; i++) {
          const c = chunks()[Math.floor(Math.random() * n)];
          c.node.data = flipBits(c.original, 6, Math.random);
        }
      }
      if (k === "enter") restore();
    },
    draw(s) {
      const drift = now.filter((h, i) => h !== lock[i]).length;
      s.title("venvsnap verify", now.length ? (drift ? `${drift} drift` : "ok") : "");
      if (failed) return s.text("needs https for sha256", 3, 20);
      if (!now.length) return s.text("hashing...", 3, 20);
      now.forEach((h, i) => {
        const x = 8 + (i % 18) * 8;
        const y = 17 + Math.floor(i / 18) * 8;
        if (h === lock[i]) s.rect(x + 1, y + 1, 4, 4);
        else {
          s.line(x, y, x + 5, y + 5);
          s.line(x + 5, y, x, y + 5);
        }
        if (i === cur) s.box(x - 1, y - 1, 8, 8);
      });
      const text = (chunks()[cur]?.node.data ?? "").trim().replace(/\s+/g, " ");
      s.text(text.length > 25 ? text.slice(0, 23) + ".." : text, 3, 76);
      s.text(`lock ${lock[cur]?.slice(0, 20)}`, 3, 86);
      s.text(`now  ${now[cur]?.slice(0, 20)}`, 3, 96);
      s.hint("CLEAR break  ENTER restore");
    },
    stop() {
      alive = false;
      clearTimeout(timer);
    },
  };
}
