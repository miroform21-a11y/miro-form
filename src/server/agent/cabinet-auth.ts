import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { adminSecrets } from "@/server/cms/env";
import { isSecureRequest } from "@/server/cms/session";
import { agentStore } from "./store";
import type { AgentClient } from "./types";

/**
 * Client cabinet (/cabinet) login. The owner issues a key in the HQ («Видати ключ»): 80 random bits, shown once,
 * stored only as sha256 (it is random, so a plain hash is enough). The session cookie is signed with
 * ADMIN_SESSION_SECRET under its own label and carries a fingerprint of the key hash: issuing a new key or taking it
 * away logs every device of that client out.
 */

const TTL = 30 * 24 * 3600;
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O, 1/I

export function newCabinetKey(): string {
  const bytes = randomBytes(16);
  let out = "";
  for (let i = 0; i < 16; i++) out += ALPHABET[bytes[i] % 32];
  return `MF-${out.slice(0, 4)}-${out.slice(4, 8)}-${out.slice(8, 12)}-${out.slice(12, 16)}`;
}

/** Spaces, dashes and case do not matter when the client types the key */
export const hashCabinetKey = (key: string) =>
  createHash("sha256").update(`mf-cabinet:${key.toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^MF/, "")}`).digest("hex");

const b64 = (b: Buffer) => b.toString("base64url");

function signingKey(): Buffer | null {
  const s = adminSecrets();
  return s ? createHmac("sha256", s.secret).update("miroform-agent-cabinet:v1").digest() : null;
}

type Payload = { cid: string; kh: string; exp: number };

function sign(p: Payload): string | null {
  const key = signingKey();
  if (!key) return null;
  const body = b64(Buffer.from(JSON.stringify(p)));
  return `${body}.${b64(createHmac("sha256", key).update(body).digest())}`;
}

function verify(token: string | undefined): Payload | null {
  const key = signingKey();
  if (!key || !token || token.length > 400) return null;
  const [body, mac] = token.split(".");
  if (!body || !mac) return null;
  const expected = createHmac("sha256", key).update(body).digest();
  const given = Buffer.from(mac, "base64url");
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  try {
    const p = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as Payload;
    if (typeof p.cid !== "string" || typeof p.kh !== "string" || typeof p.exp !== "number" || p.exp * 1000 <= Date.now()) return null;
    return p;
  } catch {
    return null;
  }
}

const cookieName = (secure: boolean) => (secure ? "__Host-mf_cabinet" : "mf_cabinet");

export const cabinetAvailable = () => !!signingKey() && !!agentStore();

export async function startCabinetSession(client: AgentClient, keyHash: string) {
  const secure = isSecureRequest(await headers());
  const token = sign({ cid: client.id, kh: keyHash.slice(0, 16), exp: Math.floor(Date.now() / 1000) + TTL });
  if (!token) return;
  (await cookies()).set(cookieName(secure), token, { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: TTL });
}

export async function endCabinetSession() {
  const jar = await cookies();
  for (const name of ["__Host-mf_cabinet", "mf_cabinet"]) jar.set(name, "", { httpOnly: true, secure: name.startsWith("__Host-"), sameSite: "lax", path: "/", maxAge: 0 });
}

/** The signed-in client, or null (bad / expired cookie, key re-issued, client deleted) */
export async function currentClient(): Promise<AgentClient | null> {
  const store = agentStore();
  if (!store) return null;
  const secure = isSecureRequest(await headers());
  const p = verify((await cookies()).get(cookieName(secure))?.value);
  if (!p) return null;
  const hash = await store.keyHashOf(p.cid);
  if (!hash || hash.slice(0, 16) !== p.kh) return null;
  return store.getClient(p.cid);
}

/** For cabinet pages */
export async function requireClientPage(): Promise<AgentClient> {
  const c = await currentClient();
  if (!c) redirect("/cabinet/login");
  return c;
}

/** For cabinet Server Actions */
export async function requireClient(): Promise<AgentClient> {
  const c = await currentClient();
  if (!c) throw new Error("unauthorized");
  return c;
}
