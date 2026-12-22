import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { notFound } from "next/navigation";
import "../globals.css";
import { fontVariables } from "../fonts";
import { adminSecrets } from "@/server/cms/env";

/** Root layout of the owner HQ mini app, opened from the Telegram bot (/tg). Private: never indexed. */
export const metadata: Metadata = {
  title: "MIROFORM HQ",
  robots: { index: false, follow: false, nocache: true },
};

export const viewport: Viewport = { themeColor: "#0B0B0C", width: "device-width", initialScale: 1, maximumScale: 1, viewportFit: "cover" };

export const dynamic = "force-dynamic";

export default function TgLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  if (!adminSecrets()) notFound();
  return (
    <html lang="uk" className={fontVariables} suppressHydrationWarning>
      <body className="bg-[#0B0B0C] text-white antialiased">
        <Script src="https://telegram.org/js/telegram-web-app.js" strategy="beforeInteractive" />
        {children}
      </body>
    </html>
  );
}
