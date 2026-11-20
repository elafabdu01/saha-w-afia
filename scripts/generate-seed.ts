/**
 * Generates src/server/seed-data.generated.ts for Health & Beyond.
 * - 119 names from upload/users data.pdf: 113 patients + 6 doctors.
 * - Correct Sudanese state <-> city pairs, coordinates, realistic
 *   medical records, vaccination statuses and demo access requests.
 * Deterministic (seeded LCG) so re-running produces identical data.
 */
import * as bcrypt from "bcryptjs";

// ---------- deterministic RNG ----------
let seed = 20261120;
function rnd(): number {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
}
const ri = (min: number, max: number) => min + Math.floor(rnd() * (max - min + 1));
const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(rnd() * arr.length)];
const chance = (p: number) => rnd() < p;

// ---------- 119 names (users data.pdf, same order) ----------
const NAMES = [
  "Abeer Muhamed Ali Muhamed", "Abrar Adil Abdalla Muhamed", "Abubaker Hassan Abdalla Abdalsater",
  "Ahmed Omer Abdalmutalab Maki", "Ali Atta Muhamed Almadani", "Ali Kamalaldin Ali Ahmed",
  "Ali Sufian Ali Khalid Ali Khalid", "Amel Ali Abaker Ibrahim", "Amira Said Mussa Hashim",
  "Bashaer Bakri Fadul Almuala Mohammed", "Bdi Muhamed Ibrahim Adam Ibrahim",
  "Ehssan Abdalrazig Almamun Ahmed", "Fedaa Jamal Fadlalla Ahmed", "Gada Senin Shogair Abu Habu",
  "Hassan Ahmed Fatehalrahman Ahmed", "Ibrahim Muhamed Salih Muhamed Abdalrahman",
  "Kaltoom Muhamed Ali Ibrahim", "Limia Ahmed RahmaTallah", "Mudather Aziz Ali Muhamed",
  "Muhamed Refaat Abass Abdalrahim", "Muhaned Abdalla Awadalkarim Alaagib", "Muhmaed Omer Muhmed Alnil",
  "Myser Ismaeel Muhamed Ismaeel", "Nadir Mohammed Musa Ahmad", "Nadra Yaser Mohammed Ibrahem",
  "Okasha Mohammed Okasha Mohammed", "Omnia Bader Aldeen Mohammed Ahmed", "Sara Abdalrahim Babeker Muhamed",
  "Tebian Alrashid Salah Muhamed", "Wafa Monzer Ibrahim Ahamed", "Aaisha Ahmed Khalaf alla Osman",
  "Aarif Omer Hassan Ahmed", "Abass Sifaldin Abass Albadwi", "Abdalbasit Muhamed Alfatih Abdalbasit",
  "AbdallaMahmoud Abdalrahim Muhamed", "Abdalrahman Muhamednoor Abdawhab Jibril",
  "AbdAlsalam Salah Eldein Musa Ibrahim", "Abubaker Muhamed Alhassan Ahmed Omer",
  "Abubaker Osman Muhamed Jibril", "Ahmed Asadig Abdalrhman Zain aldin", "Ahmed Hassan Mohammedani Salim",
  "Akram Adam Hassan Ali", "Alsadig Abu Abd algalil Barma", "Arwa Abdurahman Ali Muhamed",
  "Awab Azhari Ahmed Muhamed", "Ayman DafaaAllah Mohammed Hamed", "Bashir Altaher Hassan Osman",
  "Doaa Alhadi Hussin Muhamed", "Duaa Muhamed Reda Osman", "Durwass Ayoub Alzain Muhamed",
  "Elaf Abdalrahman Adam Ibrahim", "Fatima AwadallahDfallah Ibrahim", "Loai Ashraf Osman Alatta",
  "Mazza Ahmed Muhamed Ahmed", "Mohammed AbdAlmoniem Ahmed Abdalla", "Mohaned Abdalmoneim Ahmed",
  "Muhamed Alamaldin Abdalgadir Abdalrahman", "Muhamed Alfatih Alteleb Albuhra",
  "Muhamed Almajzoub Zaroog Almajzoub", "Muhamed Jalal Muhamed Yousif", "Muhamed Jibril Abdalrahan Hussin",
  "Muhanad Amir Muhamed Abdalla", "Mujeeb Ahmed Mohammed Ahmed Sheeban", "Mustafa Jamal Awadalla Alshikh",
  "Omkaltoom Adam Adalla Maken", "Osama Sulaiman Ahmed Almatri", "Osman Abdawhab Abdalgadir Altaher",
  "Osman Albashir Ahmed Albashir", "Raian Nasraldin Abuaagla Muahmed", "Rwan Babeker Ahmed Ibrahim",
  "Rwnag Aljenid Jubaraalla Hametalla", "Sadia Ibahim Yousif Daoud", "Tassnim Yasir Ahmed Yuosif",
  "Tayseer Khalifa Abdalrahman Mohammed", "Trteel Ebrahim Eisa Bkhat", "Waad Badraldin Abdalrassool Abdalla",
  "Wlaa Abdalelah Muhamed Bala", "Yasmin Hussain Ibrahim Hussan", "Yassin Alsaid Ali Ahmed Osman",
  "Yosrria Abdalrahim Ahmed Hamed", "Zubida Hassan Muhamed Almahi", "Abrar Emadaldin Abdalla Muhamed",
  "Ahmed Abdalmoneem Ibrahim Alnoor", "Ahmed Esam Muhamed Ahmed", "Ahmed Makawi Rama alla Ali",
  "Ahmed Muhamed Ahmed Osman", "Ali Alnoor Abdalsabir Jaber", "Aseel Emad Muhamed Altoom",
  "Ayman Alfatih Abdalrahman Alli", "Bushara Abulgasim Awadalata", "Duha Husham Alshikh Hassan",
  "Ebtisam Mustafa Adam Babiker", "Emad Muhamed Alzaki Muhamed", "Entessar Alsadig Idress Alnaeem",
  "Hiba Abdalazim Gasmalla Abdalla", "Ibrahim Muhamed Alamin Fadalla", "Mahmoud Omer Abdalla Ibrahim",
  "Manahil Ahmed Abaker Adam", "Moberak Ahmed Mohammed Haroon", "Mohammed Abdalrazig Mohammed Ali",
  "Mohammed Ahmed Ibrahim Mohammed", "Muhamed Ali Yuosif Alobid", "Muhamed Nasraldin Hassan Ali",
  "Muhamed Osman Abdalla Zakeldin", "Muzan Tajalsir Abdalrahman Hamuda", "Nuha Maawia Ibrahim Ahmed",
  "Omnia Esam Abdalgadir Abdalrahman", "Salah Muhamed Saad Muhmaed", "Shaden Abdalla Muhamed Osman",
  "Shahrzad Yousif Abdalla Jamaa", "Sida Abdalla Hasabalrsool Ahmed", "Amna Muntaser Muhamed Sulaiman",
  "Rimaz Muhamadin Adam Hussain", "Mahmoud Adam Allazim Jamaa", "Hafsa Abdalla Adam Hussain",
  "Wessal Hider Hussin Ali", "Mwada Alsir Muhamed Hamad", "Sara Muhmed Althir Rizeg",
  "Mariam Idress Abdo Muhamed",
];
if (NAMES.length !== 119) throw new Error(`expected 119 names, got ${NAMES.length}`);

