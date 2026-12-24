import cases from "./cases.json";
import type { Host, Program } from "./types";

// 3x3 model for the <M,U> group: every sticker is a position and a normal, and a
// move rotates the ones in its layer. Cases and algs come from the wiki's data.

type V = [number, number, number];
interface Sticker { p: V; n: V; face: string }

const FACES: [string, V][] = [
  ["U", [0, 1, 0]], ["D", [0, -1, 0]], ["F", [0, 0, 1]], ["B", [0, 0, -1]], ["R", [1, 0, 0]], ["L", [-1, 0, 0]],
];

function solved(): Sticker[] {
  const out: Sticker[] = [];
  for (const [face, n] of FACES)
    for (let x = -1; x <= 1; x++)
      for (let y = -1; y <= 1; y++)
        for (let z = -1; z <= 1; z++)
          if (x * n[0] + y * n[1] + z * n[2] === 1) out.push({ p: [x, y, z], n, face });
  return out;
}

const turnU = ([x, y, z]: V): V => [-z, y, x];
const turnM = ([x, y, z]: V): V => [x, -z, y];

function apply(cube: Sticker[], move: string): Sticker[] {
  const times = move.endsWith("2") ? 2 : move.endsWith("'") ? 3 : 1;
  const isU = move[0] === "U";
  const f = isU ? turnU : turnM;
  for (let i = 0; i < times; i++)
    cube = cube.map((s) => ((isU ? s.p[1] === 1 : s.p[0] === 0) ? { ...s, p: f(s.p), n: f(s.n) } : s));
  return cube;
}

const invert = (m: string) => (m.endsWith("2") ? m : m.endsWith("'") ? m[0] : m + "'");

export function zbroux(host: Host): Program {
  let index = 0;
  let moves: string[] = [];
  let step = 0;
  let cube = solved();
  let wait = 1.2;
  let auto = !host.reducedMotion;

  function load(i: number) {
    index = (i + cases.length) % cases.length;
    moves = cases[index].alg.split(" ");
    cube = moves.slice().reverse().map(invert).reduce(apply, solved());
    step = 0;
    wait = 1.2;
  }
  load(0);

  const forward = () => {
    if (step < moves.length) cube = apply(cube, moves[step++]);
  };

  return {
    key(k) {
      if (k === "enter" || k === "down") load(index + 1);
      if (k === "up") load(index - 1);
      if (k === "clear") load(index);
      if (k === "enter" || k === "clear") auto = !host.reducedMotion;
      if (k === "right") (auto = false), forward();
      if (k === "left" && step > 0) (auto = false), (cube = apply(cube, invert(moves[--step])));
    },
    tick(dt) {
      if (!auto) return;
      wait -= dt;
      if (wait > 0) return;
      if (step < moves.length) {
        forward();
        wait = step === moves.length ? 2.2 : 0.65;
      } else load(index + 1);
    },
    draw(s) {
      const at = new Map(cube.map((c) => [`${c.p}|${c.n}`, c.face]));
      const paint = (face: string | undefined, px: number, py: number, u: number, v: number) => {
        const fu = u % 1;
        const fv = v % 1;
        const edge = Math.min(fu, fv, 1 - fu, 1 - fv);
        if (edge < 0.07) return;
        const on =
          face === "U" ? edge < 0.17 : face === "F" ? true : face === "R" ? (px + py) % 2 === 0
          : face === "L" ? py % 3 === 0 : face === "B" ? px % 3 === 0 : px % 3 === 0 && py % 3 === 0;
        if (on) s.set(px, py);
      };
      // Isometric: a = +x (right-down), b = +z (left-down), c = down.
      const [cx, cy, ax, ay, ch] = [52, 15, 14, 7, 15];
      for (let py = 14; py < 106; py++)
        for (let px = 4; px < 100; px++) {
          const dx = (px - cx) / ax;
          const dy = (py - cy) / ay;
          const u = (dx + dy) / 2;
          const v = (dy - dx) / 2;
          if (u >= 0 && u < 3 && v >= 0 && v < 3) {
            paint(at.get(`${[Math.floor(u) - 1, 1, Math.floor(v) - 1]}|0,1,0`), px, py, u, v);
          } else if (px < cx) {
            const fu = dx + 3;
            const fv = (py - (cy + 3 * ay + fu * ay)) / ch;
            if (fu >= 0 && fv >= 0 && fv < 3)
              paint(at.get(`${[Math.floor(fu) - 1, 1 - Math.floor(fv), 1]}|0,0,1`), px, py, fu, fv);
          } else {
            const ru = dx;
            const rv = (py - (cy + 6 * ay - ru * ay)) / ch;
            if (ru < 3 && rv >= 0 && rv < 3)
              paint(at.get(`${[1, 1 - Math.floor(rv), 1 - Math.floor(ru)]}|1,0,0`), px, py, ru, rv);
          }
        }
      s.title("EODFDB", `case ${cases[index].id}`);
      const rows = Math.min(8, moves.length);
      moves.forEach((m, i) => {
        const x = 104 + Math.floor(i / rows) * 27;
        const y = 18 + (i % rows) * 11;
        const active = i === step - 1;
        if (active) s.rect(x - 2, y - 2, 17, 11);
        s.text(m, x, y, active ? 0 : 1);
      });
      s.hint("< > step   ENTER next case");
    },
  };
}
