import type { Metadata } from "next";
import { requireAdminPage } from "@/server/cms/dal";
import { loadHqData } from "@/server/agent/hq-data";
import { AgentHq } from "@/components/agent-hq/AgentHq";

export const metadata: Metadata = { title: "AI-асистент · клієнти — MIROFORM", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** Owner HQ of the AI-assistant platform: income, AI cost, profit, clients, payments, every conversation. */
export default async function AgentHqPage() {
  await requireAdminPage();
  const r = await loadHqData();
  if (!r.data) return <Notice text={r.error ?? ""} />;
  return <AgentHq {...r.data} />;
}

function Notice({ text }: { text: string }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-[#F6F6F4] px-4 font-body text-[#111]">
      <div className="max-w-[480px] rounded-[20px] bg-white p-6 text-[14px] leading-relaxed shadow-[0_0_0_1px_#EBEBE7]">
        <p className="font-semibold">AI-асистент: кабінет недоступний</p>
        <p className="mt-2 text-[#6B6B67]">{text}</p>
        <a href="/admin" className="mt-4 inline-block font-semibold underline">
          ← До адмін-панелі
        </a>
      </div>
    </main>
  );
}