// The 6 (~5%) created as doctors — the remaining 113 as patients.
const DOCTOR_NAMES = new Set([
  "Muhaned Abdalla Awadalkarim Alaagib",
  "Loai Ashraf Osman Alatta",
  "Osama Sulaiman Ahmed Almatri",
  "Entessar Alsadig Idress Alnaeem",
  "Omnia Esam Abdalgadir Abdalrahman",
  "Mariam Idress Abdo Muhamed",
]);

// ---------- Sudan geography: city -> [state, lat, lng, weight] ----------
type CityInfo = { city: string; state: string; lat: number; lng: number; w: number };
const CITIES: CityInfo[] = [
  { city: "Khartoum", state: "Khartoum", lat: 15.5007, lng: 32.5599, w: 11 },
  { city: "Omdurman", state: "Khartoum", lat: 15.6446, lng: 32.4789, w: 8 },
  { city: "Bahri", state: "Khartoum", lat: 15.6262, lng: 32.5353, w: 6 },
  { city: "Port Sudan", state: "Red Sea", lat: 19.6297, lng: 37.2184, w: 7 },
  { city: "Gedaref", state: "Gedaref", lat: 14.0353, lng: 35.3767, w: 7 },
  { city: "Kassala", state: "Kassala", lat: 15.4515, lng: 36.4023, w: 5 },
  { city: "Wad Madani", state: "Gezira", lat: 14.4017, lng: 33.5238, w: 5 },
  { city: "Atbara", state: "River Nile", lat: 17.6978, lng: 33.9784, w: 4 },
  { city: "Shendi", state: "River Nile", lat: 16.6913, lng: 33.4263, w: 2 },
  { city: "Dongola", state: "Northern", lat: 19.1689, lng: 30.4785, w: 4 },
  { city: "El Obeid", state: "North Kordofan", lat: 13.1842, lng: 30.2138, w: 3 },
  { city: "Nyala", state: "South Darfur", lat: 12.0484, lng: 24.8817, w: 4 },
  { city: "El Fasher", state: "North Darfur", lat: 13.6279, lng: 25.3614, w: 3 },
  { city: "Kusti", state: "White Nile", lat: 13.1667, lng: 32.6667, w: 3 },
  { city: "Sennar", state: "Sennar", lat: 13.5675, lng: 33.9344, w: 2 },
  { city: "Damazin", state: "Blue Nile", lat: 11.7667, lng: 34.35, w: 1.5 },
  { city: "Kadugli", state: "South Kordofan", lat: 11.015, lng: 29.657, w: 1 },
  { city: "El Geneina", state: "West Darfur", lat: 13.45, lng: 22.45, w: 1 },
  { city: "Ed Daein", state: "East Darfur", lat: 11.4667, lng: 26.1333, w: 1 },
  { city: "Zalingei", state: "Central Darfur", lat: 12.9, lng: 23.47, w: 0.8 },
];
const CITY_TOTAL_W = CITIES.reduce((s, c) => s + c.w, 0);
function pickCity(): CityInfo {
  let r = rnd() * CITY_TOTAL_W;
  for (const c of CITIES) { r -= c.w; if (r <= 0) return c; }
  return CITIES[0];
}

// conflict-affected states (used to weight outbreak diseases higher)
const CONFLICT_STATES = new Set(["Khartoum", "North Darfur", "South Darfur", "West Darfur", "Central Darfur", "South Kordofan", "Gezira"]);

