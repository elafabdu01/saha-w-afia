# Health & Beyond (Web Edition) — Implementation Methodology

**Scope of this document:** step-by-step methodology for three improvements to the Next.js 16 + Prisma + SQLite codebase you downloaded as `health-beyond-web.zip`:

1. **Account registration** — let new visitors create **patient** and **doctor** accounts (open self-signup, one form with a role switcher; doctor accounts are active immediately).
2. **Landing-page prompt** — a real landing page at `/` for logged-out visitors with a hero "Create your account" CTA that routes to `/register`; logged-in users still go straight to `/dashboard`.
3. **Sudanese localization of seed data** — replace every seeded doctor and patient name with a Sudanese name (Latin script), replace every city with a Sudanese city (with the matching Sudanese state), and fix every downstream reference (records, events, notifications, the login page's demo-account chips, phone numbers).

The document is **file-path-accurate and paste-ready**. Snippets are written to match the existing code style (App Router, `@/server/respond` `ok`/`fail`, `@hookform/resolvers/zod`, shadcn/ui, `sonner` toasts, the custom hash-router in `src/core/router`).

> All paths below are relative to the project root (the folder that contains `package.json` and `prisma/schema.prisma`).

---

## 0. Current-state summary (what already exists)

Before changing anything, here is the relevant shape of the app today. Read these files in VS Code first — every change below hangs off them.

| File | What it does | Why it matters for this work |
|---|---|---|
| `prisma/schema.prisma` | `User`, `PatientRecord`, `HealthEvent`, `Notification` models. `User.password` is `String?` and the comment says *"demo store keeps plain passwords"*. | Registration writes a `User`; we should hash the password instead of storing it plain. `email` is `@unique`, `patientId` is `@unique` — both must be checked for collisions. |
| `src/server/seed.ts` | Lazy seeder. `ensureSeeded()` runs once per process; **skips entirely if `db.user.count() > 0`**. Seeds 4 doctors, 12 patients, 45 records, 6 events, 7 notifications with Indian names/cities. | This is the file we rewrite for Sudanese data. **The skip-on-non-empty guard is the #1 gotcha** — editing the arrays does nothing to an existing DB. |
| `src/app/api/auth/login/route.ts` | `POST` — validates `role/email/password`, then `db.user.findFirst({ where: { email, role, password } })` (plain-text compare). Returns `{ token, expiresAt, user }`. | We must change the comparison to `verifyPassword()` so hashed passwords work. The response shape is the contract for "auto-login after register". |
| `src/server/auth.ts` | HS256 JWT via WebCrypto. `issueToken({ id, role, name })` → `{ token, expiresAt }`. Secret is hardcoded `health-and-beyond-mock-secret-2026`. | The register route reuses `issueToken()` to log the new user in immediately. |
| `src/server/session.ts` | `getAuth(req)` reads `Authorization: Bearer <token>` and returns `TokenPayload | null`. | No change needed. |
| `src/core/router/AppRouter.tsx` | Hash-based router. Guard: `if (path === "/") return { ok: false, to: user ? "/dashboard" : "/login" }`. Public routes render inside `AuthLayout` (a centered `max-w-md` card on a purple gradient); private routes render inside `AppShell`. | We change the `/` guard so logged-out visitors **stay** on `/` and see a landing page, and we add a `fullBleed` flag so the landing page can render full-screen instead of inside the narrow `AuthLayout`. |
| `src/core/router/routes.tsx` | Static `ROUTES` array. `/login` is `public: true`. | Add `/register` (public) and `/` (public, full-bleed). |
| `src/features/auth/ui/LoginPage.tsx` | Login form + a `DEMO_ACCOUNTS` array with `dr.mehta@…` / `alex.rivera@…`. | Update `DEMO_ACCOUNTS` to the new Sudanese demo emails. |
| `src/features/auth/api.ts` / `hooks.ts` | `loginInputSchema`, `sessionSchema`, `login()`, `useLogin()` (calls `useAuthStore.signIn`). | Add `registerInputSchema`, `register()`, `useRegister()` next to them. |
| `src/core/store/auth.ts` | Zustand store; `signIn(data)` accepts the `{ token, expiresAt, user }` shape. | No change — register reuses the same `signIn`. |
| `src/app/api/records/route.ts` POST | Already auto-creates a `PATIENT` user when a doctor types a new patient name. Has a `genPatientId()` helper (12-digit random, uniqueness-checked). | Register reuses the same 12-digit ID strategy; you can even import `genPatientId` if you refactor it to a shared util. |
| `src/app/api/stats/diseases/route.ts` | Tally of records by `city` and `state` — feeds the dashboard charts. | After re-seed the charts will show Sudanese cities automatically. |

---

## 1. Guiding principles

- **Small, ordered phases.** Phase 1 (schema + hashing) → Phase 2 (register API) → Phase 3 (register UI) → Phase 4 (landing page) → Phase 5 (Sudanese seed data) → Phase 6 (re-seed & QA). Each phase leaves the app working.
- **Validate at the boundary.** Every API route validates with Zod before touching the DB; the UI uses the same Zod schema via `zodResolver`.
- **One password contract.** Introduce `bcryptjs` (pure JS — no native build, works on Windows without Visual Studio Build Tools). Hash at seed time and at register time; verify at login. Keep a one-line backward-compat fallback so the old plain-text seeded DB still logs in during the transition.
- **Reuse the session contract.** The register endpoint returns the **exact same shape** as `/api/auth/login` (`{ token, expiresAt, user }`) so the existing `useAuthStore.signIn` works unchanged and the new user lands on the dashboard without a second round-trip.
- **Idempotent seeding with a version.** The lazy seeder's skip-on-non-empty guard is the trap. Phase 5 includes a clean reset procedure (delete `db/custom.db` + `prisma db push`) and documents an optional `SEED_VERSION` upgrade for when you want to re-seed without nuking user-created data.
- **No secrets in code for a real deployment.** The JWT secret and bcrypt rounds are fine for the demo; before going live, move them to env vars and add rate-limiting to `/api/auth/register`.

---

## 2. Phase 1 — Password hashing and schema touch-ups

### 2.1 Install `bcryptjs`

From the project root:

```bash
npm install bcryptjs
npm install -D @types/bcryptjs
# or, if you use bun:
bun add bcryptjs
bun add -D @types/bcryptjs
```

`bcryptjs` is a pure-JavaScript port — it has **no native bindings**, so it installs cleanly on Windows/macOS/Linux without a compiler toolchain. (Avoid the `bcrypt` package here; it needs native build and is painful on Windows.)

### 2.2 Create `src/server/password.ts`

This is the single source of truth for hashing/verifying. The backward-compat branch keeps the existing plain-text seed logins working until you re-seed.

```ts
// src/server/password.ts
// Note the namespace import: bcryptjs 3.x ships named exports only
// (no default export), so `import bcrypt from "bcryptjs"` would be
// undefined at runtime under Turbopack/ESM.
import * as bcrypt from "bcryptjs";

const ROUNDS = 10;

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, ROUNDS);
}

export async function verifyPassword(plain: string, stored: string): Promise<boolean> {
  if (!stored) return false;
  // Backward-compat: the original seed wrote plain-text passwords.
  // If the stored value is not a bcrypt hash, do a constant-time-ish direct compare
  // so the old DB keeps working until you re-seed with hashes.
  if (!stored.startsWith("$2")) {
    if (plain.length !== stored.length) return false;
    let diff = 0;
    for (let i = 0; i < plain.length; i++) diff |= plain.charCodeAt(i) ^ stored.charCodeAt(i);
    return diff === 0;
  }
  return bcrypt.compare(plain, stored);
}
```

### 2.3 (Optional) schema touch-up

The existing `User` model is already sufficient for both roles — `qualification`, `specialization`, `yearsExperience`, `hospital` are nullable and used by doctors; `patientId`, `bloodGroup`, `dob`, `state`, `cardIssued` are used by patients. **No schema change is strictly required.**

If you want to record when accounts were created (useful for an admin list later), add one field:

```prisma
// prisma/schema.prisma — inside model User {
  createdAt      DateTime @default(now())
```

After any schema edit, regenerate:

```bash
npx prisma generate
# if you also want the new column materialized in SQLite:
npx prisma db push --accept-data-loss
```

(`--accept-data-loss` is only needed when a column change is incompatible with existing data; adding a nullable/defaulted column is safe.)

---

## 3. Phase 2 — Registration backend

### 3.1 Zod schema + API client (`src/features/auth/api.ts`)

Append to the existing file (keep `loginInputSchema`, `sessionSchema`, `login` as-is):

```ts
// --- Registration -------------------------------------------------------

const BLOOD_GROUPS = ["A+","A-","B+","B-","AB+","AB-","O+","O-"] as const;

const sharedFields = {
  name: z.string().trim().min(3, "Name must be at least 3 characters").max(80),
  email: z.email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  phone: z.string().trim().min(6, "Phone number is required"),
  city: z.string().trim().min(2, "City is required"),
};

export const registerInputSchema = z.discriminatedUnion("role", [
  z.object({
    ...sharedFields,
    role: z.literal("DOCTOR"),
    qualification: z.string().trim().min(2, "Qualification is required").max(80),
    specialization: z.string().trim().min(2, "Specialization is required").max(60),
    hospital: z.string().trim().min(2, "Hospital/clinic is required").max(80),
    yearsExperience: z.coerce.number().int("Years must be a number").min(0).max(70),
  }),
  z.object({
    ...sharedFields,
    role: z.literal("PATIENT"),
    state: z.string().trim().min(2, "State is required"),
    bloodGroup: z.enum(BLOOD_GROUPS, { message: "Select a blood group" }),
    dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD"),
  }),
]);
export type RegisterInput = z.infer<typeof registerInputSchema>;

export function register(input: RegisterInput) {
  return api<LoginResponse>("/auth/register", {
    method: "POST",
    body: input,
    schema: sessionSchema, // same shape as login — reuse it
  });
}
```

`api<T>()` and `sessionSchema` already exist in `src/features/auth/api.ts` and `src/core/api/http.ts`. The register response is intentionally **identical to the login response** so the auth store needs no changes.

### 3.2 React Query hook (`src/features/auth/hooks.ts`)

Append next to `useLogin`:

```ts
import { register } from "./api";

export function useRegister() {
  const signIn = useAuthStore((s) => s.signIn);
  return useMutation({
    mutationFn: register,
    onSuccess: (data) => signIn(data), // auto-login, same as useLogin
  });
}
```

### 3.3 The route — `src/app/api/auth/register/route.ts` (new file)

```ts
import { db } from "@/lib/db";
import { ensureSeeded } from "@/server/seed";
import { fail, ok } from "@/server/respond";
import { issueToken, type Role } from "@/server/auth";
import { hashPassword } from "@/server/password";
import { z } from "zod";

export const dynamic = "force-dynamic";

const BLOOD_GROUPS = ["A+","A-","B+","B-","AB+","AB-","O+","O-"] as const;

const sharedFields = {
  name: z.string().trim().min(3).max(80),
  email: z.email(),
  password: z.string().min(8),
  phone: z.string().trim().min(6),
  city: z.string().trim().min(2),
};

const registerSchema = z.discriminatedUnion("role", [
  z.object({
    ...sharedFields,
    role: z.literal("DOCTOR"),
    qualification: z.string().trim().min(2).max(80),
    specialization: z.string().trim().min(2).max(60),
    hospital: z.string().trim().min(2).max(80),
    yearsExperience: z.coerce.number().int().min(0).max(70),
  }),
  z.object({
    ...sharedFields,
    role: z.literal("PATIENT"),
    state: z.string().trim().min(2),
    bloodGroup: z.enum(BLOOD_GROUPS),
    dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  }),
]);

async function genPatientId(): Promise<string> {
  for (;;) {
    const pid = String(Math.floor(100000000000 + Math.random() * 900000000000));
    const clash = await db.user.findFirst({ where: { role: "PATIENT", patientId: pid } });
    if (!clash) return pid;
  }
}

export async function POST(req: Request) {
  await ensureSeeded();
  const body = await req.json().catch(() => null);
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    const msg = parsed.error.issues[0]?.message ?? "Invalid input.";
    return fail(400, "VALIDATION", msg);
  }
  const data = parsed.data;
  const email = data.email.toLowerCase();

  // Email is @unique — check first so we return a clean 409 instead of a Prisma crash.
  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    return fail(409, "EMAIL_TAKEN", "An account with that email already exists.");
  }

  const password = await hashPassword(data.password);

  let id: string;
  if (data.role === "DOCTOR") {
    id = `D${Date.now().toString(36)}`;
    await db.user.create({
      data: {
        id, role: "DOCTOR", name: data.name, email, password,
        phone: data.phone, qualification: data.qualification,
        specialization: data.specialization, yearsExperience: data.yearsExperience,
        hospital: data.hospital, city: data.city, state: "—",
      },
    });
  } else {
    id = `U${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
    const patientId = await genPatientId();
    await db.user.create({
      data: {
        id, role: "PATIENT", name: data.name, email, password,
        phone: data.phone, patientId, bloodGroup: data.bloodGroup,
        dob: data.dob, city: data.city, state: data.state, cardIssued: false,
      },
    });
  }

  const { token, expiresAt } = await issueToken({
    id, role: data.role as Role, name: data.name,
  });
  return ok(
    { token, expiresAt, user: { id, role: data.role, name: data.name, email } },
    201,
  );
}
```

Notes:
- `id` uses `Date.now().toString(36)` so it never collides with the seeded `D1001–D1004` / `U2001–U2012` ids.
- The route lives at `/api/auth/register` because Next.js maps `src/app/api/auth/register/route.ts` to that path — symmetric with the existing `login/route.ts`.
- The success response is the **same `{ token, expiresAt, user }` shape** as login, returned with `201`. The client calls `signIn(data)` and the user is immediately authenticated.

### 3.4 Update login to verify hashed passwords — `src/app/api/auth/login/route.ts`

Replace the single `findFirst({ where: { email, role, password } })` line with a verify step:

```ts
import { verifyPassword } from "@/server/password";
// ...
  const user = await db.user.findFirst({ where: { email, role } });
  if (!user || !user.password) {
    return fail(401, "INVALID_CREDENTIALS", "No account matches that email, password and role.");
  }
  const valid = await verifyPassword(password, user.password);
  if (!valid) {
    return fail(401, "INVALID_CREDENTIALS", "No account matches that email, password and role.");
  }
  // ... rest unchanged (issueToken, ok, etc.)
