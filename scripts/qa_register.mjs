#!/usr/bin/env node
/**
 * API QA for registration + Sudanese seed data.
 * Exercises the methodology's QA checklist items 4-15 (API side).
 */
const BASE = "http://localhost:3000/api";
let failures = 0;

async function call(method, path, { body, token } = {}) {
  const headers = { "content-type": "application/json" };
  if (token) headers.authorization = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = await res.json().catch(() => null);
  return { status: res.status, json };
}

function check(name, cond, detail = "") {
  const ok = Boolean(cond);
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

const INDIAN = /Mumbai|Delhi|Pune|Jaipur|Chennai|Bengaluru|Hyderabad|Ahmedabad|Kolkata|Maharashtra|Rajasthan|Tamil Nadu|Karnataka|Telangana|Gujarat|West Bengal|Mehta|Nisha Rao|Fernandes|Kavya Iyer|Priya Sharma|Alex Rivera|\+91 /;

// Unique per run so the script is idempotent against a shared DB.
const RUN = Date.now().toString(36);
const PATIENT_EMAIL = `sara.test.${RUN}@hb.xyz`;
const DOCTOR_EMAIL = `dr.test.${RUN}@hb.xyz`;

// 1. Seeded doctor login (hashed password verify)
const doc = await call("POST", "/auth/login", {
  body: { role: "DOCTOR", email: "mohamed.alhassan@healthandbeyond.xyz", password: "Doctor@123" },
});
check("login seeded doctor (hashed)", doc.status === 200 && doc.json?.token, doc.status === 200 ? "" : JSON.stringify(doc.json));
const docToken = doc.json?.token;

// 2. Seeded patient login
const pat = await call("POST", "/auth/login", {
  body: { role: "PATIENT", email: "ahmed.elsayed@healthandbeyond.xyz", password: "Patient@123" },
});
check("login seeded patient (hashed)", pat.status === 200 && pat.json?.token, JSON.stringify(pat.json).slice(0, 120));
const patToken = pat.json?.token;
const patId = pat.json?.user?.id;

// 3. Wrong password -> 401
const bad = await call("POST", "/auth/login", {
  body: { role: "PATIENT", email: "ahmed.elsayed@healthandbeyond.xyz", password: "wrong" },
});
check("wrong password -> 401", bad.status === 401, `got ${bad.status}`);

// 3. Baseline stats before registrations (for the delta check later)
const base = await call("GET", "/stats", { token: docToken });

// 4. Register a new patient -> 201 + token + auto-login contract
const regPat = await call("POST", "/auth/register", {
  body: {
    role: "PATIENT", name: "Sara Kamal Test", email: PATIENT_EMAIL,
    password: "Password1", phone: "+249 91 000 1111", city: "Khartoum",
    state: "Khartoum", bloodGroup: "O+", dob: "1995-05-10",
  },
});
check("register patient -> 201 + token + user", regPat.status === 201 && regPat.json?.token && regPat.json?.user?.role === "PATIENT", JSON.stringify(regPat.json).slice(0, 120));

// 5. Register a new doctor -> 201
const regDoc = await call("POST", "/auth/register", {
  body: {
    role: "DOCTOR", name: "Dr. Kamal Test", email: DOCTOR_EMAIL,
    password: "Password1", phone: "+249 91 000 2222", city: "Khartoum",
    qualification: "MBBS", specialization: "General Medicine", hospital: "Test Hospital", yearsExperience: 5,
  },
});
check("register doctor -> 201 + token", regDoc.status === 201 && regDoc.json?.token, JSON.stringify(regDoc.json).slice(0, 120));

// 6. Duplicate email -> 409
const dup = await call("POST", "/auth/register", {
  body: {
    role: "PATIENT", name: "Sara Kamal Test", email: PATIENT_EMAIL,
    password: "Password1", phone: "+249 91 000 1111", city: "Khartoum",
    state: "Khartoum", bloodGroup: "O+", dob: "1995-05-10",
  },
});
check("duplicate email -> 409", dup.status === 409, `got ${dup.status}`);

// 7. Validation failure -> 400
const inv = await call("POST", "/auth/register", {
  body: { role: "PATIENT", name: "Sara Kamal Test", email: "not-an-email", password: "Password1", phone: "+249 91 000 1111", city: "Khartoum", state: "Khartoum", bloodGroup: "O+", dob: "1995-05-10" },
});
check("invalid email -> 400", inv.status === 400, `got ${inv.status} ${JSON.stringify(inv.json).slice(0,80)}`);

// 8. Login with the newly registered (hashed) account
const regLogin = await call("POST", "/auth/login", {
  body: { role: "PATIENT", email: PATIENT_EMAIL, password: "Password1" },
});
check("login newly registered (hashed)", regLogin.status === 200 && regLogin.json?.token, `got ${regLogin.status}`);

// 9. Records (doctor view) — Sudanese names/cities/doctors, no Indian refs
const recs = await call("GET", "/records", { token: docToken });
const recText = JSON.stringify(recs.json);
check("records: 44 seeded", recs.json?.items?.length === 44, `count=${recs.json?.items?.length}`);
check("records: no Indian refs", !INDIAN.test(recText));
check("records: Sudanese doctor name present", recText.includes("Dr. Mohamed Ahmed Al-Hassan"));
check("records: Sudanese city present", recText.includes("Wad Madani") && recText.includes("Port Sudan"));

// 10. Stats diseases — byCity Sudanese
const dis = await call("GET", "/stats/diseases", { token: docToken });
const disText = JSON.stringify(dis.json);
check("stats/diseases: no Indian refs", !INDIAN.test(disText), disText.slice(0, 200));
check("stats/diseases: Khartoum tallied", dis.json?.byCity?.some((c) => c.label === "Khartoum" && c.value === 8));

// 11. Events — Sudanese
const evs = await call("GET", "/events", { token: docToken });
const evText = JSON.stringify(evs.json);
check("events: 6 seeded", evs.json?.items?.length === 6, `count=${evs.json?.items?.length}`);
check("events: no Indian refs", !INDIAN.test(evText));
check("events: Sudanese venues", evText.includes("Al-Mogran") && evText.includes("Khartoum Teaching Hospital"));

// 12. Notifications for seeded patient U2001 — Sudanese text
const nots = await call("GET", "/notifications", { token: patToken });
const notText = JSON.stringify(nots.json);
check("notifications: 3 for U2001", nots.json?.items?.length === 3, `count=${nots.json?.items?.length}`);
check("notifications: no Indian refs", !INDIAN.test(notText));
check("notifications: Sudanese doctor mentioned", notText.includes("Dr. Mohamed Ahmed Al-Hassan"));

// 13. /me for the patient
const me = await call("GET", "/me", { token: patToken });
check("/me: Sudanese name + city", me.json?.name === "Ahmed Elsayed Ibrahim" && me.json?.city === "Khartoum", JSON.stringify(me.json).slice(0, 120));

// 14. /me for the registered test patient (has patientId + blood group)
const meSara = await call("GET", "/me", { token: regPat.json?.token });
check("/me: registered patient has 12-digit patientId", /^\d{12}$/.test(meSara.json?.patientId ?? ""), String(meSara.json?.patientId));

// 15. Stats counts — exactly +1 patient and +1 doctor vs baseline
const stats = await call("GET", "/stats", { token: docToken });
check(
  "stats: +1 patient / +1 doctor vs baseline",
  stats.json?.patients === (base.json?.patients ?? 0) + 1 && stats.json?.doctors === (base.json?.doctors ?? 0) + 1,
  `base ${JSON.stringify(base.json)} -> now ${JSON.stringify(stats.json)}`
);

console.log(failures === 0 ? "\nALL API CHECKS PASSED" : `\n${failures} CHECK(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
