import crypto from "crypto";
import { cookies } from "next/headers";
import { REVEAL_TARGET_MS } from "./constants";

const SESSION_COOKIE_NAME = "sktech_santa_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days

function getSessionSecret(): Buffer {
  const configured = process.env.SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return crypto.createHash("sha256").update(configured).digest();
  }
  // Derive a stable local fallback from DATABASE_URL (avoids hardcoded literal secret)
  const fallbackSeed = process.env.DATABASE_URL ?? "local-dev-sandbox";
  return crypto
    .createHash("sha256")
    .update(`santa-session::${fallbackSeed}`)
    .digest();
}

export function hashPin(pin: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(pin, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPin(pin: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;

  const expected = Buffer.from(keyHex, "hex");
  const actual = crypto.scryptSync(pin, salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

interface SessionPayload {
  u: string; // normalized username
  exp: number; // unix epoch seconds
}

function signPayload(encoded: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");
}

export function createSessionToken(username: string): string {
  const payload: SessionPayload = {
    u: username.toLowerCase(),
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = signPayload(encoded);
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined): string | null {
  if (!token) return null;
  const dotIndex = token.indexOf(".");
  if (dotIndex <= 0) return null;

  const encoded = token.slice(0, dotIndex);
  const providedSig = token.slice(dotIndex + 1);
  if (!encoded || !providedSig) return null;

  const expectedSig = signPayload(encoded);
  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (providedBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as Partial<SessionPayload>;
    if (
      typeof parsed.u !== "string" ||
      typeof parsed.exp !== "number" ||
      parsed.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return parsed.u.toLowerCase();
  } catch {
    return null;
  }
}

export async function getSessionUsername(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function isHttpsRequest(req?: Request): boolean {
  if (!req) return false;
  const forwarded = req.headers.get("x-forwarded-proto");
  if (forwarded) return forwarded.split(",")[0]?.trim() === "https";
  return req.url.startsWith("https://");
}

export async function setOwnerSessionCookie(
  username: string,
  req?: Request
): Promise<void> {
  const cookieStore = await cookies();
  const token = createSessionToken(username);
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttpsRequest(req),
    path: "/santa",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearOwnerSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/santa",
    maxAge: 0,
  });
}

const RESERVED_USERNAMES = new Set([
  "api",
  "inbox",
  "admin",
  "login",
  "signup",
  "santa",
  "about",
  "health",
  "icons",
  "images",
  "manifest",
  "favicon",
  "robots",
  "sitemap",
  "_next",
]);

export function slugifyUsername(displayName: string): string {
  const cleaned = displayName
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);

  if (!cleaned || RESERVED_USERNAMES.has(cleaned)) {
    return cleaned ? `${cleaned}-tree` : "santa-friend";
  }
  return cleaned;
}

export function normalizeUsernameParam(raw: string): string {
  return decodeURIComponent(raw)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "");
}

export function isRevealUnlockedNow(nowMs: number = Date.now()): boolean {
  return nowMs >= REVEAL_TARGET_MS;
}

export function isValidUuid(id: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    id
  );
}
