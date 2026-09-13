const FACTS = [
  { k: "based in", v: "Brooklyn, NY" },
  { k: "building for", v: "~5 years, self-taught" },
  { k: "focus", v: "backend, systems, dev tooling" },
  { k: "currently learning", v: "Rust, Kubernetes" },
  { k: "off the keyboard", v: "gym, ebike mods, teaching myself guitar" },
];

export default function About() {
  return (
    <section id="about" className="py-16 sm:py-24">
      <div className="wrap">
        <div className="flex items-baseline justify-between mb-14">
          <h2 className="font-display font-semibold text-[32px] tracking-[-0.01em]">
            About
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-8 md:gap-16">
          <div>
            <p className="text-text-muted mb-4 max-w-[60ch]">
              It started with a Python option buried in a TI-84 calculator menu
              in 6th grade. I had no idea calculators ran anything besides
              calculator programs, so I went home and installed it on my
              laptop. Never really stopped.
            </p>
            <p className="text-text-muted mb-4 max-w-[60ch]">
              No bootcamp, no degree yet, just a long line of projects that
              didn&apos;t work until they did. These days that&apos;s mostly
              Python and TypeScript, but I keep ending up back in backend, I
              like being the layer nobody sees.
            </p>
            <p className="text-text-muted mb-4 max-w-[60ch]">
              Outside of the keyboard: the gym, and right now, my ebike. Just
              swapped the whole thing from 48v to 52v, new controller, full
              rewire from scratch. Different kind of debugging, still
              satisfying when it actually works.
            </p>
          </div>

          <div className="tick-frame relative flex flex-col gap-5 px-[30px] py-7 bg-bg-raised">
            {FACTS.map((f) => (
              <div key={f.k}>
                <div className="text-[16px] text-text-muted">{f.k}</div>
                <div className="text-[17px] mt-0.5">{f.v}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="tick-frame relative mt-14 bg-bg-raised overflow-hidden">
          <div className="flex justify-between items-center px-5 py-3 border-b border-line text-[13px] text-text-muted">
            <span>keel/ecs/query.py</span>
            <span className="text-text-muted text-[16px]">real snippet</span>
          </div>
          <pre className="m-0 px-6 py-5 overflow-x-auto">
            <code className="font-mono text-[13.5px] leading-[1.7] text-text">
              <span className="text-text-dim">
                # archetype query, no reflection, no per-entity branching
              </span>
              {"\n"}
              <span className="text-accent">def</span>{" "}
              <span className="text-[#c9a876]">query</span>(world, *components):
              {"\n"}
              {"    "}
              <span className="text-accent">for</span> archetype{" "}
              <span className="text-accent">in</span>{" "}
              world.archetypes_with(components):
              {"\n"}
              {"        "}
              <span className="text-accent">yield from</span>{" "}
              archetype.iter_rows(components)
            </code>
          </pre>
        </div>
      </div>
    </section>
  );
}
