// Inspect the current DB: how many users, and are they Sudanese or pre-update?
import { PrismaClient } from "@prisma/client";
const p = new PrismaClient();
const total = await p.user.count();
const docs = await p.user.findMany({
  select: { id: true, role: true, name: true, email: true, city: true, state: true },
  take: 50,
  orderBy: { id: "asc" },
});
const records = await p.patientRecord.count();
const events = await p.healthEvent.count();
const notifs = await p.notification.count();
const pwd = await p.user.findFirst({ where: { email: "ahmed.elsayed@healthandbeyond.xyz" }, select: { password: true } });
const pwdOld = await p.user.findFirst({ where: { email: "alex.rivera@healthandbeyond.xyz" }, select: { password: true } });
console.log("counts:", { total, records, events, notifs });
console.log("first 5 users:", docs.slice(0, 5));
console.log("last 5 users:", docs.slice(-5));
console.log("has Sudanese seed patient (ahmed.elsayed):", Boolean(pwd));
console.log("has old seed patient (alex.rivera):", Boolean(pwdOld));
console.log("password prefix (ahmed.elsayed):", pwd?.password?.slice(0, 4));
await p.$disconnect();
