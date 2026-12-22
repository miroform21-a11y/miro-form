import { cookies } from "next/headers";
import { adminSecrets } from "@/server/cms/env";
import { createSessionToken, isSecureRequest, sessionCookie } from "@/server/cms/session";
import { hqBotToken, ownerIds, verifyInitData } from "@/server/agent/tg-auth";
import { withinRateLimit } from "@/lib/server/limits";
import { clientKey, readJson, isRecord } from "@/lib/server/http";

/**
 * POST /api/tg/login {initData} — the HQ mini app opened inside Telegram. A valid launch by an owner gets the
 * same signed admin session as the password login, so the mini app uses the HQ's own server actions.
 */
const json = (status: number, body: unknown) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  if (!(await withinRateLimit("tg-login", clientKey(request), 20, 600))) return json(429, { ok: false, error: "busy" });
  const token = hqBotToken();
  const secrets = adminSecrets();
  if (!token || !secrets) return json(503, { ok: false, error: "setup" });
  let body: unknown;
  try {
    body = await readJson(request, 16_000);
  } catch {
    return json(400, { ok: false, error: "bad" });
  }
  const initData = isRecord(body) && typeof body.initData === "string" ? body.initData : "";
  const user = verifyInitData(initData, token);
  if (!user) return json(401, { ok: false, error: "signature" });
  // the id is shown to the person, so the owner can see which number to allow
  if (!ownerIds().includes(user.id)) return json(403, { ok: false, error: "not-owner", id: user.id });
  const c = sessionCookie(isSecureRequest(request.headers));
  (await cookies()).set(c.name, createSessionToken(secrets.secret, secrets.password), c.options);
  return json(200, { ok: true });
}