// ---------- existing doctors (kept from the original seed) ----------
type Doc = { id: string; name: string; email: string; city: string; state: string; lat: number; lng: number; spec: string; available: boolean };
const DOCTORS: Doc[] = [
  { id: "D1001", name: "Dr. Mohamed Ahmed Al-Hassan", email: "mohamed.alhassan@healthandbeyond.xyz", city: "Khartoum", state: "Khartoum", lat: 15.5007, lng: 32.5599, spec: "Internal Medicine", available: true },
  { id: "D1002", name: "Dr. Nafisa Ali Ibrahim", email: "nafisa.ibrahim@healthandbeyond.xyz", city: "Khartoum", state: "Khartoum", lat: 15.515, lng: 32.572, spec: "Pediatrics", available: true },
  { id: "D1003", name: "Dr. Abdelrahman Babiker Adam", email: "abdelrahman.babiker@healthandbeyond.xyz", city: "Bahri", state: "Khartoum", lat: 15.6262, lng: 32.5353, spec: "Orthopaedics", available: true },
  { id: "D1004", name: "Dr. Amira Osman El-Tayeb", email: "amira.osman@healthandbeyond.xyz", city: "Port Sudan", state: "Red Sea", lat: 19.6297, lng: 37.2184, spec: "Dermatology", available: false },
  // six new doctors drawn from the uploaded name list
  { id: "D1005", name: "Dr. Muhaned Abdalla Awadalkarim Alaagib", email: "muhaned.alaagib@healthandbeyond.xyz", city: "Wad Madani", state: "Gezira", lat: 14.4017, lng: 33.5238, spec: "General Surgery", available: true },
  { id: "D1006", name: "Dr. Loai Ashraf Osman Alatta", email: "loai.alatta@healthandbeyond.xyz", city: "Gedaref", state: "Gedaref", lat: 14.0353, lng: 35.3767, spec: "Cardiology", available: false },
  { id: "D1007", name: "Dr. Osama Sulaiman Ahmed Almatri", email: "osama.almatri@healthandbeyond.xyz", city: "Kusti", state: "White Nile", lat: 13.1667, lng: 32.6667, spec: "Ophthalmology", available: true },
  { id: "D1008", name: "Dr. Entessar Alsadig Idress Alnaeem", email: "entessar.alnaeem@healthandbeyond.xyz", city: "Nyala", state: "South Darfur", lat: 12.0484, lng: 24.8817, spec: "Pediatrics", available: true },
  { id: "D1009", name: "Dr. Omnia Esam Abdalgadir Abdalrahman", email: "omnia.abdalrahman@healthandbeyond.xyz", city: "Kassala", state: "Kassala", lat: 15.4515, lng: 36.4023, spec: "Obstetrics & Gynecology", available: true },
  { id: "D1010", name: "Dr. Mariam Idress Abdo Muhamed", email: "mariam.muhamed@healthandbeyond.xyz", city: "Dongola", state: "Northern", lat: 19.1689, lng: 30.4785, spec: "Family Medicine", available: true },
];

const NEW_DOCTOR_DETAILS: Record<string, { qual: string; years: number; hospital: string }> = {
  D1005: { qual: "MBBS, MS (General Surgery)", years: 14, hospital: "Gezira Specialized Hospital" },
  D1006: { qual: "MBBS, MD (Cardiology)", years: 11, hospital: "Gedaref Teaching Hospital" },
  D1007: { qual: "MBBS, MS (Ophthalmology)", years: 12, hospital: "Kusti Teaching Hospital" },
  D1008: { qual: "MBBS, DCH (Pediatrics)", years: 9, hospital: "Nyala Teaching Hospital" },
  D1009: { qual: "MBBS, MD (Obstetrics & Gynecology)", years: 8, hospital: "Kassala Teaching Hospital" },
  D1010: { qual: "MBBS, MSc (Public Health)", years: 7, hospital: "Dongola Specialized Hospital" },
};

