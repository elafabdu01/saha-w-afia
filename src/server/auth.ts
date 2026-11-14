/**
 * Minimal HS256 JWT via WebCrypto (Node runtime exposes globalThis.crypto).
 * Mirrors the token contract of the real Health & Beyond platform.
 */
const SECRET = new TextEncoder().encode("health-and-beyond-mock-secret-2026");
const enc = new TextEncoder();

function b64url(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function sign(data: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    SECRET,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(data));
  return b64url(new Uint8Array(sig));
}

export type Role = "DOCTOR" | "PATIENT";

export interface TokenPayload {
  sub: string;
  role: Role;
  name: string;
  iat: number;
  exp: number;
}

export const TOKEN_TTL_SECONDS = 60 * 60;

export async function issueToken(user: {
  id: string;
  role: Role;
  name: string;
}): Promise<{ token: string; expiresAt: number }> {
  const iat = Math.floor(Date.now() / 1000);
  const payload: TokenPayload = {
    sub: user.id,
    role: user.role,
    name: user.name,
    iat,
    exp: iat + TOKEN_TTL_SECONDS,
  };
  const head = b64url(enc.encode(JSON.stringify({ alg: "HS256", typ: "JWT" })));
  const body = b64url(enc.encode(JSON.stringify(payload)));
  const token = `${head}.${body}.${await sign(`${head}.${body}`)}`;
  return { token, expiresAt: (iat + TOKEN_TTL_SECONDS) * 1000 };
}

export async function verifyToken(token: string): Promise<TokenPayload | null> {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const expected = await sign(`${parts[0]}.${parts[1]}`);
  if (expected !== parts[2]) return null;
  try {
    const payload = JSON.parse(
      atob(parts[1].replace(/-/g, "+").replace(/_/g, "/"))
    ) as TokenPayload;
    if (!payload.sub || !payload.exp || payload.exp * 1000 < Date.now()) {
      return null; // expired or malformed
    }
    return payload;
  } catch {
    return null;
  }
}
