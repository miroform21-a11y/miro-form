"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { agentStore } from "@/server/agent/store";
import { cabinetAvailable, endCabinetSession, hashCabinetKey, requireClient, startCabinetSession } from "@/server/agent/cabinet-auth";
import { forClient, normalizeConfig, type Conversation, type Message } from "@/server/agent/types";
import { clientIp } from "@/server/cms/session";
import { withinRateLimit } from "@/lib/server/limits";

/** Client cabinet: login by key, the client's own conversations, and the assistant settings the client may change. */

export type CabinetLoginState = { error?: string };

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function cabinetLogin(_prev: CabinetLoginState, form: FormData): Promise<CabinetLoginState> {
  if (!cabinetAvailable()) return { error: "Кабінет тимчасово недоступний. Напишіть нам у Telegram." };
  const ip = clientIp(await headers());
  if (!(await withinRateLimit("cabinet-login", ip, 8, 900))) {
    await pause(800);
    return { error: "Забагато спроб. Зачекайте 15 хвилин і спробуйте знову." };
  }
  const key = String(form.get("key") ?? "").slice(0, 64);
  const hash = hashCabinetKey(key);
  const client = key.replace(/[^A-Za-z0-9]/g, "").length >= 12 ? await agentStore()?.clientByKeyHash(hash) : null;
  if (!client) {
    await pause(500 + Math.floor(Math.random() * 400));
    return { error: "Ключ не підходить. Перевірте його або попросіть новий у MIROFORM." };
  }
  await startCabinetSession(client, hash);
  redirect("/cabinet");
}

export async function cabinetLogout(): Promise<void> {
  await endCabinetSession();
  redirect("/cabinet/login");
}

export type SaveResult = { ok: true } | { ok: false; error: string };

/** The client changes only how their assistant looks, talks and what it knows — never plan, dates or sites */
export async function saveAssistant(raw: unknown): Promise<SaveResult> {
  const client = await requireClient();
  try {
    await agentStore()!.updateClient(client.id, { config: normalizeConfig(raw) });
    revalidatePath("/cabinet");
    return { ok: true };
  } catch (e) {
    console.error(`[cabinet] save failed: ${(e as Error).message.slice(0, 120)}`);
    return { ok: false, error: "Не вдалося зберегти. Спробуйте ще раз." };
  }
}

export async function cabinetConversations(q: { q?: string; leadsOnly?: boolean }): Promise<Conversation[]> {
  const client = await requireClient();
  return (await agentStore()!.conversations({ clientId: client.id, q: q.q?.slice(0, 80), leadsOnly: !!q.leadsOnly, limit: 100 })).map(forClient);
}

export async function cabinetConversation(id: string): Promise<{ conversation: Conversation; messages: Message[] } | null> {
  const client = await requireClient();
  const s = agentStore()!;
  const conversation = await s.conversation(id);
  // only the client's own conversations
  if (!conversation || conversation.clientId !== client.id) return null;
  return { conversation: forClient(conversation), messages: await s.messages(id) };
}
