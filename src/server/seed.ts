/**
 * Seed data for the Health & Beyond platform stand-in.
 * Mirrors the original Flutter app's backend (2021-era college project:
 * doctors, patients with 12-digit health-card IDs, medical records,
 * health events and notifications).
 */
import { db } from "@/lib/db";

type SeedDoctor = {
  id: string; name: string; email: string; password: string; phone: string;
  qualification: string; specialization: string; years: number; hospital: string; city: string;
};

type SeedPatient = {
  id: string; name: string; email: string; password: string; phone: string;
  patientId: string; bloodGroup: string; dob: string; city: string; state: string; cardIssued: boolean;
};

// [patientId, disease, city, state, doctor, date, description, prescription]
type SeedRecord = [string, string, string, string, string, string, string, string];
// [title, organizer, date, time, description, address, city]
type SeedEvent = [string, string, string, string, string, string, string];
// [userId, title, body, type, date, isRead]
type SeedNotification = [string, string, string, string, string, boolean];

const DOCTORS: SeedDoctor[] = [
  { id: "D1001", name: "Dr. Aarav Mehta", email: "dr.mehta@healthandbeyond.xyz", password: "Doctor@123", phone: "+91 98200 11223", qualification: "MBBS, MD (General Medicine)", specialization: "Internal Medicine", years: 12, hospital: "Sun Clinic", city: "Mumbai" },
  { id: "D1002", name: "Dr. Nisha Rao", email: "nisha.rao@healthandbeyond.xyz", password: "Doctor@123", phone: "+91 99860 44510", qualification: "MBBS, DNB (Pediatrics)", specialization: "Pediatrics", years: 8, hospital: "Rainbow Children's Clinic", city: "Bengaluru" },
  { id: "D1003", name: "Dr. Samuel Fernandes", email: "samuel.f@healthandbeyond.xyz", password: "Doctor@123", phone: "+91 98220 78451", qualification: "MBBS, MS (Orthopaedics)", specialization: "Orthopaedics", years: 15, hospital: "Fernandes Joint Care", city: "Pune" },
  { id: "D1004", name: "Dr. Kavya Iyer", email: "kavya.iyer@healthandbeyond.xyz", password: "Doctor@123", phone: "+91 98410 33762", qualification: "MBBS, MD (Dermatology)", specialization: "Dermatology", years: 6, hospital: "Skin & Beyond", city: "Chennai" },
];

const PATIENTS: SeedPatient[] = [
  { id: "U2001", name: "Alex Rivera", email: "alex.rivera@healthandbeyond.xyz", password: "Patient@123", phone: "+91 98330 55127", patientId: "249874672148", bloodGroup: "O+", dob: "1996-08-14", city: "Mumbai", state: "Maharashtra", cardIssued: true },
  { id: "U2002", name: "Priya Sharma", email: "priya.sharma@healthandbeyond.xyz", password: "Patient@123", phone: "+91 99110 24863", patientId: "731502486912", bloodGroup: "A+", dob: "1994-03-22", city: "Delhi", state: "Delhi", cardIssued: true },
  { id: "U2003", name: "Rohan Gupta", email: "rohan.gupta@healthandbeyond.xyz", password: "Patient@123", phone: "+91 98118 90324", patientId: "518394207365", bloodGroup: "B+", dob: "1988-11-02", city: "Delhi", state: "Delhi", cardIssued: true },
  { id: "U2004", name: "Meera Nair", email: "meera.nair@healthandbeyond.xyz", password: "Patient@123", phone: "+91 94140 78159", patientId: "602719843571", bloodGroup: "AB+", dob: "1999-01-17", city: "Jaipur", state: "Rajasthan", cardIssued: true },
  { id: "U2005", name: "Arjun Deshmukh", email: "arjun.d@healthandbeyond.xyz", password: "Patient@123", phone: "+91 99220 61743", patientId: "158034279614", bloodGroup: "O-", dob: "1992-06-05", city: "Pune", state: "Maharashtra", cardIssued: true },
  { id: "U2006", name: "Sana Sheikh", email: "sana.sheikh@healthandbeyond.xyz", password: "Patient@123", phone: "+91 98670 44521", patientId: "847125036928", bloodGroup: "A-", dob: "1997-09-30", city: "Mumbai", state: "Maharashtra", cardIssued: true },
  { id: "U2007", name: "Vikram Malhotra", email: "vikram.m@healthandbeyond.xyz", password: "Patient@123", phone: "+91 98730 11284", patientId: "390516824713", bloodGroup: "B+", dob: "1985-02-11", city: "Delhi", state: "Delhi", cardIssued: true },
  { id: "U2008", name: "Ananya Bose", email: "ananya.bose@healthandbeyond.xyz", password: "Patient@123", phone: "+91 98360 77412", patientId: "716398205847", bloodGroup: "O+", dob: "2001-07-24", city: "Kolkata", state: "West Bengal", cardIssued: true },
  { id: "U2009", name: "Karan Patel", email: "karan.patel@healthandbeyond.xyz", password: "Patient@123", phone: "+91 99250 83617", patientId: "504827193615", bloodGroup: "A+", dob: "1990-12-08", city: "Ahmedabad", state: "Gujarat", cardIssued: true },
  { id: "U2010", name: "Divya Reddy", email: "divya.reddy@healthandbeyond.xyz", password: "Patient@123", phone: "+91 91080 55349", patientId: "928503716482", bloodGroup: "AB-", dob: "1993-04-19", city: "Hyderabad", state: "Telangana", cardIssued: true },
  { id: "U2011", name: "Ishaan Verma", email: "ishaan.v@healthandbeyond.xyz", password: "Patient@123", phone: "+91 96860 20147", patientId: "273618405937", bloodGroup: "B-", dob: "2000-10-03", city: "Bengaluru", state: "Karnataka", cardIssued: true },
  { id: "U2012", name: "Tara Menon", email: "tara.menon@healthandbeyond.xyz", password: "Patient@123", phone: "+91 97110 63852", patientId: "615094827361", bloodGroup: "O+", dob: "1998-05-27", city: "Chennai", state: "Tamil Nadu", cardIssued: false },
];

