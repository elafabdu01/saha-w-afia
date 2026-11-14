import { db } from "@/lib/db";
import { ensureSeeded } from "@/server/seed";
import { fail, ok } from "@/server/respond";
import { issueToken, type Role } from "@/server/auth";
import { verifyPassword } from "@/server/password";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  await ensureSeeded();
  const body = (await req.json().catch(() => null)) as
    | { role?: string; email?: string; password?: string }
    | null;
  const role = body?.role;
  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");
  if (role !== "DOCTOR" && role !== "PATIENT") {
    return fail(400, "VALIDATION", "Role must be DOCTOR or PATIENT.");
  }
  if (!email || !password) {
    return fail(400, "VALIDATION", "Email and password are required.");
  }
  const user = await db.user.findFirst({ where: { email, role } });
  if (!user || !user.password) {
    return fail(401, "INVALID_CREDENTIALS", "No account matches that email, password and role.");
  }
  const valid = await verifyPassword(password, user.password);
  if (!valid) {
    return fail(401, "INVALID_CREDENTIALS", "No account matches that email, password and role.");
  }
  const { token, expiresAt } = await issueToken({
    id: user.id,
    role: user.role as Role,
    name: user.name,
  });
  return ok({
    token,
    expiresAt,
    user: { id: user.id, role: user.role, name: user.name, email: user.email },
  });
}
