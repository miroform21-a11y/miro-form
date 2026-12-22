import type { Metadata, Viewport } from "next";
import "../globals.css";
import { fontVariables } from "../fonts";

/** Root layout of the client cabinet of the AI assistant (/cabinet). Private: never indexed. */
export const metadata: Metadata = {
  title: "Кабінет AI-асистента — MIROFORM",
  robots: { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = { themeColor: "#F6F6F4" };

export const dynamic = "force-dynamic";

export default function CabinetLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="uk" className={fontVariables}>
      <body className="bg-[#F6F6F4]">{children}</body>
    </html>
  );
}
