"use client";

import { ConversationProvider, useConversation } from "@elevenlabs/react";

/** Two live voice-assistant demos (ElevenLabs agents), one call button each. */
const DEMOS = [
  {
    agentId: "agent_5001mapee7b2f6jba7m2fv54car4",
    title: "Автосервіс «АвтоДім»",
    hint: "Запишіться на діагностику чи ремонт ходової, заміну масла",
  },
  {
    agentId: "agent_6701mapee97cffzr9zgadftrpph8",
    title: "Салон краси «Лумі»",
    hint: "Запишіться на манікюр, покриття чи наращування",
  },
];

function Call({ agentId, title, hint }: (typeof DEMOS)[number]) {
  const c = useConversation();
  const live = c.status === "connected";
  const busy = c.status === "connecting";
  return (
    <div className="rounded-3xl bg-[#1E1F21] p-6">
      <h2 className="font-display text-xl">{title}</h2>
      <p className="mt-2 text-sm text-[#9A9A9E]">{hint}</p>
      <button
        type="button"
        disabled={busy}
        onClick={() => (live ? c.endSession() : c.startSession({ agentId, connectionType: "webrtc" }))}
        className={`mt-5 w-full rounded-full py-4 text-base font-semibold transition ${live ? "bg-white text-black" : "bg-[#aeee05] text-black"} disabled:opacity-60`}
      >
        {busy ? "З'єднуємо…" : live ? "Завершити дзвінок" : "📞 Подзвонити"}
      </button>
      <p className="mt-3 h-5 text-center text-sm text-[#9A9A9E]">
        {live ? (c.isSpeaking ? "Асистент говорить…" : "Слухаю вас…") : c.status === "error" ? "Не вдалося з'єднатися. Дозвольте мікрофон і спробуйте ще раз." : ""}
      </p>
    </div>
  );
}

export default function VoiceDemo() {
  return (
    <main className="mx-auto max-w-md px-4 py-10">
      <h1 className="font-display text-2xl">Голосовий AI-асистент</h1>
      <p className="mt-2 text-sm text-[#9A9A9E]">Натисніть «Подзвонити», дозвольте мікрофон і говоріть як звичайний клієнт.</p>
      <div className="mt-6 space-y-4">
        {DEMOS.map((d) => (
          <ConversationProvider key={d.agentId} agentId={d.agentId}>
            <Call {...d} />
          </ConversationProvider>
        ))}
      </div>
      <p className="mt-8 text-center text-xs text-[#6B6B70]">
        Розроблено <a href="https://www.miro-form.com" className="underline">MIROFORM®</a>
      </p>
    </main>
  );
}