// ---------- disease templates (description, prescription <=150 chars) ----------
type Dis = { name: string; child?: boolean; adult?: boolean; elderly?: boolean; outbreak?: boolean; desc: string[]; presc: string[] };
const DISEASES: Dis[] = [
  { name: "Influenza", child: true, adult: true, elderly: true,
    desc: ["Fever of {t} C with body aches and dry cough for {d} days.", "Sore throat, chills and myalgia for {d} days during the seasonal wave.", "High-grade fever with headache and nasal congestion for {d} days."],
    presc: ["Paracetamol 650mg every 8 hours, warm saline gargles, fluids and rest.", "Oseltamivir 75mg twice daily for 5 days, paracetamol as needed, isolate at home.", "Paracetamol as needed, steam inhalation twice daily, review if breathlessness develops."] },
  { name: "Malaria", outbreak: true, child: true, adult: true, elderly: true,
    desc: ["Cyclical fever with rigors and sweating; rapid malaria test positive.", "Fever with headache and vomiting for {d} days; thick smear showed P. falciparum.", "Intermittent fever with chills and body ache; RDT positive at the clinic."],
    presc: ["Artemether-lumefantrine twice daily for 3 days, paracetamol for fever, recheck smear day 3.", "IV artesunate then oral ACT course, fluids, CBC after treatment; sleep under a treated net.", "ACT course completed, iron-rich diet, treated mosquito net; repeat smear in one week."] },
  { name: "Cholera", outbreak: true, child: true, adult: true, elderly: true,
    desc: ["Profuse watery diarrhea with vomiting; severe dehydration on arrival.", "Rice-water stools and muscle cramps for {d} hours; cholera rapid test positive.", "Painless watery diarrhea with rapid dehydration; treated at the rehydration unit."],
    presc: ["ORS 1L in the first 4 hours then after each stool, doxycycline 300mg once, zinc daily.", "IV Ringer lactate 3L then ORS, azithromycin 1g single dose, daily monitoring.", "Aggressive ORS rehydration, antibiotics per protocol, boiled drinking water only."] },
  { name: "Measles", outbreak: true, child: true,
    desc: ["Fever with rash starting behind the ears, cough and red eyes; unvaccinated child.", "Blotchy rash for {d} days with runny nose and Koplik spots in the mouth.", "High fever and rash; measles IgM positive, vitamin A level low."],
    presc: ["Vitamin A two doses 24 hours apart, paracetamol for fever, fluids; watch chest signs.", "Supportive care, vitamin A, isolate 4 days after rash; bring siblings for vaccination.", "Vitamin A course, ORS for diarrhea, urgent review if breathing becomes fast."] },
  { name: "Dengue", outbreak: true, child: true, adult: true,
    desc: ["High fever with retro-orbital pain and rash; platelets {p},000 and falling.", "Fever, severe headache and joint pain for {d} days; dengue NS1 positive.", "Saddle-back fever with rash and mild bleeding gums; platelets trending down."],
    presc: ["Paracetamol only — avoid NSAIDs, ORS 3L daily, daily CBC until platelets rise.", "Fluids aggressively, rest, paracetamol as needed; ER if abdominal pain or bleeding.", "Home monitoring with daily counts, oral fluids 3L, warning signs explained in detail."] },
  { name: "Typhoid", outbreak: true, child: true, adult: true,
    desc: ["Step-ladder fever for a week with abdominal discomfort; Widal test positive.", "Continuous fever with constipation and rose spots; blood culture grew Salmonella typhi.", "Fever and poor appetite for {d} days; Widal strongly positive."],
    presc: ["Azithromycin 500mg daily for 5 days, soft diet, complete the full course.", "Cefixime 200mg twice daily for 14 days, boil drinking water, family screening advised.", "Antibiotic course 7 days, hydration, hand hygiene review after 2 weeks."] },
  { name: "Tuberculosis", outbreak: true, adult: true, elderly: true,
    desc: ["Cough over {d} weeks with night sweats and 6kg weight loss; sputum AFB positive.", "Chronic cough with blood-streaked sputum; GeneXpert detected MTB.", "Fever in the evenings, weight loss and fatigue for a month; chest X-ray upper-lobe cavities."],
    presc: ["Start 2HRZE/4HR regimen, daily pyridoxine, contact screening, review at 2 months.", "Refer to TB programme for DOT therapy, nutrition support, sputum follow-up monthly.", "Anti-TB therapy initiated, isolate at home, nutrition plan and monthly review."] },
  { name: "Hepatitis A", outbreak: true, child: true, adult: true,
    desc: ["Yellow eyes with dark urine and fatigue for {d} days; hepatitis A IgM positive.", "Nausea, right upper abdominal pain and jaundice after street food.", "Low-grade fever with jaundice; LFTs showed ALT {alt} U/L."],
    presc: ["Rest, avoid alcohol and paracetamol, small fatty-free meals; LFTs in 3 weeks.", "Supportive care, hydration, hygiene counselling; liver panel review in one month.", "Home rest, fresh food and boiled water only; repeat liver function in 2 weeks."] },
  { name: "Meningitis", outbreak: true, child: true, adult: true,
    desc: ["Fever with severe headache, neck stiffness and photophobia; meningococcal antigen positive.", "Sudden high fever and confusion for {d} hours; Kernig sign positive on exam.", "Headache, vomiting and stiff neck during the dry-season wave."],
    presc: ["IV ceftriaxone 2g twice daily for 7 days, urgent LP review, isolation for 24h.", "Ceftriaxone course, dexamethasone per protocol, close contacts get prophylaxis.", "Antibiotic course and steroids started; family vaccinated and reviewed at 48h."] },
  { name: "Diabetes", adult: true, elderly: true,
    desc: ["Increased thirst and nocturia; fasting glucose {fg} mg/dL, HbA1c 8.4 percent.", "Routine screening found HbA1c 7.6 percent with a strong family history.", "4kg weight loss with blurred vision; fasting sugar persistently above 160."],
    presc: ["Metformin 500mg twice daily with meals, 30-minute walk daily, sugar log, review 3 months.", "Metformin 1g twice daily, dietitian plan, fasting log, HbA1c in 3 months.", "Start metformin, structured diet, foot care advice, ophthalmology screening referral."] },
  { name: "Hypertension", adult: true, elderly: true,
    desc: ["BP {bp} on two visits with morning headaches; no prior medication.", "Routine check BP 152/96; sedentary work and high salt intake.", "Follow-up BP {bp} despite amlodipine; reports ankle swelling."],
    presc: ["Amlodipine 5mg once daily, salt below 5g per day, home BP log, review 4 weeks.", "Lifestyle first for 8 weeks: DASH diet, 10,000 steps, salt cut; recheck after.", "Switch to telmisartan 40mg daily, weekly BP log, review in 4 weeks."] },
  { name: "Anemia", child: true, adult: true,
    desc: ["Fatigue and dizziness for a month; hemoglobin {hb} g/dL with low ferritin.", "Pallor and breathlessness on stairs; Hb {hb} g/dL, heavy menstrual history.", "Pallor with poor concentration; Hb {hb} g/dL on a mainly tea-and-bread diet."],
    presc: ["Ferrous ascorbate 100mg daily after lunch for 3 months, vitamin C with meals, recheck Hb.", "Ferrous sulfate 200mg daily, folic acid 5mg, iron-rich meals; recheck in 6 weeks.", "Iron course 3 months, deworming, diet counselling; Hb recheck in 8 weeks."] },
  { name: "Asthma", child: true, adult: true,
    desc: ["Wheezing and breathlessness after dust exposure; peak flow 68 percent predicted.", "Nighttime cough and wheeze in the cold season; family history of asthma.", "Cough-variant asthma; symptoms worse at night and with cold air."],
    presc: ["Salbutamol inhaler 2 puffs as needed, fluticasone 250mcg twice daily, avoid dust.", "Budesonide-formoterol 200/6 two puffs twice daily, spacer taught, trigger diary.", "Levocetirizine 5mg at night, inhaler with spacer, avoid cold drinks and dust."] },
  { name: "Migraine", adult: true,
    desc: ["Recurring one-sided throbbing headache with nausea, triggered by screen time.", "Episodic headaches 2-3 times a month with photophobia during attacks.", "Classic visual aura followed by unilateral headache; monthly episodes."],
    presc: ["Sumatriptan 50mg at onset, magnesium daily, steady sleep and meal schedule.", "Keep a trigger diary, hydration 3L a day, screen breaks; naproxen at onset.", "Topiramate 25mg nightly, sleep hygiene, avoid skipped meals."] },
  { name: "Back Pain", adult: true, elderly: true,
    desc: ["Lower back pain after a lifting injury; morning stiffness, no leg radiation.", "Neck and upper back pain from long desk hours; no neuro deficits.", "Mechanical back pain with {d} weeks duration; worse with bending."],
    presc: ["Hot fomentation twice daily, core exercises, no heavy lifting 2 weeks, physio referral.", "Ergonomic desk setup, hourly shoulder rolls, heat pad nightly, screen at eye level.", "Lumbar stretching routine, NSAID course 5 days with food, review if pain persists."] },
  { name: "Anxiety", adult: true,
    desc: ["Work stress with palpitations and poor sleep for six weeks.", "Exam-related anxiety with sleeplessness and reduced appetite.", "Panic episodes with chest tightness; cardiac workup normal."],
    presc: ["Breathing exercises twice daily, fixed sleep hours, counseling referral.", "Fixed sleep routine, 20 minutes of daily breathing practice, no caffeine after 4pm.", "Counseling sessions weekly, propranolol 10mg as needed, follow-up in one month."] },
  { name: "Vitamin D Deficiency", child: true, adult: true, elderly: true,
    desc: ["Persistent tiredness and calf cramps; serum vitamin D {vd} ng/mL.", "Bone pain and fatigue; vitamin D {vd} ng/mL with a sedentary indoor lifestyle.", "Body aches and weakness for months; 25-OH vitamin D {vd} ng/mL."],
    presc: ["Cholecalciferol 60,000 IU weekly for 8 weeks then 2,000 IU daily; morning sun.", "Cholecalciferol weekly 8 weeks then 1,000 IU daily, dairy and outdoor activity.", "Vitamin D3 course, calcium-rich diet, recheck level in 3 months."] },
  { name: "Sinusitis", child: true, adult: true,
    desc: ["Facial pressure and thick nasal discharge for {d} days; worse in the morning.", "Recurrent sinus congestion three times this year with post-nasal drip.", "Facial pain and blocked nose for two weeks; greenish discharge on exam."],
    presc: ["Saline rinse twice daily, steam at night, montelukast 10mg nightly 2 weeks.", "Fluticasone nasal spray daily 6 weeks, saline rinse, avoid cold air and dust.", "Amoxicillin-clavulanate 625mg thrice daily 7 days, saline spray, steam at night."] },
  { name: "Eczema", child: true, adult: true,
    desc: ["Itchy, dry patches on both forearms that flare in humid weather.", "Dry itchy patches on elbows and knees since the start of winter.", "Flare of hand eczema; dishwashing and detergents worsen it."],
    presc: ["Cetirizine 10mg at night, moisturizer three times a day, mild fragrance-free soap.", "Triamcinolone 0.1 percent cream twice daily 2 weeks, ceramide moisturizer, short baths.", "Ointment after every wash, cotton gloves for chores, tacrolimus 0.1 percent at night."] },
  { name: "Food Poisoning", child: true, adult: true,
    desc: ["Vomiting and diarrhea within hours of street food; mild dehydration.", "Abdominal cramps and watery diarrhea after a wedding buffet.", "Nausea, vomiting and loose stools for {d} days; improving with fluids."],
    presc: ["ORS after every loose stool, bland diet 48 hours, probiotics twice daily 5 days.", "ORS 1L over 4 hours, zinc 20mg daily 10 days; ER if blood in stool.", "Fluids and rest, probiotic course, avoid dairy 3 days; review if fever."] },
  { name: "Conjunctivitis", child: true, adult: true,
    desc: ["Red eye with sticky discharge in both eyes; a family member had similar symptoms.", "Itchy red eyes with watering for {d} days during dust season.", "Unilateral red eye with discharge; no visual change."],
    presc: ["Moxifloxacin drops 4 times daily 7 days, warm compresses, separate towels.", "Lubricant drops hourly, cold compresses, hygiene; no swimming one week.", "Antibiotic drops course, avoid rubbing, hand hygiene; review in 3 days."] },
  { name: "Bronchitis", child: true, adult: true, elderly: true,
    desc: ["Productive cough for {d} days with low-grade fever; coarse crackles heard.", "Cough persisting three weeks after a viral infection; occasional wheeze.", "Chesty cough and fever; smoker with worse breathlessness this week."],
    presc: ["Doxycycline 100mg twice daily 5 days, guaifenesin syrup, avoid cold drinks.", "Inhaler as needed, stop smoking, review 3 weeks with spirometry.", "Amoxicillin 500mg thrice daily 7 days, fluids, review if fever persists."] },
  { name: "Peptic Ulcer", adult: true,
    desc: ["Burning upper abdominal pain on empty stomach for {d} weeks; H. pylori positive.", "Epigastric pain worse at night with water brash; NSAID overuse history.", "Postprandial pain and bloating; improving on a trial of acid suppression."],
    presc: ["Omeprazole 20mg before breakfast 6 weeks, H. pylori triple therapy 14 days.", "Stop NSAIDs, omeprazole course, small frequent meals, avoid tea on empty stomach.", "PPI twice daily one month, H. pylori eradication, review after treatment."] },
  { name: "Urinary Tract Infection", child: true, adult: true, elderly: true,
    desc: ["Burning urination with frequency for {d} days; urine full of pus cells.", "Lower abdominal pain with foul-smelling urine; dipstick positive for nitrites.", "Fever with flank pain and dysuria; urine culture grew E. coli."],
    presc: ["Nitrofurantoin 100mg twice daily 5 days, fluids 3L, review if fever.", "Ciprofloxacin 500mg twice daily 5 days, hydration, perineal hygiene advice.", "Antibiotic per culture 7 days, fluids, repeat culture after the course."] },
  { name: "Malnutrition", child: true, outbreak: true,
    desc: ["Severe wasting with mid-upper arm circumference below 11.5cm; age-appropriate weight far below range.", "Moderate acute malnutrition with oedema; displaced family, limited meals.", "Underweight child with recurrent infections; diet mainly sorghum porridge."],
    presc: ["Ready-to-use therapeutic food 8 weeks, vitamin A and deworming, weekly weighing.", "RUTF plus micronutrients, nutrition education, follow-up fortnightly at the clinic.", "Therapeutic feeding referral, micronutrients, immunization catch-up review."] },
];

