"use client";

import { useState } from "react";

const HANDLE = "6lyra";

export default function Discord() {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="solid"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(HANDLE);
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        } catch {
          /* the handle is on the button, so it can still be typed */
        }
      }}
    >
      <span aria-live="polite">{copied ? "Copied" : `Copy Discord: ${HANDLE}`}</span>
    </button>
  );
}
