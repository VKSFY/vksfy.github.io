// The page's own text, treated as a list of chunks. netfault damages them,
// venvsnap hashes them and puts them back.

interface Chunk {
  node: Text;
  original: string;
}

let cached: Chunk[] | null = null;

export function chunks(): Chunk[] {
  if (cached && cached.every((c) => c.node.isConnected)) return cached;
  cached = [];
  document.querySelectorAll("[data-chunks]").forEach((root) => {
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      const node = walk.currentNode as Text;
      if (node.data.trim() && !node.parentElement?.closest("[data-live]"))
        cached!.push({ node, original: node.data });
    }
  });
  return cached;
}

export function restore() {
  for (const c of chunks()) if (c.node.data !== c.original) c.node.data = c.original;
}

export async function sha256(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}