// ---------- helpers ----------
const BLOOD_GROUPS = ["O+", "O+", "O+", "O+", "A+", "A+", "A+", "B+", "B+", "B+", "AB+", "O-", "A-", "AB-"];
function makeDob(): string {
  const age = chance(0.16) ? ri(3, 11) : chance(0.55) ? ri(18, 55) : ri(18, 84);
  const y = 2026 - age;
  const m = ri(1, 12);
  const d = ri(1, 28);
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}
function ageOf(dob: string): number { return 2026 - Number(dob.slice(0, 4)); }
function makePhone(): string {
  const pfx = pick(["91", "92", "90"]);
  return `+249 ${pfx} ${ri(100, 999)} ${ri(1000, 9999)}`;
}
const usedEmails = new Set<string>(DOCTORS.map((d) => d.email));
function makeEmail(name: string): string {
  const parts = name.toLowerCase().replace(/[^a-z\s]/g, "").split(/\s+/).filter(Boolean);
  let base = `${parts[0]}.${parts[parts.length - 1]}`;
  let email = `${base}@healthandbeyond.xyz`;
  let i = 2;
  while (usedEmails.has(email)) email = `${base}${i++}@healthandbeyond.xyz`;
  usedEmails.add(email);
  return email;
}
const usedPatientIds = new Set<string>([
  "249874672148", "731502486912", "518394207365", "602719843571", "158034279614",
  "847125036928", "390516824713", "716398205847", "504827193615", "928503716482",
  "273618405937", "615094827361",
]);
function makePatientId(): string {
  let pid: string;
  do { pid = String(ri(100000000000, 999999999999)); } while (usedPatientIds.has(pid));
  usedPatientIds.add(pid);
  return pid;
}
function randDate(fromY: number, toY: number, toMonth = 12, toDay = 28): string {
  const y = ri(fromY, toY);
  const m = y === toY ? ri(1, toMonth) : ri(1, 12);
  const d = ri(1, (y === toY && m === toMonth) ? toDay : 28);
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}
function fill(t: string): string {
  return t
    .replace("{t}", String(ri(38, 40)))
    .replace("{d}", String(ri(2, 21)))
    .replace("{p}", String(ri(95, 140)))
    .replace("{fg}", String(ri(140, 190)))
    .replace("{bp}", `${ri(145, 175)}/${ri(92, 108)}`)
    .replace("{hb}", (ri(70, 105) / 10).toFixed(1))
    .replace("{alt}", String(ri(400, 1800)))
    .replace("{vd}", String(ri(8, 20)));
}

