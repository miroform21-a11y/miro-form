import { clientKey, readJson } from "@/lib/server/http";
import { withinRateLimit } from "@/lib/server/limits";
import { sendToTelegram } from "@/lib/server/telegram";

/**
 * Voice-assistant demo (ElevenLabs agents «АвтоДім», «Glow Room», «Дент Скан», «ВетСвіт»): the agent calls this tool when it books
 * the caller, and the booking arrives in our Telegram — so a demo call ends like a real one. Demo only:
 * no calendar, rate-limited, plain text.
 */

const BUSINESS: Record<string, string> = { sto: "Автосервіс «АвтоДім»", salon: "Салон краси «Glow Room»", dent: "Стоматологія «Дент Плюс»", kt: "Центр КТ «Дент Скан»", vet: "Ветклініка «ВетСвіт»" };

const clip = (v: unknown, n: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, n) : "");

export async function POST(request: Request) {
  if (!(await withinRateLimit("voice-demo", clientKey(request), 30, 3600))) return Response.json({ ok: false }, { status: 429 });
  const body = await readJson(request, 4000).catch(() => null);
  if (!body || typeof body !== "object") return Response.json({ ok: false }, { status: 400 });
  const b = body as Record<string, unknown>;
  const business = BUSINESS[clip(b.business, 10)] ?? "Демо";
  const name = clip(b.name, 80);
  const service = clip(b.service, 160);
  const when = clip(b.when, 80);
  if (!name || !service || !when) return Response.json({ ok: false, error: "name, service and when are required" }, { status: 400 });
  const lines = [
    `🎙 Новий запис з голосового асистента (демо)`,
    business,
    `Клієнт: ${name}`,
    `Послуга: ${service}`,
    `Коли: ${when}`,
    clip(b.phone, 40) && `Телефон: ${clip(b.phone, 40)}`,
    clip(b.car, 80) && `Авто: ${clip(b.car, 80)}`,
    clip(b.pet, 120) && `Тварина: ${clip(b.pet, 120)}`,
    clip(b.master, 80) && `Майстер: ${clip(b.master, 80)}`,
    clip(b.price, 40) && `Вартість: ${clip(b.price, 40)}`,
    clip(b.note, 300) && `Коментар: ${clip(b.note, 300)}`,
  ].filter(Boolean);
  const sent = await sendToTelegram(lines.join("\n"));
  return Response.json({ ok: true, booked: true, notified: sent });
}
