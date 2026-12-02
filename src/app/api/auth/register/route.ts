import { db } from "@/lib/db";
import { ensureSeeded } from "@/server/seed";
import { fail, ok } from "@/server/respond";
import { issueToken, type Role } from "@/server/auth";
import { hashPassword } from "@/server/password";
import { coordsForCity } from "@/server/geo";
import { z } from "zod";

export const dynamic = "force-dynamic";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;

const sharedFields = {
  name: z.string().trim().min(1, "Please enter your full name").min(3, "Name must be at least 3 characters").max(80, "Name is too long (80 characters max)"),
  email: z
    .string()
    .trim()
    .min(1, "Please enter your email address")
    .refine((v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "Please enter a valid email address, like name@example.com"),
  password: z.string().min(1, "Please choose a password").min(8, "Password must be at least 8 characters"),
  phone: z.string().trim().min(1, "Please enter your phone number").min(6, "Phone number looks too short"),
  city: z.string().trim().min(1, "Please select your city"),
};

const registerSchema = z.discriminatedUnion("role", [
  z.object({
    ...sharedFields,
    role: z.literal("DOCTOR"),
    state: z.string().trim().min(1, "Please select your state"),
    qualification: z.string().trim().min(1, "Please enter your medical qualification").min(2).max(80),
    specialization: z.string().trim().min(1, "Please enter your specialization").min(2).max(60),
    hospital: z.string().trim().min(1, "Please enter your hospital or clinic").min(2).max(80),
    yearsExperience: z.coerce
      .number({ message: "Years of experience must be a number" })
      .int("Years of experience must be a whole number")
      .min(0, "Years of experience cannot be negative")
      .max(70, "Years of experience must be 70 or fewer"),
  }),
  z.object({
    ...sharedFields,
    role: z.literal("PATIENT"),
    state: z.string().trim().min(1, "Please select your state"),
    bloodGroup: z.enum(BLOOD_GROUPS, { message: "Select a blood group" }),
    dob: z.string().min(1, "Please enter your date of birth").regex(/^\d{4}-\d{2}-\d{2}$/, "Enter your date of birth as YYYY-MM-DD"),
  }),
]);

/** 12-digit health-card number, uniqueness-checked (mirrors /api/records). */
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
    id = `D${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
    const geo = coordsForCity(data.city);
    await db.user.create({
      data: {
        id, role: "DOCTOR", name: data.name, email, password,
        phone: data.phone, qualification: data.qualification,
        specialization: data.specialization, yearsExperience: data.yearsExperience,
        hospital: data.hospital, city: data.city, state: data.state,
        lat: geo?.lat, lng: geo?.lng, isAvailable: true,
      },
    });
  } else {
    id = `U${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
    const patientId = await genPatientId();
    const geo = coordsForCity(data.city);
    await db.user.create({
      data: {
        id, role: "PATIENT", name: data.name, email, password,
        phone: data.phone, patientId, bloodGroup: data.bloodGroup,
        dob: data.dob, city: data.city, state: data.state, cardIssued: false,
        lat: geo?.lat, lng: geo?.lng,
      },
    });
  }

  // Same response contract as /api/auth/login so the client can signIn() directly.
  const { token, expiresAt } = await issueToken({
    id, role: data.role as Role, name: data.name,
  });
  return ok(
    { token, expiresAt, user: { id, role: data.role, name: data.name, email } },
    201,
  );
}
