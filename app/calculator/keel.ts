import { H, W } from "./screen";
import type { Host, Program } from "./types";

// Asteroids on a pocket-sized archetype ECS. keel itself is Python and OpenGL;
// this borrows its shape: entities grouped by component set, systems that query.

type Entity = Record<string, any>;

class World {
  private archetypes = new Map<string, Entity[]>();

  spawn(e: Entity) {
    const key = Object.keys(e).sort().join("+");
    if (!this.archetypes.has(key)) this.archetypes.set(key, []);
    this.archetypes.get(key)!.push(e);
  }
  *query(...parts: string[]): Generator<Entity> {
    for (const [key, rows] of Array.from(this.archetypes)) {
      const has = key.split("+");
      if (parts.every((p) => has.includes(p))) yield* rows.slice();
    }
  }
  despawn(e: Entity) {
    this.archetypes.forEach((rows) => {
      const i = rows.indexOf(e);
      if (i >= 0) rows.splice(i, 1);
    });
  }
}

const TOP = 12;
const FLOOR = 106;
const wrap = (v: number, lo: number, hi: number) => (v < lo ? v + hi - lo : v >= hi ? v - hi + lo : v);

export function keel(host: Host): Program {
  let world: World;
  let ship: Entity;
  let score = 0;
  let playing = false;
  let over = false;
  let cooldown = 0;

  function rock(x: number, y: number, r: number) {
    const a = Math.random() * 6.28;
    const v = 6 + 60 / r;
    world.spawn({
      pos: { x, y },
      vel: { x: Math.cos(a) * v, y: Math.sin(a) * v },
      rock: { r, shape: Array.from({ length: 8 }, () => 0.7 + Math.random() * 0.45), a, spin: Math.random() - 0.5 },
    });
  }
  function wave() {
    for (let i = 0; i < 4; i++) rock(i % 2 ? 8 : W - 8, TOP + 10 + i * 22, 11);
  }
  function reset() {
    world = new World();
    ship = { pos: { x: W / 2, y: 58 }, vel: { x: 0, y: 0 }, ship: { a: -1.57 } };
    world.spawn(ship);
    score = 0;
    over = false;
    wave();
  }
  function fire() {
    if (cooldown > 0) return;
    cooldown = 0.22;
    const { a } = ship.ship;
    world.spawn({
      pos: { x: ship.pos.x + Math.cos(a) * 6, y: ship.pos.y + Math.sin(a) * 6 },
      vel: { x: Math.cos(a) * 110, y: Math.sin(a) * 110 },
      shot: { life: 0.9 },
    });
  }
  reset();

  return {
    key(k) {
      if (!["left", "right", "up", "enter", "clear"].includes(k)) return;
      if (!playing || over || k === "clear") {
        playing = true;
        reset();
      } else if (k === "enter") fire();
    },
    tick(dt, held) {
      if (over || (host.reducedMotion && !playing)) return;
      cooldown -= dt;
      const s = ship.ship;
      if (playing) {
        if (held.has("left")) s.a -= 4 * dt;
        if (held.has("right")) s.a += 4 * dt;
        if (held.has("up")) {
          ship.vel.x += Math.cos(s.a) * 60 * dt;
          ship.vel.y += Math.sin(s.a) * 60 * dt;
        }
        if (held.has("enter")) fire();
      } else {
        // Attract mode: aim at the nearest rock and shoot.
        let best: Entity | null = null;
        let bd = 1e9;
        for (const e of world.query("rock", "pos")) {
          const d = Math.hypot(e.pos.x - ship.pos.x, e.pos.y - ship.pos.y);
          if (d < bd) (bd = d), (best = e);
        }
        if (best) {
          const want = Math.atan2(best.pos.y + best.vel.y * 0.4 - ship.pos.y, best.pos.x + best.vel.x * 0.4 - ship.pos.x);
          const diff = Math.atan2(Math.sin(want - s.a), Math.cos(want - s.a));
          s.a += Math.max(-3 * dt, Math.min(3 * dt, diff));
          if (Math.abs(diff) < 0.1) fire();
        }
      }
      for (const e of world.query("pos", "vel")) {
        e.pos.x = wrap(e.pos.x + e.vel.x * dt, 0, W);
        e.pos.y = wrap(e.pos.y + e.vel.y * dt, TOP, FLOOR);
      }
      for (const e of world.query("shot")) if ((e.shot.life -= dt) < 0) world.despawn(e);
      for (const e of world.query("rock")) {
        e.rock.a += e.rock.spin * dt;
        for (const b of world.query("shot")) {
          if (Math.hypot(b.pos.x - e.pos.x, b.pos.y - e.pos.y) > e.rock.r) continue;
          world.despawn(b);
          world.despawn(e);
          score += Math.round(110 / e.rock.r);
          if (e.rock.r > 5) for (let i = 0; i < 2; i++) rock(e.pos.x, e.pos.y, e.rock.r * 0.6);
          break;
        }
        if (Math.hypot(ship.pos.x - e.pos.x, ship.pos.y - e.pos.y) < e.rock.r + 2) {
          if (playing) over = true;
          else reset();
          return;
        }
      }
      if (world.query("rock").next().done) wave();
    },
    draw(s) {
      for (const e of world.query("rock")) {
        const p = e.rock.shape.map((m: number, i: number) => {
          const a = e.rock.a + (i / 8) * 6.283;
          return [e.pos.x + Math.cos(a) * m * e.rock.r, e.pos.y + Math.sin(a) * m * e.rock.r];
        });
        p.forEach((q: number[], i: number) => s.line(q[0], q[1], p[(i + 1) % 8][0], p[(i + 1) % 8][1]));
      }
      for (const e of world.query("shot")) s.rect(e.pos.x, e.pos.y, 2, 2);
      const { x, y } = ship.pos;
      const at = (d: number, r: number) => [x + Math.cos(ship.ship.a + d) * r, y + Math.sin(ship.ship.a + d) * r];
      const [n, l, r] = [at(0, 6), at(2.5, 5), at(-2.5, 5)];
      s.line(n[0], n[1], l[0], l[1]);
      s.line(n[0], n[1], r[0], r[1]);
      s.line(l[0], l[1], r[0], r[1]);
      s.rect(0, FLOOR, W, H - FLOOR, 0);
      s.title("keel: asteroids", String(score));
      if (over) {
        s.rect(28, 46, 104, 25, 0);
        s.box(28, 46, 104, 25);
        s.text("you got hit", 47, 50);
        s.text("ENTER restarts", 38, 60);
      }
      s.hint(playing ? "< ^ > fly     ENTER fire" : "demo mode. ENTER to play");
    },
  };
}
