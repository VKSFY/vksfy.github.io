import type { ProgramId } from "./calculator/types";

export interface Project {
  id: ProgramId;
  name: string;
  what: string;
  body: string;
  /** What the calculator is doing while this section is on screen. */
  demo: string;
  stack: string;
  links: { label: string; href: string }[];
}

const gh = (repo: string) => ({ label: "Source", href: `https://github.com/VKSFY/${repo}` });

export const PROJECTS: Project[] = [
  {
    id: "netfault",
    name: "netfault",
    what: "A proxy that ruins your network on purpose.",
    body: "I wanted an actual excuse to learn async Rust instead of just reading tokio docs. So I built something I'd genuinely use: it sits between a client and a server and injects latency, drops, corruption and dead connections, so I can see how anything I ship behaves on a bad network and not just a good one. Pin the seed and the same run breaks the same way every time.",
    demo: "Press Enter and this page goes through the same latency, drop, corrupt pipeline. Those are real flipped bits. Clear repairs it.",
    stack: "Rust, tokio",
    links: [gh("netfault")],
  },
  {
    id: "keel",
    name: "keel",
    what: "A Python game engine with a real ECS under it.",
    body: "Most Python game libraries either stop at hobby scope or stop being maintained. keel does 2D and 3D rendering, physics, audio, hot reload and an ImGui inspector on top of an archetype ECS. It has 451 tests and it's on PyPI as keelpy.",
    demo: "Asteroids, one of the example games keel ships with, rebuilt small enough for this screen. Arrows fly, Enter fires.",
    stack: "Python, ModernGL, GLFW, pymunk",
    links: [gh("keel"), { label: "Docs", href: "https://vksfy-keel.mintlify.site/" }, { label: "PyPI", href: "https://pypi.org/project/keelpy/" }],
  },
  {
    id: "vigil",
    name: "vigil",
    what: "An antivirus, to find out how antivirus works.",
    body: "I got curious about how this software detects malware once you get past the marketing. vigil classifies Windows executables with a model, scans scripts and documents with rules, watches files and processes in real time, and quarantines what it catches. The classifier hits 97.51% accuracy at a 2% false positive rate on EMBER 2018.",
    demo: "Press Enter and open any file to see its byte histogram and entropy, two of the things the classifier looks at. The file stays on your machine.",
    stack: "Python, LightGBM",
    links: [gh("vigil")],
  },
  {
    id: "zbroux",
    name: "ZBRoux wiki",
    what: "Every algorithm for a cubing method almost nobody documents.",
    body: "ZBRoux is a way to solve a 3x3 that had no complete algorithm list, so I generated one: a search over every reachable state, then a second cube model written a different way to check the first. The wiki has guides, case finders, a trainer and a solver.",
    demo: "Real cases from the wiki's data, solving themselves. Left and right step through the moves.",
    stack: "Python, TypeScript, Astro",
    links: [{ label: "Visit the wiki", href: "https://zbroux-wiki.zbroux.workers.dev" }, gh("zbroux-wiki")],
  },
  {
    id: "venvsnap",
    name: "venvsnap",
    what: "The pip freeze I actually wanted.",
    body: "Installs are slow and requirements files drift. venvsnap snapshots a Python virtual environment into one lockfile and restores it from a local cache. Once the wheels are cached, it never touches the network.",
    demo: "Every square is a piece of this page, locked by its SHA-256. If netfault left damage behind, it shows up here as drift. Enter restores it.",
    stack: "Python, click",
    links: [gh("venvsnap")],
  },
  {
    id: "recon",
    name: "Reconciliation engine",
    what: "Four systems, one customer, no agreement on anything.",
    body: "A friend was complaining about how much manual work goes into matching customer data across systems that never agree on field names or formats. I built the whole pipeline, including my own Excel reader and writer and a PDF generator that works out every byte offset itself, because I wanted to understand the file formats instead of calling a library.",
    demo: "Scanned records where O means 0 and l means 1, going through the same cleanup code. Enter for the next one.",
    stack: "Python, rapidfuzz",
    links: [gh("multi-source-reconciliation-engine")],
  },
  {
    id: "entropy",
    name: "ENTROPY",
    what: "A terminal that notices you.",
    body: "Psychological horror in a shell. No jumpscares, no threats, no exclamation marks: it's a state machine that watches how you type, remembers you between sessions and brings it up later. Quitting doesn't reset it.",
    demo: "A short session. Everything it says about you is true.",
    stack: "Python, Textual",
    links: [gh("entropy")],
  },
];
