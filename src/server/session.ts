import { verifyToken, type TokenPayload } from "./auth";

/** Extracts and verifies the Bearer token of an incoming request. */
export async function getAuth(req: Request): Promise<TokenPayload | null> {
  const header = req.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  return token ? await verifyToken(token) : null;
}
