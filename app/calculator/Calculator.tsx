"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Screen, W, H } from "./screen";
import type { Host, Program, ProgramId } from "./types";
import { restore } from "./page-text";
import { netfault } from "./netfault";
import { venvsnap } from "./venvsnap";
import { keel } from "./keel";
import { zbroux } from "./zbroux";
import { calc, countKey, entropy, menu, recon, vigil, watchVisitor } from "./small";

const LOAD: Record<ProgramId, (host: Host) => Program> = {
  menu, netfault, keel, vigil, zbroux, venvsnap, recon, entropy, calc,
};

const PAD: [string, string, string?][] = [
  ["7", "7"], ["8", "8"], ["9", "9"], ["/", "\u00f7", "divide"], ["del", "del", "delete"],
  ["4", "4"], ["5", "5"], ["6", "6"], ["*", "\u00d7", "multiply"], ["(", "("],
  ["1", "1"], ["2", "2"], ["3", "3"], ["-", "\u2212", "minus"], [")", ")"],
  ["0", "0"], [".", ".", "decimal point"], ["+", "+", "plus"], ["enter", "=", "equals"],
];

const KEYBOARD: Record<string, string> = {
  ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right",
  Enter: "enter", " ": "enter", Backspace: "del", Escape: "menu", "=": "enter",
};

export default function Calculator() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const fileDone = useRef<((f: File | null) => void) | null>(null);
  const program = useRef<Program | null>(null);
  const current = useRef<ProgramId | null>(null);
  const host = useRef<Host | null>(null);
  const held = useRef(new Set<string>());
  const lockUntil = useRef(0);
  const [docked, setDocked] = useState(false);
  const [name, setName] = useState<ProgramId>("menu");

  const run = useCallback((id: ProgramId) => {
    if (current.current === id || !host.current) return;
    program.current?.stop?.();
    held.current.clear();
    current.current = id;
    program.current = LOAD[id](host.current);
    setName(id);
  }, []);

  /** Start a program and bring its write-up into view. */
  const open = useCallback((id: ProgramId) => {
    lockUntil.current = Date.now() + 1200;
    run(id);
    const el = document.getElementById(id);
    if (!el) return;
    if (matchMedia("(max-width: 899px)").matches) setDocked(true);
    el.scrollIntoView({ behavior: host.current?.reducedMotion ? "auto" : "smooth", block: "start" });
  }, [run]);

  const press = useCallback((k: string) => {
    countKey();
    if (k === "menu") return run("menu");
    held.current.add(k);
    program.current?.key(k);
  }, [run]);

  const release = useCallback((k: string) => void held.current.delete(k), []);

  useEffect(() => {
    watchVisitor();
    host.current = {
      launch: open,
      reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
      pickFile: () =>
        new Promise((resolve) => {
          fileDone.current = resolve;
          file.current?.click();
        }),
    };
    run("menu");

    const screen = new Screen(canvas.current!.getContext("2d")!);
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 30) return; // ~30fps is plenty for this screen
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      program.current?.tick?.(dt, held.current);
      screen.clear();
      program.current?.draw(screen);
      screen.flush();
    };
    raf = requestAnimationFrame(loop);

    // The screen follows whichever section crosses the middle of the window.
    const watcher = new IntersectionObserver(
      (entries) => {
        if (Date.now() < lockUntil.current) return;
        for (const e of entries)
          if (e.isIntersecting) run((e.target as HTMLElement).dataset.program as ProgramId);
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    document.querySelectorAll("[data-program]").forEach((el) => watcher.observe(el));

    const onRun = (e: MouseEvent) => {
      const id = (e.target as HTMLElement).closest<HTMLElement>("[data-run]")?.dataset.run;
      if (id) open(id as ProgramId);
    };
    document.addEventListener("click", onRun);
    // Number keys and Enter work without clicking the calculator first. Arrows
    // don't, because those scroll the page.
    const onKey = (e: KeyboardEvent) => {
      if (document.activeElement !== document.body || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (!/^[0-9]$/.test(e.key) && e.key !== "Enter") return;
      const k = e.key === "Enter" ? "enter" : e.key;
      press(k);
      release(k);
    };
    document.addEventListener("keydown", onKey);
    const up = () => held.current.clear();
    addEventListener("pointerup", up);
    addEventListener("blur", up);

    return () => {
      cancelAnimationFrame(raf);
      watcher.disconnect();
      document.removeEventListener("click", onRun);
      document.removeEventListener("keydown", onKey);
      removeEventListener("pointerup", up);
      removeEventListener("blur", up);
      program.current?.stop?.();
      current.current = null;
    };
  }, [open, press, release, run]);

  const button = (k: string, label: string, cls: string, aria?: string) => (
    <button
      key={k + label}
      type="button"
      className={`key ${cls}`}
      aria-label={aria}
      onPointerDown={() => press(k)}
      // Give focus to the screen, so real keys work after the first click
      onMouseDown={(e) => {
        e.preventDefault();
        canvas.current?.focus({ preventScroll: true });
      }}
      onPointerLeave={() => release(k)}
      // detail is 0 when the click came from a keyboard or a screen reader
      onClick={(e) => e.detail === 0 && (press(k), release(k))}
    >
      {label}
    </button>
  );

  return (
    <div className={`slot ${docked ? "docked" : ""}`}>
      <div
        className="calc"
        role="group"
        aria-label="Working calculator with a demo of each project"
        onKeyDown={(e) => {
          const onButton = (e.target as HTMLElement).tagName === "BUTTON";
          if (e.metaKey || e.ctrlKey || e.altKey || (onButton && (e.key === "Enter" || e.key === " "))) return;
          const k = KEYBOARD[e.key] ?? (/^[0-9.+\-*/()]$/.test(e.key) ? e.key : e.key === "c" ? "clear" : null);
          if (!k) return;
          e.preventDefault();
          if (e.repeat && k === "enter") return;
          press(k);
        }}
        onKeyUp={(e) => KEYBOARD[e.key] && release(KEYBOARD[e.key])}
      >
        <div className="tape" aria-hidden="true">Oscar</div>
        <div className="bezel">
          <canvas ref={canvas} width={W} height={H} tabIndex={0} role="img" aria-label={`Calculator screen, running ${name}`} />
        </div>
        <div className="top-keys">
          <div className="fn">
            {button("menu", "Menu", "dark")}
            {button("clear", "Clear", "dark")}
            {button("enter", "Enter", "go")}
          </div>
          <div className="dpad">
            {button("up", "\u25b2", "up", "up")}
            {button("left", "\u25c0", "left", "left")}
            {button("right", "\u25b6", "right", "right")}
            {button("down", "\u25bc", "down", "down")}
          </div>
        </div>
        <div className="pad">
          {PAD.map(([k, label, aria]) =>
            button(k, label, /^[0-9.]$/.test(k) ? `num ${k === "0" ? "zero" : ""}` : k === "enter" ? "go" : "dark", aria)
          )}
        </div>
        <button type="button" className="undock" onClick={() => { restore(); setDocked(false); }}>
          Put away
        </button>
        <input
          ref={file}
          type="file"
          hidden
          onChange={(e) => {
            fileDone.current?.(e.target.files?.[0] ?? null);
            e.target.value = "";
          }}
        />
      </div>
    </div>
  );
}
