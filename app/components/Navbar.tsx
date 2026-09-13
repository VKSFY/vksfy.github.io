const links = [
  { label: "about", href: "#about" },
  { label: "work", href: "#work" },
  { label: "setup", href: "#uses" },
  { label: "contact", href: "#contact" },
];

export default function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-[100] backdrop-blur-md bg-bg/70 border-b border-line">
      <div className="wrap flex justify-between items-center h-16">
        <div className="font-semibold text-[17px] tracking-tight">oscar</div>
        <div className="hidden sm:flex gap-8 text-[17px] text-text-muted">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="hover:text-text transition-colors"
            >
              {l.label}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}
