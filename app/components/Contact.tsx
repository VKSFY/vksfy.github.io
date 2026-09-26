"use client";

import { useState } from "react";

export default function Contact() {
  const [discordLabel, setDiscordLabel] = useState("discord: 6lyra");

  const copyDiscord = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      await navigator.clipboard.writeText("6lyra");
      setDiscordLabel("copied");
    } catch {
      /* ignore */
    }
  };

  return (
    <section id="contact" className="py-16 sm:py-24">
      <div className="wrap text-left">
        <h2 className="font-display font-semibold text-[40px] tracking-[-0.02em] max-w-[20ch]">
          Got something backend-shaped? Reach out.
        </h2>
        <div className="mt-9 flex flex-wrap gap-10">
          <a
            href="https://github.com/VKSFY"
            className="text-base border-b border-line pb-1 hover:border-accent hover:text-accent transition-colors"
          >
            github
          </a>
          <a
            href="#"
            onClick={copyDiscord}
            className="text-base border-b border-line pb-1 hover:border-accent hover:text-accent transition-colors"
          >
            {discordLabel}
          </a>
        </div>
      </div>
    </section>
  );
}
