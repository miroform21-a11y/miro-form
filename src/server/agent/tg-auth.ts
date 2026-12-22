import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Login to the MIROFORM HQ mini app (/tg) inside Telegram. Telegram signs the launch data (initData) with the
 * bot token; we check the signature, its age and that the user is the owner, then issue the usual admin session.
 * https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
 */

export type TgUser = { id: number; first_name?: string; last_name?: string; username?: string };

/** Telegram user ids allowed into the HQ (not secret). TG_OWNER_IDS on the server adds more, comma-separated. */
const OWNER_TG_IDS: number[] = [874359925];

export function ownerIds(): number[] {
  const extra = (process.env.TG_OWNER_IDS ?? "")
    .split(/[\s,]+/)
    .map(Number)
    .filter((n) => Number.isSafeInteger(n) && n > 0);
  return [...new Set([...OWNER_TG_IDS, ...extra])];
}

export const hqBotToken = () => process.env.TELEGRAM_HQ_BOT_TOKEN?.trim() || "";

/** The user of valid, fresh (≤ 24 h) launch data; null for anything else */
export function verifyInitData(initData: string, botToken: string, maxAgeSec = 86400, now = Date.now()): TgUser | null {
  if (!initData || initData.length > 8192 || !botToken) return null;
  const params = new URLSearchParams(initData);
  const hash = params.get("hash") ?? "";
  if (!/^[a-f0-9]{64}$/.test(hash)) return null;
  params.delete("hash");
  const check = [...params.entries()]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([k, v]) => `${k}=${v}`)
    .join("\n");
  const secret = createHmac("sha256", "WebAppData").update(botToken).digest();
  const expected = createHmac("sha256", secret).update(check).digest();
  const given = Buffer.from(hash, "hex");
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  const authDate = Number(params.get("auth_date"));
  if (!Number.isFinite(authDate) || now / 1000 - authDate > maxAgeSec || authDate - now / 1000 > 300) return null;
  try {
    const user = JSON.parse(params.get("user") ?? "");
    return user && Number.isSafeInteger(user.id) ? (user as TgUser) : null;
  } catch {
    return null;
  }
}
