type Project = {
  id: string;
  name: string;
  body: string;
  satellites: string[];
  repo: string;
};

const PROJECTS: Project[] = [
  {
    id: "N.01",
    name: "netfault",
    body: "Wanted an actual excuse to learn async Rust instead of just reading tokio docs, so I built something I'd genuinely use, a proxy that injects latency, drops, corruption, and dead connections so I can see how anything I ship actually behaves on a bad network, not just a good one.",
    satellites: ["Rust", "tokio", "async I/O", "chaos testing"],
    repo: "https://github.com/VKSFY/netfault",
  },
  {
    id: "N.02",
    name: "keel",
    body: "A Python game engine on archetype ECS, ModernGL, and GLFW. 2D and 3D rendering, physics, hot reload, an ImGui inspector. Built because most Python game libraries either stop at hobby scope or stop being maintained. 451 tests, published on PyPI as keelpy.",
    satellites: ["Python", "ModernGL", "ECS", "pymunk"],
    repo: "https://github.com/VKSFY/keel",
  },
  {
    id: "N.03",
    name: "vigil",
    body: "Got curious about how antivirus software actually detects malware, past the marketing, so I built one from scratch to find out: ML-based PE analysis, rule scanners for scripts and documents, real-time filesystem and process monitoring, quarantine, all of it. The classifier ended up hitting 97.51% accuracy at 2% false-positive rate on EMBER 2018.",
    satellites: ["Python", "LightGBM", "EMBER 2018"],
    repo: "https://github.com/VKSFY/vigil",
  },
  {
    id: "N.04",
    name: "venvsnap",
    body: "Snapshots a Python virtual environment into a single lockfile and rehydrates it from a local cache. The version of pip freeze I actually wanted, since installs are slow and requirements files drift.",
    satellites: ["Python", "click", "wheels"],
    repo: "https://github.com/VKSFY/venvsnap",
  },
  {
    id: "N.05",
    name: "multi-source-reconciliation-engine",
    body: "A friend was complaining about how much manual work goes into reconciling data across systems that describe the same customers but never agree on field names or formats. I'd been meaning to test my Python skills on something outside of tutorials, so I built the whole pipeline, including a hand-rolled OOXML reader/writer (no openpyxl) and a from-scratch PDF byte-stream generator, since I wanted to understand the actual file formats instead of just calling a library.",
    satellites: ["Python", "rapidfuzz", "OOXML"],
    repo: "https://github.com/VKSFY/multi-source-reconciliation-engine",
  },
];

export default function Projects() {
  return (
    <section id="work" className="py-16 sm:py-24">
      <div className="wrap">
        <div className="flex items-baseline justify-between mb-14">
          <h2 className="font-display font-semibold text-[32px] tracking-[-0.01em]">
            Work
          </h2>
          <div className="text-text-muted text-[16px]">6 shipped</div>
        </div>

        <div className="relative pt-10 pb-5">
          {PROJECTS.map((p) => (
            <div key={p.id} className="project-row">
              <div className="flex items-center gap-3.5">
                <div className="node-mark w-2.5 h-2.5 rounded-full bg-accent shrink-0 transition-[box-shadow,transform] duration-200" />
                <span className="font-display text-[16px] text-text-muted tracking-[0.02em]">
                  {p.id}
                </span>
                <h3 className="font-display text-[19px] font-semibold">
                  {p.name}
                </h3>
              </div>
              <div>
                <p className="text-text-muted max-w-[62ch] mb-3.5">{p.body}</p>
                <div className="flex flex-wrap gap-2 mt-2.5">
                  {p.satellites.map((s) => (
                    <span
                      key={s}
                      className="satellite text-[12.5px] text-text-muted border border-line rounded-[20px] px-3 py-[5px] relative"
                    >
                      {s}
                    </span>
                  ))}
                </div>
                <a
                  href={p.repo}
                  className="inline-block mt-3.5 text-[13.5px] text-accent hover:text-[#8ab2d8] transition-colors"
                >
                  view repo
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
