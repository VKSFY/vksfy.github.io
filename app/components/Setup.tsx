const ROWS = [
  { k: "machine", v: "Windows 11 Pro, dual-booting Gentoo Linux" },
  { k: "editor", v: "VS Code" },
  { k: "languages", v: "Python, TypeScript, C, C++, Java" },
];

export default function Setup() {
  return (
    <section id="uses" className="py-16 sm:py-24">
      <div className="wrap">
        <div className="flex items-baseline justify-between mb-6">
          <h2 className="font-display font-semibold text-[32px] tracking-[-0.01em]">
            Setup
          </h2>
        </div>
        <div className="tick-frame relative bg-bg-raised">
          {ROWS.map((r, i) => (
            <div
              key={r.k}
              className={`grid sm:grid-cols-[140px_1fr] gap-1 sm:gap-6 px-5 sm:px-7 py-3.5 sm:py-4 text-[16px] ${
                i > 0 ? "border-t border-line" : ""
              }`}
            >
              <div className="text-[16px] text-text-muted">{r.k}</div>
              <div className="text-text">{r.v}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
