"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type TgWebApp = { initData: string; ready: () => void; expand: () => void; setHeaderColor?: (c: string) => void; setBackgroundColor?: (c: string) => void };
export const tgApp = () => (typeof window === "undefined" ? undefined : (window as unknown as { Telegram?: { WebApp?: TgWebApp } }).Telegram?.WebApp);

/** Logs the owner in with the signed Telegram launch data; outside Telegram it explains where to open it */
export function TgGate() {
  const router = useRouter();
  const [state, setState] = useState<{ kind: "wait" } | { kind: "outside" } | { kind: "denied"; id?: number } | { kind: "error"; text: string }>({ kind: "wait" });

  useEffect(() => {
    let tries = 0;
    let stop = false;
    const go = async () => {
      const app = tgApp();
      if (!app?.initData) {
        if (++tries < 15 && !stop) return void setTimeout(go, 200);
        return setState({ kind: "outside" });
      }
      app.ready();
      app.expand();
      app.setHeaderColor?.("#0B0B0C");
      app.setBackgroundColor?.("#0B0B0C");
      try {
        const res = await fetch("/api/tg/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ initData: app.initData }) });
        const body = (await res.json().catch(() => ({}))) as { error?: string; id?: number };
        if (res.ok) return router.refresh();
        if (res.status === 403) return setState({ kind: "denied", id: body.id });
        setState({ kind: "error", text: res.status === 503 ? "На сервері не заданий токен бота (TELEGRAM_HQ_BOT_TOKEN)." : res.status === 429 ? "Забагато спроб. Зачекайте 10 хвилин." : "Не вдалося перевірити вхід. Закрийте і відкрийте застосунок ще раз." });
      } catch {
        setState({ kind: "error", text: "Немає зв’язку з сервером." });
      }
    };
    go();
    return () => {
      stop = true;
    };
  }, [router]);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-8 text-center">
      <img src="/agent/glow.webp" alt="" width={84} height={84} className="h-[84px] w-[84px]" style={{ borderRadius: "50% 34% 50% 34%" }} />
      <p className="font-display text-[20px] font-semibold">MIROFORM HQ</p>
      {state.kind === "wait" && <p className="text-[15px] text-white/60">Входимо…</p>}
      {state.kind === "outside" && (
        <p className="max-w-[300px] text-[15px] leading-[1.5] text-white/60">
          Відкрийте застосунок з бота @Miroform_bot у Telegram. Або увійдіть{" "}
          <a href="/admin/login" className="text-lime underline">
            через адмінку
          </a>
          .
        </p>
      )}
      {state.kind === "denied" && (
        <div className="max-w-[300px] text-[15px] leading-[1.5] text-white/60">
          <p>Цей акаунт Telegram ще не має доступу.</p>
          {state.id && (
            <p className="mt-3">
              Ваш ID: <b className="font-display text-[18px] text-lime select-all">{state.id}</b>
              <br />
              Надішліть його розробнику.
            </p>
          )}
        </div>
      )}
      {state.kind === "error" && <p className="max-w-[300px] text-[15px] leading-[1.5] text-[#FF8A7A]">{state.text}</p>}
    </main>
  );
}
