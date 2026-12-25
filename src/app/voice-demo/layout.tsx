import type { Metadata, Viewport } from "next";
import "../globals.css";
import { fontVariables } from "../fonts";

/** Test page for the voice-assistant demos (ElevenLabs agents), shared by link. Not indexed. */
export const metadata: Metadata = {
  title: "Голосовий асистент — демо · MIROFORM",
  robots: { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = { themeColor: "#0B0B0C", width: "device-width", initialScale: 1 };

export default function VoiceDemoLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="uk" className={fontVariables} suppressHydrationWarning>
      <body className="bg-[#0B0B0C] text-white antialiased">{children}</body>
    </html>
  );
}