const RECORDS: SeedRecord[] = [
  // Mumbai (8)
  ["249874672148", "Influenza", "Mumbai", "Maharashtra", "Dr. Aarav Mehta", "2021-04-17", "High fever with body aches and dry cough for three days. Temperature 39 C at the clinic.", "Paracetamol 650mg every 8 hours for 3 days, steam inhalation twice daily, hydrate well and rest."],
  ["249874672148", "Migraine", "Mumbai", "Maharashtra", "Dr. Aarav Mehta", "2023-01-09", "Recurring one-sided throbbing headaches with nausea, triggered by screen time and skipped meals.", "Sumatriptan 50mg at onset, magnesium supplement daily, maintain a steady sleep and meal schedule."],
  ["249874672148", "Asthma", "Mumbai", "Maharashtra", "Dr. Nisha Rao", "2025-07-21", "Wheezing and breathlessness after evening runs; peak flow 68 percent of predicted.", "Salbutamol inhaler 2 puffs before exercise, fluticasone 250mcg twice daily, avoid dust exposure."],
  ["847125036928", "Anemia", "Mumbai", "Maharashtra", "Dr. Aarav Mehta", "2022-08-02", "Fatigue and dizziness for a month; hemoglobin 9.2 g/dL with low ferritin.", "Ferrous ascorbate 100mg daily after lunch for 3 months, vitamin C with meals, recheck Hb in 8 weeks."],
  ["847125036928", "Sinusitis", "Mumbai", "Maharashtra", "Dr. Nisha Rao", "2024-03-14", "Facial pressure and thick nasal discharge for ten days; post-nasal drip worse in the morning.", "Saline nasal rinse twice daily, steam at night, montelukast 10mg nightly for 2 weeks."],
  ["847125036928", "Vitamin D Deficiency", "Mumbai", "Maharashtra", "Dr. Kavya Iyer", "2026-01-19", "Persistent tiredness and calf cramps; serum vitamin D 14 ng/mL.", "Cholecalciferol 60,000 IU weekly for 8 weeks then 2,000 IU daily maintenance; 20 minutes of morning sun."],
  ["249874672148", "Food Poisoning", "Mumbai", "Maharashtra", "Dr. Aarav Mehta", "2024-12-01", "Vomiting and diarrhea within hours of eating street food; mild dehydration on exam.", "ORS after every loose stool, bland diet for 48 hours, probiotics twice daily for 5 days."],
  ["847125036928", "Eczema", "Mumbai", "Maharashtra", "Dr. Kavya Iyer", "2025-10-05", "Itchy, dry patches on both forearms that flare in humid weather.", "Cetirizine 10mg at night for itching, moisturizer three times a day, mild fragrance-free soap only."],
  // Delhi (8)
  ["731502486912", "Hypertension", "Delhi", "Delhi", "Dr. Aarav Mehta", "2022-05-11", "BP 158/98 on two visits; headaches in the mornings. No prior medication.", "Amlodipine 5mg once daily, low-salt diet, home BP log twice a week, review after 4 weeks."],
  ["731502486912", "Diabetes", "Delhi", "Delhi", "Dr. Aarav Mehta", "2023-06-28", "Fasting glucose 148 mg/dL, HbA1c 8.1 percent; increased thirst and nocturia.", "Metformin 500mg twice daily with meals, 30-minute walk daily, fasting sugar log, HbA1c in 3 months."],
  ["731502486912", "Anxiety", "Delhi", "Delhi", "Dr. Nisha Rao", "2025-03-09", "Work stress with palpitations and poor sleep for six weeks.", "Breathing exercises twice daily, fixed sleep hours, counseling referral; propranolol 10mg as needed."],
  ["518394207365", "Back Pain", "Delhi", "Delhi", "Dr. Samuel Fernandes", "2024-02-16", "Lower back pain after a gym injury; morning stiffness, no radiation to the legs.", "Hot fomentation twice daily, core strengthening exercises, no heavy lifting for 2 weeks, physiotherapy referral."],
  ["518394207365", "Typhoid", "Delhi", "Delhi", "Dr. Aarav Mehta", "2023-09-04", "Step-ladder fever for a week with abdominal discomfort; Widal test positive.", "Azithromycin 500mg daily for 5 days, soft diet, complete the full course; repeat Widal after 2 weeks."],
  ["518394207365", "Influenza", "Delhi", "Delhi", "Dr. Nisha Rao", "2026-02-11", "Sore throat, fever and chills for two days; two colleagues had similar illness.", "Paracetamol 650mg as needed every 8 hours, warm saline gargles, isolate at home until fever-free for 24 hours."],
  ["390516824713", "Diabetes", "Delhi", "Delhi", "Dr. Aarav Mehta", "2021-11-30", "Routine checkup found HbA1c 7.4 percent; patient overweight with a strong family history.", "Metformin 500mg once daily, 5 percent weight-loss target, dietitian consult, HbA1c in 3 months."],
  ["390516824713", "Hypertension", "Delhi", "Delhi", "Dr. Aarav Mehta", "2025-08-23", "BP 164/100 at follow-up despite amlodipine 5mg; ankle swelling reported.", "Switch to telmisartan 40mg once daily, salt below 5g per day, weekly BP log, review in 4 weeks."],
  // Pune (6)
  ["158034279614", "Bronchitis", "Pune", "Maharashtra", "Dr. Nisha Rao", "2022-12-08", "Productive cough for ten days with low-grade fever; coarse crackles on auscultation.", "Doxycycline 100mg twice daily for 5 days, guaifenesin syrup thrice daily, avoid cold drinks."],
  ["158034279614", "Migraine", "Pune", "Maharashtra", "Dr. Kavya Iyer", "2024-08-17", "Episodic headaches 2-3 times a month with photophobia during attacks.", "Keep a trigger diary, hydration 3L a day, screen breaks every 30 minutes; naproxen 250mg at onset."],
  ["158034279614", "Back Pain", "Pune", "Maharashtra", "Dr. Samuel Fernandes", "2026-03-02", "Mechanical back pain after long bike rides; no red-flag signs on exam.", "Lumbar stretching routine, heat pad 15 minutes nightly, correct bike posture; review if pain persists."],
  ["158034279614", "Influenza", "Pune", "Maharashtra", "Dr. Samuel Fernandes", "2025-01-27", "Fever with chills and myalgia during the seasonal outbreak; rapid flu test positive.", "Oseltamivir 75mg twice daily for 5 days, rest, plenty of fluids, paracetamol for fever."],
  ["158034279614", "Anemia", "Pune", "Maharashtra", "Dr. Nisha Rao", "2026-06-14", "Breathlessness on stairs; Hb 8.9 g/dL with a heavy menstrual history.", "Ferrous sulfate 200mg daily, folic acid 5mg, iron-rich meals; gynecology review and Hb recheck in 6 weeks."],
  ["158034279614", "Conjunctivitis", "Pune", "Maharashtra", "Dr. Kavya Iyer", "2024-05-30", "Red eye with sticky discharge in both eyes; a family member had similar symptoms.", "Moxifloxacin eye drops 4 times daily for 7 days, warm compresses, separate towels; no swimming for a week."],
  // Jaipur (4)
  ["602719843571", "Dengue", "Jaipur", "Rajasthan", "Dr. Aarav Mehta", "2022-10-03", "High fever with retro-orbital pain and a rash; platelets 148,000 on a falling trend.", "Paracetamol only, avoid NSAIDs, daily CBC monitoring, ORS and rest; warning signs explained in detail."],
  ["602719843571", "Sinusitis", "Jaipur", "Rajasthan", "Dr. Nisha Rao", "2025-09-12", "Recurrent sinus congestion three times this year with post-nasal drip.", "Fluticasone nasal spray once daily for 6 weeks, saline rinse, avoid cold air and dust."],
  ["602719843571", "Eczema", "Jaipur", "Rajasthan", "Dr. Kavya Iyer", "2023-04-06", "Dry itchy patches on elbows and knees since the start of winter.", "Triamcinolone 0.1 percent cream twice daily for 2 weeks, ceramide moisturizer, short lukewarm baths."],
  ["602719843571", "Anxiety", "Jaipur", "Rajasthan", "Dr. Nisha Rao", "2026-04-21", "Exam-related anxiety with sleeplessness and reduced appetite.", "Fixed sleep routine, 20 minutes of pranayama daily, no caffeine after 4pm; counselor sessions weekly."],
  // Chennai (4)
  ["615094827361", "Influenza", "Chennai", "Tamil Nadu", "Dr. Kavya Iyer", "2026-08-18", "Fever, sore throat and cough for two days during the monsoon.", "Paracetamol 650mg every 8 hours, warm saline gargles, fluids and rest; review if breathlessness develops."],
  ["615094827361", "Vitamin D Deficiency", "Chennai", "Tamil Nadu", "Dr. Kavya Iyer", "2025-11-02", "Tiredness and body aches; vitamin D 18 ng/mL on a wellness panel.", "Cholecalciferol 60,000 IU weekly for 6 weeks then 1,000 IU daily; add dairy and outdoor activity."],
  ["273618405937", "Asthma", "Chennai", "Tamil Nadu", "Dr. Nisha Rao", "2024-11-26", "Nighttime cough and wheeze during the pollen season; family history of asthma.", "Budesonide-formoterol 200/6 two puffs twice daily, spacer technique taught, avoid known triggers."],
  ["273618405937", "Food Poisoning", "Chennai", "Tamil Nadu", "Dr. Kavya Iyer", "2023-07-19", "Abdominal cramps and watery diarrhea after a wedding buffet.", "ORS 1L over 4 hours, zinc 20mg daily for 10 days, curd rice and bland food; ER if blood in stool."],
  // Bengaluru (4)
  ["273618405937", "Migraine", "Bengaluru", "Karnataka", "Dr. Nisha Rao", "2025-05-08", "Weekly headaches with nausea; worsens with irregular meals and poor sleep.", "Rizatriptan 10mg at onset (max 2 per week), riboflavin 400mg daily, regular meals and 7 hours of sleep."],
  ["273618405937", "Hypertension", "Bengaluru", "Karnataka", "Dr. Samuel Fernandes", "2026-09-15", "Routine screening BP 150/94 on two readings; sedentary desk job.", "Lifestyle modification for 8 weeks first: DASH diet, 10,000 steps daily, salt cut; recheck BP after."],
  ["249874672148", "Bronchitis", "Bengaluru", "Karnataka", "Dr. Nisha Rao", "2026-05-06", "Cough persisting three weeks after a viral infection; occasional wheeze on exam.", "Inhaler as needed, stop smoking completely, review in 3 weeks with spirometry."],
  ["847125036928", "Typhoid", "Bengaluru", "Karnataka", "Dr. Aarav Mehta", "2024-10-11", "Continuous fever for 10 days with rose spots on the trunk; blood culture grew Salmonella typhi.", "Cefixime 200mg twice daily for 14 days, strict hand hygiene, boil drinking water; family screening advised."],
  // Hyderabad (4)
  ["928503716482", "Anemia", "Hyderabad", "Telangana", "Dr. Aarav Mehta", "2025-02-24", "Pallor and fatigue; Hb 8.4 g/dL, low MCV, thalassemia screen negative.", "Ferrous bisglycinate 100mg daily, lemon with iron-rich meals, deworming course; Hb recheck in 6 weeks."],
  ["928503716482", "Sinusitis", "Hyderabad", "Telangana", "Dr. Kavya Iyer", "2026-07-30", "Facial pain and a blocked nose for two weeks; greenish discharge on exam.", "Amoxicillin-clavulanate 625mg thrice daily for 7 days, saline spray, steam inhalation at night."],
  ["928503716482", "Back Pain", "Hyderabad", "Telangana", "Dr. Samuel Fernandes", "2024-01-15", "Neck and upper back pain from long desk hours; no neuro deficits.", "Ergonomic desk setup, chin-tucks and shoulder rolls hourly, heat therapy nightly, screen at eye level."],
  ["928503716482", "Migraine", "Hyderabad", "Telangana", "Dr. Nisha Rao", "2023-12-02", "Classic visual aura followed by a unilateral headache, monthly episodes.", "Topiramate 25mg nightly titrated to 50mg, hydration, sleep hygiene, avoid skipped meals."],
  // Ahmedabad (3)
  ["504827193615", "Diabetes", "Ahmedabad", "Gujarat", "Dr. Aarav Mehta", "2025-04-09", "Polyuria and 4kg weight loss; fasting glucose 182 mg/dL, HbA1c 9.3 percent.", "Metformin 1g twice daily, gliclazide 80mg mornings, structured diet plan, glucose log, review in 2 weeks."],
  ["504827193615", "Influenza", "Ahmedabad", "Gujarat", "Dr. Kavya Iyer", "2024-09-23", "Fever and cough during the seasonal wave; oseltamivir started on day 2.", "Complete the oseltamivir course, paracetamol for fever, isolate 5 days, watch for breathlessness."],
  ["504827193615", "Eczema", "Ahmedabad", "Gujarat", "Dr. Kavya Iyer", "2026-02-07", "Flare of hand eczema during winter; dishwashing worsens it.", "Ointment moisturizer after every wash, cotton gloves for chores, tacrolimus 0.1 percent at night for 2 weeks."],
  // Kolkata (3)
  ["716398205847", "Asthma", "Kolkata", "West Bengal", "Dr. Nisha Rao", "2025-12-13", "Cough-variant asthma; cough worse at night and with cold air.", "Levocetirizine 5mg at night, inhaler prescribed with a spacer, avoid cold drinks and dust."],
  ["716398205847", "Vitamin D Deficiency", "Kolkata", "West Bengal", "Dr. Aarav Mehta", "2024-04-18", "Bone pain and fatigue; vitamin D 12 ng/mL with a sedentary indoor lifestyle.", "Cholecalciferol 60,000 IU weekly for 8 weeks then 1,000 IU daily; add dairy and outdoor activity."],
  ["716398205847", "Influenza", "Kolkata", "West Bengal", "Dr. Samuel Fernandes", "2026-10-24", "Fever with chills and body ache after festival gatherings; rapid test positive.", "Symptomatic care, paracetamol 650mg as needed, fluids 3L a day, rest 5 days; return if oxygen falls below 95 percent."],
];