// ---------- generate the 119 users ----------
type GenUser = {
  id: string; role: "DOCTOR" | "PATIENT"; name: string; email: string; passwordHash: string;
  phone: string; patientId?: string; qualification?: string; specialization?: string;
  yearsExperience?: number; hospital?: string; bloodGroup?: string; dob?: string;
  city: string; state: string; lat: number; lng: number; isAvailable: boolean; cardIssued: boolean;
};

const patientHash = bcrypt.hashSync("Patient@123", 10);
const doctorHash = bcrypt.hashSync("Doctor@123", 10);

const genUsers: GenUser[] = [];
const patientsByIndex: { user: GenUser; cityInfo: CityInfo; dob: string }[] = [];
let uid = 3000;

for (const name of NAMES) {
  const city = pickCity();
  if (DOCTOR_NAMES.has(name)) {
    const doc = DOCTORS.find((d) => d.name === `Dr. ${name}`)!;
    const det = NEW_DOCTOR_DETAILS[doc.id];
    genUsers.push({
      id: doc.id, role: "DOCTOR", name: doc.name, email: doc.email, passwordHash: doctorHash,
      phone: makePhone(), qualification: det.qual, specialization: doc.spec,
      yearsExperience: det.years, hospital: det.hospital, city: doc.city, state: doc.state,
      lat: doc.lat, lng: doc.lng, isAvailable: doc.available, cardIssued: false,
    });
  } else {
    const user: GenUser = {
      id: `U${uid++}`, role: "PATIENT", name, email: makeEmail(name), passwordHash: patientHash,
      phone: makePhone(), patientId: makePatientId(), bloodGroup: pick(BLOOD_GROUPS), dob: makeDob(),
      city: city.city, state: city.state, lat: city.lat, lng: city.lng,
      isAvailable: false, cardIssued: rnd() > 0.12,
    };
    genUsers.push(user);
    patientsByIndex.push({ user, cityInfo: city, dob: user.dob! });
  }
}

// ---------- medical records for the new patients ----------
type GenRecord = [patientId: string, patientName: string, disease: string, city: string, state: string, doctorName: string, doctorId: string, date: string, description: string, prescription: string];
const genRecords: GenRecord[] = [];

function pickDoctorFor(state: string): Doc {
  const local = DOCTORS.filter((d) => d.state === state && d.available !== undefined);
  if (local.length && chance(0.7)) return pick(local);
  return pick(DOCTORS);
}

