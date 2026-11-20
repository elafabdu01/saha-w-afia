import { db } from "@/lib/db";
const [users, patients, doctors, records, vax, reqs, notifs, events] = await Promise.all([
  db.user.count(), db.user.count({ where: { role: "PATIENT" } }), db.user.count({ where: { role: "DOCTOR" } }),
  db.patientRecord.count(), db.vaccination.count(), db.accessRequest.count(),
  db.notification.count(), db.healthEvent.count(),
]);
console.log({ users, patients, doctors, records, vax, reqs, notifs, events });
const sample = await db.user.findMany({ where: { role: "PATIENT" }, take: 3, select: { name: true, city: true, state: true, bloodGroup: true, dob: true, lat: true } });
console.log(sample);
