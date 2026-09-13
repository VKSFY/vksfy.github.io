"use client";

import { useState } from "react";

const FACTS = [
  "Wrote my first antivirus before I could drive.",
  "Spent a whole week just learning how Postgres handles MVCC. No project came out of it. Still worth it.",
  "The game engine has full audio support. I still don't know why I did that.",
  "Started because a TI-84 calculator had a menu option called Python. Never looked back.",
  "Ask me about compilers. I dare you.",
];

export default function Hero() {
  const [factIndex, setFactIndex] = useState(-1);

  const cycleFact = () => {
    setFactIndex((i) => (i + 1) % FACTS.length);
  };

  const showFact = factIndex >= 0;

  return (
    <section className="min-h-screen flex items-center pt-16 relative">
      <div className="wrap w-full grid xl:grid-cols-[1fr_500px] gap-10 items-center">
        <div>
          <div className="text-accent text-sm font-medium mb-5">
            brooklyn / backend
          </div>
          <h1 className="font-display font-semibold text-[36px] sm:text-[54px] lg:text-[72px] leading-[1.03] tracking-[-0.025em] max-w-[620px]">
            I learn something, then I build with it.
          </h1>
          <p className="mt-6 text-lg text-text-muted max-w-[480px]">
            Self-taught since a TI-84 calculator told me it could run Python,
            back in 6th grade math class. Five years later, still mostly Python
            and TypeScript, still more interested in what&apos;s happening
            underneath the UI than the UI itself.
          </p>
          <div className="mt-9 flex gap-4">
            <a
              href="#work"
              className="px-[22px] py-3 rounded-[3px] text-sm font-medium transition-colors bg-accent text-[#0d0f13] hover:bg-accent-hover"
            >
              see the work
            </a>
            <a
              href="https://github.com/VKSFY"
              className="px-[22px] py-3 rounded-[3px] text-sm font-medium transition-colors border border-line text-text hover:border-text-dim"
            >
              github
            </a>
          </div>
          <div className="mt-16 flex flex-wrap gap-12">
            <div>
              <div className="font-display font-semibold text-4xl leading-none">
                <span className="text-accent">6</span> shipped
              </div>
              <div className="mt-1.5 text-[16px] text-text-muted">
                open-source projects
              </div>
            </div>
            <div>
              <div className="font-display font-semibold text-4xl leading-none">
                <span className="text-accent">451</span> tests
              </div>
              <div className="mt-1.5 text-[16px] text-text-muted">
                in keel alone
              </div>
            </div>
            <div>
              <div className="font-display font-semibold text-4xl leading-none">
                <span className="text-accent">5</span> years
              </div>
              <div className="mt-1.5 text-[16px] text-text-muted">
                self-taught, no bootcamp
              </div>
            </div>
          </div>
        </div>

        <div className="hidden xl:block relative h-[540px]">
          <div className="absolute inset-0 opacity-90">
            <svg
              viewBox="0 0 420 460"
              fill="none"
              preserveAspectRatio="xMidYMid meet"
              className="w-full h-full"
            >
              <line
                x1="210"
                y1="230"
                x2="330"
                y2="90"
                className="stroke-line [stroke-width:1.2] [stroke-dasharray:4_8] animate-dash-flow"
              />
              <line
                x1="210"
                y1="230"
                x2="370"
                y2="230"
                className="stroke-line [stroke-width:1.2] [stroke-dasharray:4_8] animate-dash-flow"
              />
              <line
                x1="210"
                y1="230"
                x2="330"
                y2="370"
                className="stroke-line [stroke-width:1.2] [stroke-dasharray:4_8] animate-dash-flow"
              />
              <line
                x1="210"
                y1="230"
                x2="110"
                y2="370"
                className="stroke-line [stroke-width:1.2] [stroke-dasharray:4_8] animate-dash-flow"
              />
              <line
                x1="210"
                y1="230"
                x2="70"
                y2="110"
                className="stroke-line [stroke-width:1.2] [stroke-dasharray:4_8] animate-dash-flow"
              />

              <line x1="330" y1="90" x2="370" y2="45" className="stroke-line [stroke-width:1.2]" />
              <line x1="370" y1="230" x2="405" y2="290" className="stroke-line [stroke-width:1.2]" />
              <line x1="330" y1="370" x2="365" y2="415" className="stroke-line [stroke-width:1.2]" />
              <line x1="110" y1="370" x2="60" y2="412" className="stroke-line [stroke-width:1.2]" />
              <line x1="70" y1="110" x2="25" y2="62" className="stroke-line [stroke-width:1.2]" />

              <circle
                cx="210"
                cy="230"
                r="24"
                onClick={cycleFact}
                className="fill-accent-faint stroke-accent [stroke-width:1.2] cursor-pointer transition-[filter] hover:brightness-125"
                style={{ pointerEvents: "auto" }}
              >
                <title>Click for a fact</title>
              </circle>

              <circle cx="330" cy="90" r="11" className="fill-bg-raised stroke-text-dim [stroke-width:1.2] transition-colors hover:fill-accent-faint hover:stroke-accent">
                <title>netfault — Rust TCP fault-injection proxy</title>
              </circle>
              <circle cx="370" cy="230" r="11" className="fill-bg-raised stroke-text-dim [stroke-width:1.2] transition-colors hover:fill-accent-faint hover:stroke-accent">
                <title>keel — Python game engine, 451 tests</title>
              </circle>
              <circle cx="330" cy="370" r="11" className="fill-bg-raised stroke-text-dim [stroke-width:1.2] transition-colors hover:fill-accent-faint hover:stroke-accent">
                <title>vigil — ML antivirus, 97.5% detection</title>
              </circle>
              <circle cx="110" cy="370" r="11" className="fill-bg-raised stroke-text-dim [stroke-width:1.2] transition-colors hover:fill-accent-faint hover:stroke-accent">
                <title>venvsnap — venv lockfile tool</title>
              </circle>
              <circle cx="70" cy="110" r="11" className="fill-bg-raised stroke-text-dim [stroke-width:1.2] transition-colors hover:fill-accent-faint hover:stroke-accent">
                <title>recon-engine — multi-source data reconciler</title>
              </circle>

              <circle cx="370" cy="45" r="5" className="fill-bg-raised stroke-text-dim [stroke-width:1.2] transition-colors hover:fill-accent-faint hover:stroke-accent">
                <title>Rust + tokio</title>
              </circle>
              <circle cx="405" cy="290" r="5" className="fill-bg-raised stroke-text-dim [stroke-width:1.2] transition-colors hover:fill-accent-faint hover:stroke-accent">
                <title>Archetype ECS</title>
              </circle>
              <circle cx="365" cy="415" r="5" className="fill-bg-raised stroke-text-dim [stroke-width:1.2] transition-colors hover:fill-accent-faint hover:stroke-accent">
                <title>LightGBM classifier</title>
              </circle>
              <circle cx="60" cy="412" r="5" className="fill-bg-raised stroke-text-dim [stroke-width:1.2] transition-colors hover:fill-accent-faint hover:stroke-accent">
                <title>click CLI</title>
              </circle>
              <circle cx="25" cy="62" r="5" className="fill-bg-raised stroke-text-dim [stroke-width:1.2] transition-colors hover:fill-accent-faint hover:stroke-accent">
                <title>hand-rolled OOXML</title>
              </circle>

              <text x="330" y="75" textAnchor="middle" className="fill-text-muted font-sans text-[11px]">
                netfault
              </text>
              <text x="370" y="215" textAnchor="middle" className="fill-text-muted font-sans text-[11px]">
                keel
              </text>
              <text x="330" y="395" textAnchor="middle" className="fill-text-muted font-sans text-[11px]">
                vigil
              </text>
              <text x="110" y="395" textAnchor="middle" className="fill-text-muted font-sans text-[11px]">
                venvsnap
              </text>
              <text x="70" y="95" textAnchor="middle" className="fill-text-muted font-sans text-[11px]">
                recon-engine
              </text>
              <text
                x="210"
                y="266"
                textAnchor="middle"
                className="fill-text-muted font-sans text-[11px]"
                style={{ opacity: showFact ? 0 : 0.55 }}
              >
                click me
              </text>
            </svg>
          </div>
          <div
            className={`absolute z-[2] left-1/2 bottom-1.5 w-[92%] max-w-[260px] text-[13.5px] text-text-muted bg-bg-raised border border-line rounded-md px-3.5 py-3 text-center pointer-events-none transition-[opacity,transform] duration-[250ms] ${
              showFact
                ? "opacity-100 -translate-x-1/2 translate-y-0"
                : "opacity-0 -translate-x-1/2 translate-y-1.5"
            }`}
          >
            {showFact ? FACTS[factIndex] : ""}
          </div>
        </div>
      </div>
    </section>
  );
}