for (const { user, cityInfo, dob } of patientsByIndex) {
  const age = ageOf(dob);
  const n = chance(0.2) ? 1 : chance(0.55) ? 2 : chance(0.85) ? 3 : 4;
  const conflict = CONFLICT_STATES.has(cityInfo.state);
  const chosen: string[] = [];
  for (let i = 0; i < n; i++) {
    let d: Dis;
    for (let tries = 0; ; tries++) {
      d = pick(DISEASES);
      const ageOk = age <= 12 ? d.child : age >= 60 ? d.elderly ?? d.adult : d.adult ?? d.child;
      if (!ageOk) continue;
      // boost outbreak diseases in conflict/displacement states
      if (d.outbreak ? chance(conflict ? 0.65 : 0.35) : chance(conflict ? 0.45 : 0.75)) break;
      if (tries > 30) break;
    }
    if (chosen.includes(d.name) && chance(0.7)) continue; // prefer variety
    chosen.push(d.name);
    const doc = pickDoctorFor(cityInfo.state);
    genRecords.push([
      user.patientId!, user.name, d.name, cityInfo.city, cityInfo.state,
      doc.name, doc.id, randDate(2021, 2026, 11, 19),
      fill(pick(d.desc)), fill(pick(d.presc)),
    ]);
  }
}

// ---------- vaccinations for ALL patients (12 original + 113 new) ----------
const VACCINES: { name: string; doses: number }[] = [
  { name: "Cholera", doses: 2 },
  { name: "Measles", doses: 2 },
  { name: "Polio", doses: 3 },
  { name: "Meningitis", doses: 1 },
  { name: "Yellow Fever", doses: 1 },
  { name: "COVID-19", doses: 2 },
  { name: "Hepatitis B", doses: 3 },
];
type GenVax = [userId: string, vaccine: string, status: string, dosesReceived: number, dosesRequired: number, lastDoseDate: string | null, nextDoseDate: string | null];
const genVax: GenVax[] = [];

// original demo patients (must match seed.ts ids/patientIds)
const ORIGINAL_PATIENTS: [string, string][] = [
  ["U2001", "249874672148"], ["U2002", "731502486912"], ["U2003", "518394207365"], ["U2004", "602719843571"],
  ["U2005", "158034279614"], ["U2006", "847125036928"], ["U2007", "390516824713"], ["U2008", "716398205847"],
  ["U2009", "504827193615"], ["U2010", "928503716482"], ["U2011", "273618405937"], ["U2012", "615094827361"],
];

function addVax(userId: string, isDemo: boolean) {
  for (const v of VACCINES) {
    let status: string; let rec: number; let next: string | null = null; let last: string | null = null;
    const r = isDemo ? -1 : rnd(); // demo patient gets a fixed illustrative mix below
    if (isDemo) {
      const fixed: Record<string, string> = {
        Cholera: "DUE", Measles: "VACCINATED", Polio: "VACCINATED", Meningitis: "OVERDUE",
        "Yellow Fever": "VACCINATED", "COVID-19": "PARTIAL", "Hepatitis B": "VACCINATED",
      };
      status = fixed[v.name];
    } else {
      status = r < 0.52 ? "VACCINATED" : r < 0.68 ? "PARTIAL" : r < 0.8 ? "DUE" : r < 0.88 ? "OVERDUE" : "NOT_SCHEDULED";
    }
    if (status === "VACCINATED") { rec = v.doses; last = randDate(2022, 2026, 11, 1); }
    else if (status === "PARTIAL") { rec = Math.max(1, v.doses - 1); last = randDate(2024, 2026, 6, 1); next = randDate(2026, 2027, 8, 30); }
    else if (status === "DUE") { rec = Math.max(0, v.doses - 1); last = rec > 0 ? randDate(2023, 2026, 6, 1) : null; next = randDate(2026, 2026, 12, 18); }
    else if (status === "OVERDUE") { rec = Math.max(0, v.doses - 1); last = rec > 0 ? randDate(2022, 2025, 12, 1) : null; next = randDate(2026, 2026, 11, 15); }
    else { rec = 0; }
    // demo patient: cholera due within 2 weeks, meningitis overdue 9 days
    if (isDemo && v.name === "Cholera") { rec = 1; last = "2025-06-10"; next = "2026-12-02"; }
    if (isDemo && v.name === "Meningitis") { rec = 0; next = "2026-11-11"; }
    if (isDemo && v.name === "COVID-19") { rec = 1; last = "2025-02-15"; next = "2027-02-15"; }
    genVax.push([userId, v.name, status, rec, v.doses, last, next]);
  }
}
for (const [uid2] of ORIGINAL_PATIENTS) addVax(uid2, uid2 === "U2001");
for (const { user } of patientsByIndex) addVax(user.id, false);

// ---------- demo access requests ----------
type GenReq = [patientUserId: string, doctorUserId: string, status: string, requestedAt: string, decidedAt: string | null];
const genReqs: GenReq[] = [
  ["U2001", "D1003", "PENDING", "2026-11-18", null],
  ["U2002", "D1008", "PENDING", "2026-11-17", null],
  ["U2005", "D1002", "PENDING", "2026-11-16", null],
  ["U2003", "D1004", "APPROVED", "2026-11-05", "2026-11-06"],
  ["U2010", "D1001", "APPROVED", "2026-10-28", "2026-10-29"],
  ["U2009", "D1006", "APPROVED", "2026-11-01", "2026-11-02"],
  ["U2008", "D1003", "DENIED", "2026-11-08", "2026-11-09"],
  ["U2011", "D1010", "DENIED", "2026-10-20", "2026-10-21"],
];