const EVENTS: SeedEvent[] = [
  ["Yoga & Wellness Morning", "Ayush Wellness Collective", "2026-11-19", "06:30 - 08:00", "Sunrise yoga and guided breathing session open to all fitness levels. Bring a mat; mats are available at the venue for first-timers. Free registration on the spot.", "Cubbon Park, Kasturba Road, Bengaluru", "Bengaluru"],
  ["Free Diabetes Screening Camp", "Health & Beyond Foundation", "2026-11-22", "09:00 - 13:00", "Free HbA1c and random blood sugar checks with a follow-up consult from our internal medicine team. Fasting of 8 hours is preferred for accurate results.", "Community Hall, Linking Road, Bandra West, Mumbai", "Mumbai"],
  ["Mental Health Awareness Workshop", "MindCare Collective", "2026-11-28", "15:00 - 17:00", "An interactive workshop on managing stress, sleep and screen burnout. Includes a short mindfulness practice and a Q&A with practising counsellors.", "Sunrise Auditorium, Fergusson College Road, Pune", "Pune"],
  ["Blood Donation Drive", "Red Cross India", "2026-12-05", "10:00 - 16:00", "Donors must be 18-65, weigh over 50kg and carry a photo ID. Refreshments and a donor certificate are provided. Last donation should be at least 3 months ago.", "Nehru Centre, Dr. Annie Besant Road, Worli, Mumbai", "Mumbai"],
  ["Flu Vaccination Drive", "Municipal Health Department", "2026-12-12", "08:00 - 14:00", "Free influenza vaccination for adults 60+ and priority groups. Carry your health card or any government ID. Wheelchair access is available at Gate 2.", "Shivaji Park, Dadar West, Mumbai", "Mumbai"],
  ["Child Nutrition Camp", "Health & Beyond Foundation", "2026-12-19", "11:00 - 15:00", "Growth and nutrition assessment for children under 10, with diet plans from our pediatrics team. Parents receive a printed report the same day.", "Vastrapur Lake Garden, Ahmedabad", "Ahmedabad"],
];

