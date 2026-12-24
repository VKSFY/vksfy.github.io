import type { Metadata, Viewport } from "next";
import "@fontsource/jersey-10/latin-400.css";
import "@fontsource/permanent-marker/latin-400.css";
import "@fontsource-variable/atkinson-hyperlegible-next/wght.css";
import "./globals.css";

const description =
  "Self-taught backend developer in Brooklyn. It started on a calculator, so here's one that runs a demo of everything I've built.";

export const metadata: Metadata = {
  metadataBase: new URL("https://oscar.is-a.dev"),
  title: "Oscar, backend developer in Brooklyn",
  description,
  openGraph: { title: "Oscar, backend developer in Brooklyn", description, type: "website" },
};

export const viewport: Viewport = { themeColor: "#bac8a4" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