// ---------- extra notifications ----------
type GenNotif = [userId: string, title: string, body: string, type: string, date: string, isRead: boolean];
const genNotifs: GenNotif[] = [
  ["U2001", "Access request", "Dr. Abdelrahman Babiker Adam asked for permission to view your medical records. Review it in the Requests tab.", "request", "2026-11-18", false],
  ["U2002", "Access request", "Dr. Entessar Alsadig Idress Alnaeem asked for permission to view your medical records.", "request", "2026-11-17", false],
  ["U2005", "Access request", "Dr. Nafisa Ali Ibrahim asked for permission to view your medical records.", "request", "2026-11-16", false],
  ["U2001", "Vaccination due", "Your cholera booster is due on 2 Dec 2026. Visit any clinic carrying your health card.", "appointment", "2026-11-15", false],
  ["U2001", "World Children's Day", "Today, 20 November, is World Children's Day — free check-ups for children at partner clinics.", "event", "2026-11-20", false],
  ["U2001", "World Diabetes Day", "Free sugar screening is available all week at Khartoum Teaching Hospital for World Diabetes Day.", "event", "2026-11-14", true],
  ["D1001", "Access request approved", "Mai Abdelkarim Salim approved your request to view her records.", "request", "2026-10-29", true],
  ["D1001", "Vaccination campaign", "The oral cholera vaccine campaign starts in your region on 1 Dec — eligible patients can be referred.", "event", "2026-11-19", false],
];

// ---------- emit the TypeScript module ----------
function tsStr(s: string): string { return JSON.stringify(s); }
const lines: string[] = [];
lines.push("/* eslint-disable */");
lines.push("// AUTO-GENERATED by scripts/generate-seed.ts — do not edit by hand.");
lines.push("// 119 users from the uploaded list (113 patients + 6 doctors), with medical");
lines.push("// records, vaccinations (incl. Sudan outbreak vaccines) and demo access requests.");
lines.push("");
lines.push('export const PASSWORD_HASH_PATIENT = ' + JSON.stringify(patientHash) + ";");
lines.push('export const PASSWORD_HASH_DOCTOR = ' + JSON.stringify(doctorHash) + ";");
lines.push("");
lines.push("// [id, role, name, email, phone, patientId|qualification, bloodGroup|specialization, dob|yearsExperience, cardIssued|hospital, city, state, lat, lng, isAvailable, unused]");
lines.push("export const GEN_USERS: Array<[string, 'DOCTOR' | 'PATIENT', string, string, string, string | null, string | null, string | number | null, string | boolean, string, string, number, number, boolean, boolean]> = [");
for (const u of genUsers) {
  const isDoc = u.role === "DOCTOR";
  const slot5 = isDoc ? tsStr(u.qualification!) : tsStr(u.patientId!);
  const slot6 = isDoc ? tsStr(u.specialization!) : tsStr(u.bloodGroup!);
  const slot7 = isDoc ? String(u.yearsExperience!) : tsStr(u.dob!);
  const slot8 = isDoc ? tsStr(u.hospital!) : u.cardIssued ? "true" : "false";
  lines.push(`  [${tsStr(u.id)}, "${u.role}", ${tsStr(u.name)}, ${tsStr(u.email)}, ${tsStr(u.phone)}, ${slot5}, ${slot6}, ${slot7}, ${slot8}, ${tsStr(u.city)}, ${tsStr(u.state)}, ${u.lat}, ${u.lng}, ${u.isAvailable}, false],`);
}
lines.push("];");
lines.push("");
lines.push("// [patientId, patientName, disease, city, state, doctorName, doctorId, date, description, prescription]");
lines.push("export const GEN_RECORDS: Array<[string, string, string, string, string, string, string, string, string, string]> = [");
for (const r of genRecords) {
  lines.push(`  [${r.map((x) => tsStr(String(x))).join(", ")}],`);
}
lines.push("];");
lines.push("");
lines.push("// [userId, vaccine, status, dosesReceived, dosesRequired, lastDoseDate, nextDoseDate]");
lines.push("export const GEN_VACCINATIONS: Array<[string, string, string, number, number, string | null, string | null]> = [");
for (const v of genVax) {
  lines.push(`  [${tsStr(v[0])}, ${tsStr(v[1])}, ${tsStr(v[2])}, ${v[3]}, ${v[4]}, ${v[5] ? tsStr(v[5]) : "null"}, ${v[6] ? tsStr(v[6]) : "null"}],`);
}
lines.push("];");
lines.push("");
lines.push("// [patientUserId, doctorUserId, status, requestedAt, decidedAt]");
lines.push("export const GEN_ACCESS_REQUESTS: Array<[string, string, string, string, string | null]> = [");
for (const r of genReqs) lines.push(`  [${r.slice(0, 4).map((x) => tsStr(String(x))).join(", ")}, ${r[4] ? tsStr(r[4]) : "null"}],`);
lines.push("];");
lines.push("");
lines.push("// [userId, title, body, type, date, isRead]");
lines.push("export const GEN_NOTIFICATIONS: Array<[string, string, string, string, string, boolean]> = [");
for (const n of genNotifs) {
  lines.push(`  [${tsStr(n[0])}, ${tsStr(n[1])}, ${tsStr(n[2])}, ${tsStr(n[3])}, ${tsStr(n[4])}, ${n[5]}],`);
}
lines.push("];");
lines.push("");

const out = lines.join("\n");
await Bun.write("src/server/seed-data.generated.ts", out);

// sanity summary
const nPatients = genUsers.filter((u) => u.role === "PATIENT").length;
const nDoctors = genUsers.filter((u) => u.role === "DOCTOR").length;
console.log(`users: ${genUsers.length} (patients ${nPatients}, doctors ${nDoctors})`);
console.log(`records: ${genRecords.length}`);
console.log(`vaccinations: ${genVax.length}`);
console.log(`file bytes: ${out.length}`);
const stateCounts = new Map<string, number>();
for (const u of genUsers) stateCounts.set(u.state, (stateCounts.get(u.state) ?? 0) + 1);
console.log("states:", [...stateCounts.entries()].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}:${v}`).join(", "));