const NOTIFICATIONS: SeedNotification[] = [
  ["D1001", "Appointment confirmed", "Priya Sharma booked a follow-up for diabetes management on 18 Nov at 10:30.", "appointment", "2026-11-12", false],
  ["D1001", "Lab results ready", "Alex Rivera's vitamin D panel is available for review in the records tab.", "record", "2026-11-10", false],
  ["D1001", "Weekly summary ready", "You added 6 new patient records this week. The disease charts have been refreshed.", "system", "2026-11-08", true],
  ["D1001", "Password policy update", "Clinic accounts must rotate passwords every 90 days as per the new security policy.", "system", "2026-11-01", true],
  ["U2001", "Upcoming appointment", "Dr. Aarav Mehta on 18 Nov at 10:30 — Sun Clinic, Mumbai. Please carry your health card.", "appointment", "2026-11-12", false],
  ["U2001", "Health event near you", "Free Diabetes Screening Camp on 22 Nov at Bandra West — walk-ins welcome from 09:00.", "event", "2026-11-11", false],
  ["U2001", "New record added", "Dr. Mehta added a bronchitis record to your history on 6 May with a full prescription.", "record", "2026-05-06", true],
];

let seeding: Promise<void> | null = null;

async function run(): Promise<void> {
  try {
    const existing = await db.user.count();
    if (existing > 0) return; // already seeded
    const nameByPatientId = new Map(PATIENTS.map((p) => [p.patientId, p.name]));

    await db.user.createMany({
      data: [
        ...DOCTORS.map((d) => ({
          id: d.id, role: "DOCTOR", name: d.name, email: d.email, password: d.password,
          phone: d.phone, qualification: d.qualification, specialization: d.specialization,
          yearsExperience: d.years, hospital: d.hospital, city: d.city, state: "—",
        })),
        ...PATIENTS.map((p) => ({
          id: p.id, role: "PATIENT", name: p.name, email: p.email, password: p.password,
          phone: p.phone, patientId: p.patientId, bloodGroup: p.bloodGroup, dob: p.dob,
          city: p.city, state: p.state, cardIssued: p.cardIssued,
        })),
      ],
    });

    await db.patientRecord.createMany({
      data: RECORDS.map((r) => ({
        patientId: r[0], patientName: nameByPatientId.get(r[0]) ?? r[0], disease: r[1],
        description: r[6], prescription: r[7], city: r[2], state: r[3],
        doctorName: r[4], date: r[5],
      })),
    });

    await db.healthEvent.createMany({
      data: EVENTS.map((e) => ({
        title: e[0], organizer: e[1], date: e[2], time: e[3], description: e[4],
        address: e[5], city: e[6],
      })),
    });

    await db.notification.createMany({
      data: NOTIFICATIONS.map((n) => ({
        userId: n[0], title: n[1], body: n[2], type: n[3], date: n[4], isRead: n[5],
      })),
    });

    console.log("[api] seeded database");
  } catch (err) {
    seeding = null; // allow a retry on the next request
    throw err;
  }
}

/** Lazily seeds the database once per server process. */
export function ensureSeeded(): Promise<void> {
  seeding ??= run();
  return seeding;
}
