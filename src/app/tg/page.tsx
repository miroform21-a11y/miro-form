import { isAdmin } from "@/server/cms/dal";
import { loadHqData } from "@/server/agent/hq-data";
import { TgGate } from "@/components/tg/TgGate";
import { TgApp } from "@/components/tg/TgApp";

/** /tg — the owner HQ inside Telegram: the login gate until the launch is verified, then the app */
export default async function TgPage() {
  if (!(await isAdmin())) return <TgGate />;
  const r = await loadHqData();
  if (!r.data) return <p className="p-6 text-[15px] leading-[1.5] text-white/70">{r.error}</p>;
  return <TgApp data={r.data} />;
}
