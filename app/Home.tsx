import Calculator from "./calculator/Calculator";
import Discord from "./Discord";
import { PROJECTS } from "./projects";

const MODES: [string, string[], string[]][] = [
  // label, in use, still learning
  ["Languages", ["Python", "TypeScript", "C", "C++", "Java"], ["Rust"]],
  ["Machine", ["Windows 11 Pro", "Gentoo"], []],
  ["Editor", ["VS Code"], []],
  ["Infrastructure", [], ["Kubernetes"]],
  ["Off the keyboard", ["Gym", "Ebike", "Cubing"], ["Guitar"]],
];

export default function Home() {
  return (
    <>
      <header>
        <a href="#top" className="me">Oscar</a>
        <nav>
          <a href="#netfault">Projects</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>
      <main id="top">
        <Calculator />
        <div className="copy">
          <section className="hero" data-program="menu" data-chunks>
            <h1>It started on a calculator.</h1>
            <p>
              In 6th grade math I found a Python option buried in a TI-84 menu. Five years later I&apos;m
              still self-taught, and still more interested in what&apos;s happening underneath the UI than
              the UI itself.
            </p>
            <p>
              I&apos;m Oscar, a backend developer in Brooklyn. This calculator works. Pick a program, or
              just scroll and it&apos;ll keep up.
            </p>
            <p className="demo">Press 1, then Enter, to break this page.</p>
          </section>

          {PROJECTS.map((p) => (
            <section key={p.id} id={p.id} data-program={p.id} className="project">
              <div data-chunks>
                <h2>{p.name}</h2>
                <p className="what">{p.what}</p>
                <p>{p.body}</p>
                <p className="demo">{p.demo}</p>
                <p className="stack">Built with {p.stack}</p>
              </div>
              <p className="links">
                <button type="button" className="run" data-run={p.id}>Run it</button>
                {p.links.map((l) => (
                  <a key={l.href} href={l.href}>{l.label}</a>
                ))}
              </p>
            </section>
          ))}

          <section id="about" data-program="calc" className="project">
            <div data-chunks>
              <h2>About</h2>
              <p>
                I had no idea calculators ran anything besides calculator programs, so I went home and
                installed Python on my laptop. Never really stopped. No bootcamp, no degree yet, just a
                long line of projects that didn&apos;t work until they did.
              </p>
              <p>
                I keep ending up back in backend. I like being the layer nobody sees.
              </p>
              <p>
                Away from the keyboard it&apos;s the gym and my ebike, which I took from 48V to 52V with a
                new controller and a full rewire from scratch. Different kind of debugging, still
                satisfying when it actually works.
              </p>
              <dl className="modes">
                {MODES.map(([label, on, learning]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>
                      {on.map((m) => <span key={m} className="on">{m}</span>)}
                      {learning.map((m) => <span key={m} className="learning">{m} (learning)</span>)}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          <section id="contact" data-program="calc" className="project">
            <div data-chunks>
              <h2>Got something backend-shaped?</h2>
              <p>Reach out. Email or Discord, either one gets to me.</p>
            </div>
            <p className="links">
              <a href="mailto:oscar.vaks2010@gmail.com">oscar.vaks2010@gmail.com</a>
              <Discord />
              <a href="https://github.com/VKSFY">GitHub</a>
            </p>
          </section>
        </div>
      </main>
    </>
  );
}
