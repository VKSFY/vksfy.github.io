"use client";

import { useEffect, useState } from "react";

function formatLocalTime() {
  const formatted = new Date().toLocaleTimeString("en-US", {
    timeZone: "America/New_York",
    hour: "numeric",
    minute: "2-digit",
  });
  return `Brooklyn, NY — ${formatted} local`;
}

export default function Footer() {
  const [time, setTime] = useState("Brooklyn, NY");

  useEffect(() => {
    setTime(formatLocalTime());
    const id = setInterval(() => setTime(formatLocalTime()), 1000 * 30);
    return () => clearInterval(id);
  }, []);

  return (
    <footer className="pt-10 pb-14 text-text-muted text-[16px]">
      <div className="wrap flex flex-col sm:flex-row sm:justify-between gap-2">
        <span>oscar.is-a.dev</span>
        <span>{time}</span>
      </div>
    </footer>
  );
}
