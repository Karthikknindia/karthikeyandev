import { randomBytes, scrypt as scryptCallback, timingSafeEqual, createHash } from "node:crypto";
import { promisify } from "node:util";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { putRecord } from "./analytics-storage";

const scrypt = promisify(scryptCallback);
export const ADMIN_COOKIE = "studio_admin";
export const VISITOR_COOKIE = "studio_visitor";
export const TRACKING_COOKIE = "studio_analytics";
export const SESSION_SECONDS = 8 * 60 * 60;

export function adminConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD_HASH?.match(/^scrypt:[a-f0-9]{32}:[a-f0-9]{128}$/)) && (process.env.ADMIN_SESSION_SECRET?.length ?? 0) >= 32;
}

function secret() {
  if (!adminConfigured()) throw new Error("Admin setup is incomplete");
  return new TextEncoder().encode(process.env.ADMIN_SESSION_SECRET);
}

export async function signToken(subject: string, audience: string, expiresIn: number, payload: Record<string, string> = {}) {
  return new SignJWT(payload).setProtectedHeader({ alg: "HS256" }).setSubject(subject).setAudience(audience).setIssuer("studio-analytics").setIssuedAt().setExpirationTime(Math.floor(Date.now() / 1000) + expiresIn).setJti(randomBytes(16).toString("hex")).sign(secret());
}

export async function verifyToken(token: string | undefined, audience: string) {
  if (!token || !adminConfigured()) return null;
  try { return (await jwtVerify(token, secret(), { algorithms: ["HS256"], audience, issuer: "studio-analytics" })).payload; }
  catch { return null; }
}

export async function getAdminSession() {
  const session = await verifyToken((await cookies()).get(ADMIN_COOKIE)?.value, "admin");
  return session?.sub === "owner" ? session : null;
}

export async function verifyPassword(password: string) {
  const [, salt, hash] = (process.env.ADMIN_PASSWORD_HASH || "").split(":");
  if (!adminConfigured() || !salt || !hash || password.length > 256) return false;
  const actual = await scrypt(password, salt, 64) as Buffer;
  return timingSafeEqual(actual, Buffer.from(hash, "hex"));
}

export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || request.headers.get("sec-fetch-site") === "cross-site") return false;
  try {
    const source = new URL(origin);
    const target = new URL(request.url);
    // Next can normalize the internal URL to localhost; Host is the browser's target.
    return source.host === (request.headers.get("host") || target.host) && source.protocol === target.protocol;
  } catch { return false; }
}

export function secureCookie(request: Request) {
  return new URL(request.url).protocol === "https:";
}

// Atomic slots survive serverless instances; attempts cannot overwrite one another.
export async function allowLoginAttempt(ip: string) {
  const now = Date.now();
  const day = new Date(now).toISOString().slice(0, 10);
  const bucket = Math.floor(now / (15 * 60 * 1000));
  const key = createHash("sha256").update(`${ip}:${process.env.ADMIN_SESSION_SECRET}`).digest("hex");
  for (let slot = 0; slot < 10; slot++) {
    if (await putRecord(`rate/${day}/${key}_${bucket}_${slot}`, { at: now }, true)) return true;
  }
  return false;
}