```

Because of the backward-compat branch in `verifyPassword`, the old plain-text seeded DB keeps working until you re-seed in Phase 5.

---

## 4. Phase 3 — Registration UI

### 4.1 Route entry — `src/core/router/routes.tsx`

Import the new page and add **two** route entries (the `/` landing and the `/register` form). Place `/` at the top so it matches before any param sibling, and `/register` next to `/login`:

```tsx
import LandingPage from "@/features/auth/ui/LandingPage";
import RegisterPage from "@/features/auth/ui/RegisterPage";
// ...
export const ROUTES: AppRoute[] = [
  { path: "/", title: "Health & Beyond", public: true, fullBleed: true, element: <LandingPage /> },
  { path: "/login", title: "Sign in", public: true, element: <LoginPage /> },
  { path: "/register", title: "Create account", public: true, element: <RegisterPage /> },
  // ... existing private routes
];
```

Add the `fullBleed?: boolean` field to the `AppRoute` interface:

```ts
export interface AppRoute {
  path: string;
  title: string;
  roles?: Role[];
  public?: boolean;
  fullBleed?: boolean;   // ← render full-screen, not inside AuthLayout
  element: ReactNode;
}
```

### 4.2 Router guard — `src/core/router/AppRouter.tsx`

Change the `/` guard so **logged-out visitors stay on `/`** (only logged-in users get bounced to the dashboard):

```ts
// was: if (path === "/") return { ok: false, to: user ? "/dashboard" : "/login" };
if (path === "/" && user) return { ok: false, to: "/dashboard" };
```

And at the bottom of `AppRouter`, render `fullBleed` routes without `AuthLayout`:

```tsx
  const { route } = match;
  if (route.fullBleed) return <>{route.element}</>;
  return route.public ? (
    <AuthLayout>{route.element}</AuthLayout>
  ) : (
    <AppShell>{route.element}</AppShell>
  );
