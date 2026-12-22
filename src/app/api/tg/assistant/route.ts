import Anthropic from "@anthropic-ai/sdk";
import { isAdmin } from "@/server/cms/dal";
import { hqSummary, loadHqData } from "@/server/agent/hq-data";
import { isRecord, readJson } from "@/lib/server/http";
import { withinRateLimit } from "@/lib/server/limits";

/**
 * POST /api/tg/assistant {messages:[{role,content}]} — the owner's AI helper in the HQ mini app. Admin session only.
 * It answers about the business numbers; without ANTHROPIC_API_KEY it returns the plain digest instead.
 */
const MODEL = process.env.AGENT_MODEL || "claude-opus-5-5";
const HAS_FALLBACKS = /^claude-(fable|mythos|opus-5|sonnet-5-5)/.test(MODEL);
const json = (status: number, body: unknown) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  if (!(await isAdmin())) return json(401, { ok: false });
  if (!(await withinRateLimit("tg-assistant", "owner", 60, 3600))) return json(429, { ok: false, answer: "Забагато запитів, спробуйте за кілька хвилин." });
  let body: unknown;
  try {
    body = await readJson(request, 40_000);
  } catch {
    return json(400, { ok: false });
  }
  const raw = isRecord(body) && Array.isArray(body.messages) ? body.messages : [];
  const messages = raw
    .filter((m): m is { role: "user" | "assistant"; content: string } => isRecord(m) && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && !!m.content.trim())
    .slice(-12)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));
  while (messages.length && messages[0].role !== "user") messages.shift();
  if (!messages.length || messages[messages.length - 1].role !== "user") return json(400, { ok: false });

  const r = await loadHqData();
  if (!r.data) return json(200, { ok: true, answer: r.error });
  const digest = hqSummary(r.data);
  if (!process.env.ANTHROPIC_API_KEY) return json(200, { ok: true, offline: true, answer: `AI ще не підключений (немає ключа), ось зведення:\n\n${digest}` });

  try {
    const api = new Anthropic();
    const msg = await api.beta.messages.create({
      model: MODEL,
      max_tokens: 1200,
      ...(HAS_FALLBACKS ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
      output_config: { effort: "low" },
      system: `Ти — помічник власника студії MIROFORM (Максим) у його Telegram-кабінеті. Відповідай українською, коротко і по ділу, без markdown-таблиць. Спирайся тільки на дані нижче; якщо чогось немає — так і скажи. Можна радити, кому нагадати про оплату, кого перевести з пробного, де ростуть витрати на AI.\n\nДані на ${new Date().toLocaleString("uk-UA", { timeZone: "Europe/Kyiv" })}:\n${digest}`,
      messages,
    });
    if (msg.stop_reason === "refusal") return json(200, { ok: true, answer: "Не можу відповісти на це. Спитайте інакше." });
    const answer = msg.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("").trim();
    return json(200, { ok: true, answer: answer || digest });
  } catch (e) {
    console.error(`[tg-assistant] ${(e as Error).message.slice(0, 200)}`);
    return json(200, { ok: true, offline: true, answer: `AI зараз недоступний, ось зведення:\n\n${digest}` });
  }
}
