// QA tests for register/login. Response shape: ok(data) returns data at top level,
// fail() returns {error, message}.
const BASE = "http://localhost:3000";

const ts = Date.now();
const patientEmail = `qa.patient.${ts}@test.local`;
const doctorEmail = `qa.doctor.${ts}@test.local`;

async function call(path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => null);
  return { status: res.status, json };
}

function assert(cond, msg) {
  console.log(`${cond ? "PASS" : "FAIL"}  ${msg}`);
  if (!cond) process.exitCode = 1;
}

console.log("--- QA: registration + login ---\n");

// 1. Register a new patient
const r1 = await call("/api/auth/register", {
  role: "PATIENT",
  name: "QA Test Patient",
  email: patientEmail,
  password: "QaTest@1234",
  phone: "+249 91 000 0001",
  city: "Khartoum",
  state: "Khartoum",
  bloodGroup: "O+",
  dob: "1995-04-10",
});
assert(r1.status === 201, `1. patient register returns 201 (got ${r1.status})`);
assert(Boolean(r1.json?.token), "1. patient response has token");
assert(Boolean(r1.json?.user?.id), "1. patient response has user.id");
assert(r1.json?.user?.role === "PATIENT", "1. patient role is PATIENT");

// 2. Register a new doctor
const r2 = await call("/api/auth/register", {
  role: "DOCTOR",
  name: "QA Test Doctor",
  email: doctorEmail,
  password: "QaTest@1234",
  phone: "+249 91 000 0002",
  city: "Omdurman",
  state: "Khartoum",
  qualification: "MBBS, MD (Cardiology)",
  specialization: "Cardiology",
  hospital: "Shaab Teaching Hospital",
  yearsExperience: 7,
});
assert(r2.status === 201, `2. doctor register returns 201 (got ${r2.status})`);
assert(Boolean(r2.json?.token), "2. doctor response has token");
assert(r2.json?.user?.role === "DOCTOR", "2. doctor role is DOCTOR");

// 3. Email conflict
const r3 = await call("/api/auth/register", {
  role: "PATIENT",
  name: "QA Duplicate",
  email: patientEmail,
  password: "QaTest@1234",
  phone: "+249 91 000 0003",
  city: "Khartoum",
  state: "Khartoum",
  bloodGroup: "A+",
  dob: "1990-01-01",
});
assert(r3.status === 409, `3. duplicate email returns 409 (got ${r3.status})`);
assert(r3.json?.error === "EMAIL_TAKEN", "3. error code EMAIL_TAKEN");

// 4. Validation failure
const r4 = await call("/api/auth/register", {
  role: "PATIENT",
  name: "QA Short Pwd",
  email: `qa.short.${ts}@test.local`,
  password: "123",
  phone: "+249 91 000 0004",
  city: "Khartoum",
  state: "Khartoum",
  bloodGroup: "O+",
  dob: "1995-01-01",
});
assert(r4.status === 400, `4. short password returns 400 (got ${r4.status})`);

// 5. Login as the just-registered patient
const r5 = await call("/api/auth/login", {
  role: "PATIENT",
  email: patientEmail,
  password: "QaTest@1234",
});
assert(r5.status === 200, `5. new patient login returns 200 (got ${r5.status})`);
assert(Boolean(r5.json?.token), "5. login response has token");

// 6. Login as the just-registered doctor
const r6 = await call("/api/auth/login", {
  role: "DOCTOR",
  email: doctorEmail,
  password: "QaTest@1234",
});
assert(r6.status === 200, `6. new doctor login returns 200 (got ${r6.status})`);

// 7. Login with the Sudanese doctor demo account
const r7 = await call("/api/auth/login", {
  role: "DOCTOR",
  email: "mohamed.alhassan@healthandbeyond.xyz",
  password: "Doctor@123",
});
assert(r7.status === 200, `7. Sudanese doctor demo login (got ${r7.status})`);
assert(r7.json?.user?.name === "Dr. Mohamed Ahmed Al-Hassan", "7. doctor name matches seed");

// 8. Login with the Sudanese patient demo account
const r8 = await call("/api/auth/login", {
  role: "PATIENT",
  email: "ahmed.elsayed@healthandbeyond.xyz",
  password: "Patient@123",
});
assert(r8.status === 200, `8. Sudanese patient demo login (got ${r8.status})`);
assert(r8.json?.user?.name === "Ahmed Elsayed Ibrahim", "8. patient name matches seed");

// 9. Wrong password
const r9 = await call("/api/auth/login", {
  role: "PATIENT",
  email: "ahmed.elsayed@healthandbeyond.xyz",
  password: "WrongPassword@123",
});
assert(r9.status === 401, `9. wrong password returns 401 (got ${r9.status})`);

// 10. Stats API counts updated (shape: {patients, doctors, healthCards, events})
// DB seed: 10 doctors + 125 patients (+2 registered during this run).
const statsRes = await fetch(`${BASE}/api/stats`, {
  headers: { Authorization: `Bearer ${r6.json.token}` },
});
const statsJson = await statsRes.json();
assert(statsRes.status === 200, `10. /api/stats returns 200 (got ${statsRes.status})`);
assert(statsJson?.doctors >= 11, `10. doctor count >= 11 (got ${statsJson?.doctors})`);
assert(statsJson?.patients >= 126, `10. patient count >= 126 (got ${statsJson?.patients})`);

// 11. Disease-by-city (shape: {byCity: [{label, value}, ...]})
const diseasesRes = await fetch(`${BASE}/api/stats/diseases`, {
  headers: { Authorization: `Bearer ${r6.json.token}` },
});
const diseasesJson = await diseasesRes.json();
assert(diseasesRes.status === 200, `11. /api/stats/diseases returns 200 (got ${diseasesRes.status})`);
const sudanCities = new Set(["Khartoum", "Omdurman", "Bahri", "Port Sudan", "Kassala", "Gedaref", "Wad Madani", "Sennar", "Kusti", "El Obeid", "Nyala", "El Fasher", "Atbara", "Shendi", "Dongola", "Damazin", "Kadugli", "El Geneina", "Ed Daein", "Zalingei"]);
const foundCities = (diseasesJson?.byCity ?? []).map((c) => c.label);
const allSudanese = foundCities.length > 0 && foundCities.every((c) => sudanCities.has(c));
assert(allSudanese, `11. disease cities are Sudanese (${foundCities.join(", ")})`);

// 12. Records list (shape: {items: [...]} with `doctor` field)
// Uses the seeded demo doctor (r7): a freshly registered QA doctor has no records yet.
const recordsRes = await fetch(`${BASE}/api/records`, {
  headers: { Authorization: `Bearer ${r7.json.token}` },
});
const recordsJson = await recordsRes.json();
assert(recordsRes.status === 200, `12. /api/records returns 200 (got ${recordsRes.status})`);
assert((recordsJson?.items?.length ?? 0) > 0, `12. demo doctor has records (got ${recordsJson?.items?.length})`);
const sample = recordsJson?.items?.[0];
assert(Boolean(sample?.doctor?.startsWith("Dr. ")), `12. record has Sudanese doctor name (${sample?.doctor})`);

console.log("\n--- QA complete ---");