```

### 4.3 Register page — `src/features/auth/ui/RegisterPage.tsx` (new file)

Mirror `LoginPage.tsx`'s styling (role segmented control, icon-prefixed inputs, show/hide password, server-error banner). The role switcher reveals different fields. On success it calls `navigate(takeIntended() ?? "/dashboard")`.

```tsx
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight, Building2, Eye, EyeOff, HeartPulse, Loader2, Lock, Mail,
  MapPin, Phone, Stethoscope, User, UserCog,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { ApiError } from "@/core/errors/api-error";
import { takeIntended, useAppRouter } from "@/core/router";
import { registerInputSchema, type RegisterInput } from "../api";
import { useRegister } from "../hooks";

const BLOOD_GROUPS = ["A+","A-","B+","B-","AB+","AB-","O+","O-"] as const;

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const { navigate } = useAppRouter();
  const registerMutation = useRegister();

  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerInputSchema),
    defaultValues: {
      role: "PATIENT", name: "", email: "", password: "", phone: "",
      city: "", state: "", bloodGroup: "O+", dob: "",
      qualification: "", specialization: "", hospital: "", yearsExperience: 0,
    } as RegisterInput,
  });
  const role = form.watch("role");
  const errors = form.formState.errors;

  const onSubmit = form.handleSubmit((values) => {
    setServerError(null);
    registerMutation.mutate(values, {
      onSuccess: (data) => {
        toast.success("Account created", {
          description: `Welcome, ${data.user.name} (${data.user.role.toLowerCase()}).`,
        });
        navigate(takeIntended() ?? "/dashboard");
      },
      onError: (err) => {
        setServerError(
          err instanceof ApiError ? err.message : "Unable to create the account right now.",
        );
      },
    });
  });

  return (
    <div className="rounded-2xl border bg-card/95 p-6 shadow-xl backdrop-blur sm:p-8">
      <div className="flex items-center gap-3">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-brand-gradient text-white shadow-md">
          <HeartPulse className="size-6" aria-hidden />
        </span>
        <div className="leading-tight">
          <h1 className="text-xl font-semibold">Create your account</h1>
          <p className="text-sm text-muted-foreground">Join Health &amp; Beyond in under a minute</p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="mt-7 space-y-4" noValidate>
        {/* Role switcher */}
        <fieldset>
          <legend className="sr-only">Account type</legend>
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-muted p-1" role="group" aria-label="Account type">
            {(["PATIENT", "DOCTOR"] as const).map((r) => {
              const active = role === r;
              return (
                <button
                  key={r} type="button" aria-pressed={active}
                  onClick={() => form.setValue("role", r, { shouldValidate: true })}
                  className={cn(
                    "flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all",
                    active ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {r === "DOCTOR" ? <Stethoscope className="size-4" /> : <User className="size-4" />}
                  {r === "DOCTOR" ? "Doctor" : "Patient"}
                </button>
              );
            })}
          </div>
        </fieldset>

        <Field label="Full name" error={errors.name?.message as string}>
          <div className="relative">
            <User className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input className="pl-9" autoComplete="name" {...form.register("name")} />
          </div>
        </Field>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Email" error={errors.email?.message as string}>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input type="email" autoComplete="email" className="pl-9" {...form.register("email")} />
            </div>
          </Field>
          <Field label="Phone" error={errors.phone?.message as string}>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input type="tel" autoComplete="tel" placeholder="+249 91 234 5678" className="pl-9" {...form.register("phone")} />
            </div>
          </Field>
        </div>

        <Field label="Password" error={errors.password?.message as string}>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type={showPassword ? "text" : "password"}
              autoComplete="new-password" className="pl-9 pr-10"
              {...form.register("password")}
            />
            <button type="button" onClick={() => setShowPassword((v) => !v)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-2 text-muted-foreground hover:text-foreground"
              aria-label={showPassword ? "Hide password" : "Show password"}>
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </Field>

        {role === "DOCTOR" ? (
          <div className="space-y-4 rounded-xl border bg-muted/30 p-4">
            <Field label="Qualification" error={errors.qualification?.message as string}>
              <Input placeholder="MBBS, MD (Internal Medicine)" {...form.register("qualification")} />
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Specialization" error={errors.specialization?.message as string}>
                <Input placeholder="Internal Medicine" {...form.register("specialization")} />
              </Field>
              <Field label="Hospital / Clinic" error={errors.hospital?.message as string}>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input className="pl-9" placeholder="Khartoum Teaching Hospital" {...form.register("hospital")} />
                </div>
              </Field>
            </div>
            <Field label="Years of experience" error={errors.yearsExperience?.message as string}>
              <Input type="number" min={0} max={70} {...form.register("yearsExperience", { valueAsNumber: true })} />
            </Field>
          </div>
        ) : (
          <div className="space-y-4 rounded-xl border bg-muted/30 p-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Blood group" error={errors.bloodGroup?.message as string}>
                <Select
                  value={form.watch("bloodGroup")}
                  onValueChange={(v) => form.setValue("bloodGroup", v as typeof BLOOD_GROUPS[number], { shouldValidate: true })}
                >
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    {BLOOD_GROUPS.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Date of birth" error={errors.dob?.message as string}>
                <Input type="date" {...form.register("dob")} />
              </Field>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="City" error={errors.city?.message as string}>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input className="pl-9" placeholder="Khartoum" {...form.register("city")} />
            </div>
          </Field>
          {role === "PATIENT" && (
            <Field label="State" error={errors.state?.message as string}>
              <Input placeholder="Khartoum" {...form.register("state")} />
            </Field>
          )}
        </div>

        {serverError ? (
          <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">{serverError}</p>
        ) : null}

        <Button type="submit" className="w-full" disabled={registerMutation.isPending}>
          {registerMutation.isPending ? (
            <><Loader2 className="size-4 animate-spin" /> Creating account…</>
          ) : (
            <>Create account <ArrowRight className="size-4" /></>
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-xs text-muted-foreground">
        Already have an account?{" "}
        <button type="button" className="font-medium text-foreground underline-offset-2 hover:underline"
          onClick={() => navigate("/login")}>Sign in</button>
      </p>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
      {error ? <p className="text-xs text-destructive" role="alert">{error}</p> : null}
    </div>
  );
}
```

`@/components/ui/select` already exists in the project (`src/components/ui/select.tsx`). The `role: "DOCTOR" | "PATIENT"` discriminated-union typing means the doctor-only and patient-only fields are type-safe — the `as RegisterInput` cast on `defaultValues` is just to satisfy the union before the user picks a role.

---

## 5. Phase 4 — Landing page (the "prompt to create an account")

### 5.1 `src/features/auth/ui/LandingPage.tsx` (new file)

A full-bleed hero. Three CTAs: **Create your account** (primary, → `/register`), **I already have an account** (ghost, → `/login`), and a short feature row. Logged-in users never see this page — the guard sends them to `/dashboard`.

```tsx
"use client";

import { ArrowRight, Activity, Bell, HeartPulse, ShieldCheck, Stethoscope, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppRouter } from "@/core/router";

export default function LandingPage() {
  const { navigate } = useAppRouter();
  return (
    <div className="min-h-svh bg-brand-gradient text-white">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-xl bg-white/15">
            <HeartPulse className="size-5" />
          </span>
          <span className="text-lg font-semibold">Health &amp; Beyond</span>
        </div>
        <Button variant="ghost" className="text-white hover:bg-white/10 hover:text-white"
          onClick={() => navigate("/login")}>
          Sign in
        </Button>
      </header>

      <main className="mx-auto max-w-3xl px-6 pt-16 pb-24 text-center">
        <p className="inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-medium tracking-wide">
          Web edition · Sudan
        </p>
        <h1 className="mt-6 text-4xl font-semibold leading-tight sm:text-5xl">
          Your health, beyond the clinic visit.
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-base text-white/85">
          Track medical records, find health events near you and stay on top of
          appointments — all in one secure place.
        </p>

        <div className="mt-9 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <Button size="lg" className="w-full sm:w-auto" onClick={() => navigate("/register")}>
            Create your account <ArrowRight className="size-4" />
          </Button>
          <Button size="lg" variant="outline"
            className="w-full border-white/40 bg-white/5 text-white hover:bg-white/10 hover:text-white sm:w-auto"
            onClick={() => navigate("/login")}>
            I already have an account
          </Button>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-4 text-left sm:grid-cols-3">
          <Feature icon={<User className="size-5" />} title="For patients"
            body="View your history, blood group and upcoming appointments any time." />
          <Feature icon={<Stethoscope className="size-5" />} title="For doctors"
            body="Add records, scan patient QR cards and browse disease trends by city." />
          <Feature icon={<ShieldCheck className="size-5" />} title="Private by default"
            body="Your data stays on your own device in this demo edition." />
        </div>
      </main>
    </div>
  );
}

function Feature({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-white/15 bg-white/5 p-5">
      <span className="flex size-9 items-center justify-center rounded-xl bg-white/15">{icon}</span>
      <h3 className="mt-3 text-sm font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-white/80">{body}</p>
    </div>
  );
}
```

### 5.2 Wire it in (already done in §4.1 / §4.2)

The route entry `{ path: "/", public: true, fullBleed: true, element: <LandingPage /> }` and the guard change (`if (path === "/" && user) …`) together produce this behaviour:

| Visitor state | URL `/` behaviour |
|---|---|
| Not signed in | Stays on `/`, sees the landing hero with "Create your account" CTA. |
| Signed in | Redirected to `/dashboard` (same as today). |

---

## 6. Phase 5 — Sudanese seed data

### 6.1 The big gotcha: editing `seed.ts` is not enough

`src/server/seed.ts` contains:

```ts
const existing = await db.user.count();
if (existing > 0) return; // already seeded
```

The `db/custom.db` shipped in the zip is **already seeded** with Indian data, so changing the `DOCTORS`/`PATIENTS`/`RECORDS`/`EVENTS`/`NOTIFICATIONS` arrays has **zero effect** until you reset the DB. Phase 6 covers the reset. For now, just edit the arrays.

### 6.2 Every place a name or city appears (so nothing is missed)

| Where | Fields to change |
|---|---|
| `DOCTORS` array | `name`, `email`, `phone`, `hospital`, `city` (5 fields × 4 rows) |
| `PATIENTS` array | `name`, `email`, `phone`, `city`, `state` (5 fields × 12 rows). **Keep `id` and `patientId` stable** so the `RECORDS` cross-references still resolve. |
| `RECORDS` array | column 2 (`city`), column 3 (`state`), column 4 (`doctorName`) — see the mapping tables below. |
| `EVENTS` array | column 1 (`organizer`), column 5 (`address`), column 6 (`city`). |
| `NOTIFICATIONS` array | `body` text mentions patient/doctor names and venues ("Priya Sharma", "Alex Rivera", "Dr. Aarav Mehta", "Sun Clinic, Mumbai", "Bandra West"). |
| `src/features/auth/ui/LoginPage.tsx` | `DEMO_ACCOUNTS` array — change the two demo emails/passwords (or keep the same passwords but new emails). |
| Anywhere else | Run a project-wide search for `Mumbai`, `Delhi`, `Pune`, `Bandra`, `Dr. Mehta`, `alex.rivera`, `priya.sharma`, `Sun Clinic`, `+91` and replace. (The dashboard, records and events pages read from the DB, so they update automatically once the seed changes.) |

### 6.3 Sudanese city → state reference (use this for both `PATIENTS.city/state` and `RECORDS` columns 2/3)

| City | State (Sudan) |
|---|---|
| Khartoum | Khartoum |
| Omdurman | Khartoum |
| Bahri | Khartoum |
| Port Sudan | Red Sea |
| Kassala | Kassala |
| Gedaref | Gedaref |
| Wad Madani | Gezira |
| Sennar | Sennar |
| Kusti | White Nile |
| El Obeid | North Kordofan |
| Nyala | South Darfur |
| El Fasher | North Darfur |
| Atbara | River Nile |
| Shendi | River Nile |
| Dongola | Northern |

Phone format: Sudan country code `+249`, mobile numbers are 9 digits after the code (e.g. `+249 91 234 5678`). `91`/`92` are Zain, `90` is MTN — pick any.

### 6.4 Replacement `DOCTORS` array (paste into `src/server/seed.ts`)

```ts
const DOCTORS: SeedDoctor[] = [
  { id: "D1001", name: "Dr. Mohamed Ahmed Al-Hassan",  email: "mohamed.alhassan@healthandbeyond.xyz",  password: "Doctor@123", phone: "+249 91 234 5678", qualification: "MBBS, MD (Internal Medicine)", specialization: "Internal Medicine", years: 12, hospital: "Khartoum Teaching Hospital", city: "Khartoum" },
  { id: "D1002", name: "Dr. Nafisa Ali Ibrahim",       email: "nafisa.ibrahim@healthandbeyond.xyz",   password: "Doctor@123", phone: "+249 91 876 5432", qualification: "MBBS, DCH (Pediatrics)",        specialization: "Pediatrics",      years: 8,  hospital: "Jaafar Ibn Oaf Pediatric Hospital", city: "Khartoum" },
  { id: "D1003", name: "Dr. Abdelrahman Babiker Adam", email: "abdelrahman.babiker@healthandbeyond.xyz", password: "Doctor@123", phone: "+249 92 345 6789", qualification: "MBBS, MS (Orthopaedics)",       specialization: "Orthopaedics",    years: 15, hospital: "Soba University Hospital",          city: "Bahri" },
  { id: "D1004", name: "Dr. Amira Osman El-Tayeb",     email: "amira.osman@healthandbeyond.xyz",     password: "Doctor@123", phone: "+249 90 456 7890", qualification: "MBBS, MD (Dermatology)",        specialization: "Dermatology",     years: 6,  hospital: "Skin & Sun Clinic",                city: "Port Sudan" },
];
```

> Note: the seed runner sets `state: "—"` for doctors (see the `...DOCTORS.map((d) => ({ … state: "—" }))` block). That is unchanged.

### 6.5 Replacement `PATIENTS` array

`id` and `patientId` are kept **identical** to the originals so `RECORDS` (which keys off `patientId`) still resolves. Only `name`, `email`, `phone`, `city`, `state` change; `bloodGroup`, `dob`, `cardIssued` are kept.

```ts
const PATIENTS: SeedPatient[] = [
  { id: "U2001", name: "Ahmed Elsayed Ibrahim",      email: "ahmed.elsayed@healthandbeyond.xyz",    password: "Patient@123", phone: "+249 91 222 1100", patientId: "249874672148", bloodGroup: "O+",  dob: "1996-08-14", city: "Khartoum",    state: "Khartoum",       cardIssued: true  },
  { id: "U2002", name: "Fatma Hassan Adam",          email: "fatma.hassan@healthandbeyond.xyz",    password: "Patient@123", phone: "+249 91 333 2200", patientId: "731502486912", bloodGroup: "A+",  dob: "1994-03-22", city: "Omdurman",    state: "Khartoum",       cardIssued: true  },
  { id: "U2003", name: "Mohamed Al-Amin Osman",      email: "mohamed.alamin@healthandbeyond.xyz",  password: "Patient@123", phone: "+249 92 444 3300", patientId: "518394207365", bloodGroup: "B+",  dob: "1988-11-02", city: "Khartoum",    state: "Khartoum",       cardIssued: true  },
  { id: "U2004", name: "Sara Abdelrahman Babiker",   email: "sara.abdelrahman@healthandbeyond.xyz", password: "Patient@123", phone: "+249 90 555 4400", patientId: "602719843571", bloodGroup: "AB+", dob: "1999-01-17", city: "Bahri",       state: "Khartoum",       cardIssued: true  },
  { id: "U2005", name: "Youssef Ibrahim Al-Sadig",   email: "youssef.ibrahim@healthandbeyond.xyz", password: "Patient@123", phone: "+249 91 666 5500", patientId: "158034279614", bloodGroup: "O-",  dob: "1992-06-05", city: "Wad Madani",  state: "Gezira",         cardIssued: true  },
  { id: "U2006", name: "Amna Al-Fadil Mohamed",      email: "amna.alfadil@healthandbeyond.xyz",    password: "Patient@123", phone: "+249 92 777 6600", patientId: "847125036928", bloodGroup: "A-",  dob: "1997-09-30", city: "Khartoum",    state: "Khartoum",       cardIssued: true  },
  { id: "U2007", name: "Osman Khalid Taha",          email: "osman.khalid@healthandbeyond.xyz",   password: "Patient@123", phone: "+249 91 888 7700", patientId: "390516824713", bloodGroup: "B+",  dob: "1985-02-11", city: "Omdurman",    state: "Khartoum",       cardIssued: true  },
  { id: "U2008", name: "Huda Mustafa Ali",            email: "huda.mustafa@healthandbeyond.xyz",    password: "Patient@123", phone: "+249 90 999 8800", patientId: "716398205847", bloodGroup: "O+",  dob: "2001-07-24", city: "Port Sudan",  state: "Red Sea",        cardIssued: true  },
  { id: "U2009", name: "Tariq Faroug Adam",          email: "tariq.faroug@healthandbeyond.xyz",   password: "Patient@123", phone: "+249 91 111 9900", patientId: "504827193615", bloodGroup: "A+",  dob: "1990-12-08", city: "Kassala",     state: "Kassala",        cardIssued: true  },
  { id: "U2010", name: "Mai Abdelkarim Salim",       email: "mai.abdelkarim@healthandbeyond.xyz",  password: "Patient@123", phone: "+249 92 222 1010", patientId: "928503716482", bloodGroup: "AB-", dob: "1993-04-19", city: "Nyala",       state: "South Darfur",   cardIssued: true  },
  { id: "U2011", name: "Bakri Al-Sadig Nour",         email: "bakri.alsadig@healthandbeyond.xyz",  password: "Patient@123", phone: "+249 90 333 2020", patientId: "273618405937", bloodGroup: "B-",  dob: "2000-10-03", city: "El Obeid",    state: "North Kordofan", cardIssued: true  },
  { id: "U2012", name: "Al-Zahra Ibrahim Abdo",       email: "alzahra.ibrahim@healthandbeyond.xyz", password: "Patient@123", phone: "+249 91 444 3030", patientId: "615094827361", bloodGroup: "O+",  dob: "1998-05-27", city: "Atbara",      state: "River Nile",     cardIssued: false },
];
```

### 6.6 `RECORDS` — two mapping tables, then a find-and-replace

The `RECORDS` array stores `[patientId, disease, city, state, doctorName, date, description, prescription]`. Disease, date, description and prescription columns are clinically generic and stay as-is. Only **city (col 2)**, **state (col 3)** and **doctorName (col 4)** need rewriting.

**City mapping** (old Indian city → Sudanese city; old state → Sudanese state):

| Old city | Old state | New city | New state |
|---|---|---|---|
| Mumbai | Maharashtra | Khartoum | Khartoum |
| Delhi | Delhi | Omdurman | Khartoum |
| Pune | Maharashtra | Wad Madani | Gezira |
| Jaipur | Rajasthan | Bahri | Khartoum |
| Chennai | Tamil Nadu | Atbara | River Nile |
| Bengaluru | Karnataka | El Obeid | North Kordofan |
| Hyderabad | Telangana | Nyala | South Darfur |
| Ahmedabad | Gujarat | Kassala | Kassala |
| Kolkata | West Bengal | Port Sudan | Red Sea |

> A record's `city`/`state` is the **consultation location**, not the patient's home city — it is normal for them to differ (the patient may have travelled). The dashboard "records by city" chart will therefore show a healthy spread across Sudanese cities.

**Doctor-name mapping** (old → new; replace every `Dr. <old>` in column 4):

| Old doctorName | New doctorName |
|---|---|
| Dr. Aarav Mehta | Dr. Mohamed Ahmed Al-Hassan |
| Dr. Nisha Rao | Dr. Nafisa Ali Ibrahim |
| Dr. Samuel Fernandes | Dr. Abdelrahman Babiker Adam |
| Dr. Kavya Iyer | Dr. Amira Osman El-Tayeb |

Apply with **three** project-wide find-and-replace passes (in VS Code: `Ctrl+Shift+H` / `Cmd+Shift+H`):

1. City/state pairs in `RECORDS` — do the 9 rows of the city table as literal replacements (e.g. replace `"Mumbai", "Maharashtra"` → `"Khartoum", "Khartoum"`). Because the `RECORDS` tuples always list city then state, this is unambiguous.
2. Doctor names — 4 literal replacements.
3. Search for any remaining `Mumbai`, `Delhi`, `Pune`, `Jaipur`, `Chennai`, `Bengaluru`, `Hyderabad`, `Ahmedabad`, `Kolkata`, `Maharashtra`, `Rajasthan`, `Tamil Nadu`, `Karnataka`, `Telangana`, `Gujarat`, `West Bengal`, `+91 ` and clean up.

### 6.7 Replacement `EVENTS` array (six Sudanese events — cleaner than mapping)

```ts
const EVENTS: SeedEvent[] = [
  ["Morning Yoga & Wellness Session", "Blue Nile Wellness Initiative", "2026-11-19", "06:30 - 08:00", "Sunrise yoga and guided breathing session open to all fitness levels. Bring a mat; a limited number are available at the venue for first-timers. Free registration on the spot.", "Al-Mogran Family Park, Confluence Street, Khartoum", "Khartoum"],
  ["Free Diabetes Screening Camp", "Health & Beyond Foundation", "2026-11-22", "09:00 - 13:00", "Free HbA1c and random blood sugar checks with a follow-up consult from our internal medicine team. Fasting of 8 hours is preferred for accurate results.", "Khartoum Teaching Hospital, Gamhoria Street, Khartoum", "Khartoum"],
  ["Mental Health Awareness Workshop", "Nile MindCare Collective", "2026-11-28", "15:00 - 17:00", "An interactive workshop on managing stress, sleep and screen burnout. Includes a short mindfulness practice and a Q&A with practising counsellors.", "Al-Ahfad University Hall, Omdurman", "Omdurman"],
  ["Blood Donation Drive", "Sudanese Red Crescent Society", "2026-12-05", "10:00 - 16:00", "Donors must be 18-65, weigh over 50kg and carry a photo ID. Refreshments and a donor certificate are provided. Last donation should be at least 3 months ago.", "Bahri Cultural Centre, Nile Street, Bahri", "Bahri"],
  ["Polio & Vaccination Awareness Day", "Federal Ministry of Health", "2026-12-12", "08:00 - 14:00", "Free polio and routine childhood vaccinations. Carry your child's health card or any government ID. Wheelchair access is available at Gate 2.", "Port Sudan Civic Centre, Beja Street, Port Sudan", "Port Sudan"],
  ["Child Nutrition Camp", "Health & Beyond Foundation", "2026-12-19", "11:00 - 15:00", "Growth and nutrition assessment for children under 10, with diet plans from our pediatrics team. Parents receive a printed report the same day.", "Jaafar Ibn Oaf Hospital, Airport Road, Khartoum", "Khartoum"],
];
```

### 6.8 Replacement `NOTIFICATIONS` array

Only the `body` text changes — names and venues are Sudanese now. `userId`, `title`, `type`, `date`, `isRead` stay.

```ts
const NOTIFICATIONS: SeedNotification[] = [
  ["D1001", "Appointment confirmed",  "Fatma Hassan booked a follow-up for diabetes management on 18 Nov at 10:30.", "appointment", "2026-11-12", false],
  ["D1001", "Lab results ready",      "Ahmed Elsayed's vitamin D panel is available for review in the records tab.", "record",      "2026-11-10", false],
  ["D1001", "Weekly summary ready",   "You added 6 new patient records this week. The disease charts have been refreshed.", "system",  "2026-11-08", true],
  ["D1001", "Password policy update", "Clinic accounts must rotate passwords every 90 days as per the new security policy.", "system",  "2026-11-01", true],
  ["U2001", "Upcoming appointment",   "Dr. Mohamed Ahmed Al-Hassan on 18 Nov at 10:30 — Khartoum Teaching Hospital, Khartoum. Please carry your health card.", "appointment", "2026-11-12", false],
  ["U2001", "Health event near you",  "Free Diabetes Screening Camp on 22 Nov at Khartoum Teaching Hospital — walk-ins welcome from 09:00.", "event",   "2026-11-11", false],
  ["U2001", "New record added",       "Dr. Mohamed added a bronchitis record to your history on 6 May with a full prescription.", "record",  "2026-05-06", true],
];
```

### 6.9 Hash seeded passwords at seed time — update `run()` in `seed.ts`

Top of file, add the import:

```ts
import { hashPassword } from "@/server/password";
```

Inside `run()`, after the `if (existing > 0) return;` guard, pre-hash the passwords before `createMany` (because `createMany` does not await per-row):

```ts
const doctors = await Promise.all(
  DOCTORS.map(async (d) => ({ ...d, password: await hashPassword(d.password) })),
);
const patients = await Promise.all(
  PATIENTS.map(async (p) => ({ ...p, password: await hashPassword(p.password) })),
);

await db.user.createMany({
  data: [
    ...doctors.map((d) => ({
      id: d.id, role: "DOCTOR", name: d.name, email: d.email, password: d.password,
      phone: d.phone, qualification: d.qualification, specialization: d.specialization,
      yearsExperience: d.years, hospital: d.hospital, city: d.city, state: "—",
    })),
    ...patients.map((p) => ({
      id: p.id, role: "PATIENT", name: p.name, email: p.email, password: p.password,
      phone: p.phone, patientId: p.patientId, bloodGroup: p.bloodGroup, dob: p.dob,
      city: p.city, state: p.state, cardIssued: p.cardIssued,
    })),
  ],
});
```

Leave the `patientRecord`, `healthEvent` and `notification` `createMany` blocks unchanged — they reference the new arrays automatically.

### 6.10 Update the demo-account chips — `src/features/auth/ui/LoginPage.tsx`

```ts
const DEMO_ACCOUNTS = [
  { role: "DOCTOR"  as const, label: "Doctor",  email: "mohamed.alhassan@healthandbeyond.xyz", password: "Doctor@123"  },
  { role: "PATIENT" as const, label: "Patient", email: "ahmed.elsayed@healthandbeyond.xyz",   password: "Patient@123" },
];
```

---

## 7. Phase 6 — Reset the database, re-seed, and QA

### 7.1 Reset the DB (the step that makes the seed edits actually take effect)

```bash
# from the project root
rm db/custom.db                 # delete the old pre-seeded SQLite file
npx prisma db push              # recreate all tables from schema.prisma
npx prisma generate             # regenerate the Prisma client (safe to re-run)
npm run dev                     # or: npx next dev -p 3000  (Windows cmd)
```

The first API request triggers `ensureSeeded()` → `run()` → finds `user.count() === 0` → seeds with the new Sudanese data and hashed passwords. Open `http://localhost:3000` and you should land on the new landing page.

> **Keeping user-created data (optional, advanced).** If you later want to re-seed without nuking accounts your users registered, add a `SeedMeta` model (`model SeedMeta { key String @id, value String }`), write `SEED_VERSION = "2026-11-sd"` after seeding, and at the top of `run()` compare the stored version to the expected one — if they differ, `db.deleteMany({})` on the four tables and reseed. Not needed for the local demo.

### 7.2 QA checklist (run through every item)

| # | Action | Expected result |
|---|---|---|
| 1 | Visit `http://localhost:3000` while signed out | Lands on the new landing page with "Create your account" CTA. |
| 2 | Click "Create your account" | Routes to `/register`; the role switcher defaults to Patient. |
| 3 | Switch to Doctor | Doctor-only fields (qualification, specialization, hospital, years) appear; patient-only fields (blood group, DOB, state) disappear. |
| 4 | Submit with an empty form | Inline Zod errors appear next to each missing field; no API call is made. |
| 5 | Register a new patient `sara.test@hb.xyz / Password1`, city "Khartoum", state "Khartoum" | Toast "Account created"; redirected to `/dashboard`; header shows the new name. |
| 6 | Sign out, register a new doctor `dr.test@hb.xyz / Password1` | Same as #5; doctor can access `/records/new` and `/scan` (patient cannot). |
| 7 | Register again with `sara.test@hb.xyz` | Server error "An account with that email already exists." (HTTP 409). |
| 8 | Sign in with `mohamed.alhassan@healthandbeyond.xyz / Doctor@123` | Works — the seeded doctor's hashed password verifies. |
| 9 | Sign in with `ahmed.elsayed@healthandbeyond.xyz / Patient@123` | Works — the seeded patient's hashed password verifies. |
| 10 | Open the dashboard | "Records by city" chart shows Sudanese cities (Khartoum, Omdurman, Bahri, Port Sudan, …). |
| 11 | Open Records | Every record shows a Sudanese patient name, a Sudanese city/state, and a Sudanese doctor name. |
| 12 | Open a patient's detail | History rows show Sudanese cities and the new doctor names. |
| 13 | Open Events | Six Sudanese events with Sudanese venues (Al-Mogran, Khartoum Teaching Hospital, …). |
| 14 | Open Notifications (as the seeded patient U2001) | Notifications reference "Dr. Mohamed Ahmed Al-Hassan", "Khartoum Teaching Hospital" — no Indian names. |
| 15 | Export records to CSV/PDF (if the export feature exists) | Exported file contains Sudanese names and cities. |
| 16 | Sign in, then visit `/` | Redirected to `/dashboard` (you do not see the landing page while logged in). |
| 17 | Sign out, visit `/register` directly | Renders the register form (deep link works). |
| 18 | DB inspection | `npx prisma studio` → `User` table: 4+ seeded doctors and 12+ seeded patients, all with Sudanese names; `password` column starts with `$2a$` (bcrypt). |

---

## 8. Rollout notes

- **Commit order** (suggested, one PR per phase):
  1. `chore(auth): add bcryptjs and password helpers` (Phase 1)
  2. `feat(auth): register endpoint + hashed login` (Phases 2 + 3.3 + 3.4)
  3. `feat(auth): register UI + landing page` (Phases 3.1–3.2, 4, 5)
  4. `chore(seed): Sudanese names, cities, phones + hashed seed passwords` (Phase 6)
  5. `chore(db): reset and re-seed` (Phase 7 — the `db/custom.db` change is a binary; commit it so the freshly-seeded file is what others clone.)
- **Windows caveat:** the `npm run dev` script uses `tee` (`next dev -p 3000 2>&1 | tee dev.log`), which does not exist in `cmd.exe`. On Windows use `npx next dev -p 3000` directly, or run the project in WSL/Git Bash.
- **Turbopack cache:** if you see stale type errors after adding the new files, stop the dev server, delete `.next/`, and restart.
- **`prisma generate` after schema edits:** any change to `schema.prisma` requires `npx prisma generate` before the new fields show up on `@prisma/client`. The dev server picks up the regenerated client on next request.
- **Email domain:** this methodology keeps `@healthandbeyond.xyz` so the demo "one-click login" pattern is consistent. If you want a Sudanese domain (`@healthbeyond.sd`), do a project-wide replace of `healthandbeyond.xyz` last, after the seed arrays are updated, and re-run the reset step.

---

## 9. Affected-files matrix (quick reference)

| File | Phase | Change |
|---|---|---|
| `package.json` | 1 | add `bcryptjs` + `@types/bcryptjs` |
| `src/server/password.ts` | 1 | **new** — `hashPassword`, `verifyPassword` (with backward-compat) |
| `prisma/schema.prisma` | 1 | (optional) add `createdAt` to `User` |
| `src/features/auth/api.ts` | 2 | add `registerInputSchema`, `register()` |
| `src/features/auth/hooks.ts` | 2 | add `useRegister()` |
| `src/app/api/auth/register/route.ts` | 2 | **new** — `POST` handler |
| `src/app/api/auth/login/route.ts` | 2 | swap plain compare → `verifyPassword` |
| `src/features/auth/ui/RegisterPage.tsx` | 3 | **new** — registration form |
| `src/core/router/routes.tsx` | 3, 4 | add `/` and `/register` routes; add `fullBleed?: boolean` to `AppRoute` |
| `src/core/router/AppRouter.tsx` | 4 | guard `/` only when logged in; render `fullBleed` routes without `AuthLayout` |
| `src/features/auth/ui/LandingPage.tsx` | 4 | **new** — hero with "Create your account" CTA |
| `src/features/auth/ui/LoginPage.tsx` | 5 | update `DEMO_ACCOUNTS` emails |
| `src/server/seed.ts` | 5 | replace `DOCTORS`, `PATIENTS`, `EVENTS`, `NOTIFICATIONS`; map `RECORDS` city/state/doctor; hash passwords at seed time |
| `db/custom.db` | 6 | delete + `prisma db push` to re-seed with the new data |
