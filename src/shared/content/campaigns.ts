/**
 * Awareness campaign content: the most widespread diseases in Sudan
 * (incl. outbreak diseases of the ongoing conflict) with protection steps.
 * Bilingual static content (EN/AR).
 */
export type SpreadLevel = "outbreak" | "high" | "moderate" | "watch";

export interface Campaign {
  key: string;
  /** Matches the record disease name so we can count real platform cases. */
  disease: string;
  level: SpreadLevel;
  symptoms: string[];
  protection: string[];
  en: { tagline: string; spreadNote: string };
  ar: { tagline: string; spreadNote: string };
}

export const CAMPAIGNS: Campaign[] = [
  {
    key: "cholera",
    disease: "Cholera",
    level: "outbreak",
    symptoms: ["Profuse watery diarrhea", "Vomiting", "Rapid dehydration", "Muscle cramps"],
    protection: [
      "Drink only boiled or chlorinated water",
      "Wash hands with soap before eating and after the toilet",
      "Wash fruits and vegetables with clean water",
      "Seek treatment at the first sign of watery diarrhea — ORS saves lives",
    ],
    en: { tagline: "Active outbreak in several states", spreadNote: "Spread through contaminated water and food, especially in displacement camps and areas with damaged water networks." },
    ar: { tagline: "تفشٍ نشط في عدة ولايات", spreadNote: "ينتقل عبر المياه والغذاء الملوثين، خاصة في مخيمات النزوح والمناطق المتضررة بشبكات المياه." },
  },
  {
    key: "malaria",
    disease: "Malaria",
    level: "high",
    symptoms: ["Cyclical fever with chills", "Headache", "Sweating", "Nausea and vomiting"],
    protection: [
      "Sleep under an insecticide-treated mosquito net every night",
      "Drain standing water near the home",
      "Cover arms and legs after sunset",
      "Get tested the same day a fever starts — early treatment prevents severe disease",
    ],
    en: { tagline: "High spread during and after the rainy season", spreadNote: "One of the most common reasons for clinic visits in every state, particularly along the Nile and in the south and east." },
    ar: { tagline: "انتشار مرتفع خلال موسم الخريف وبعده", spreadNote: "من أكثر أسباب زيارة العيادات في كل الولايات، خاصة على ضفاف النيل وفي الجنوب والشرق." },
  },
  {
    key: "measles",
    disease: "Measles",
    level: "outbreak",
    symptoms: ["High fever", "Runny nose and red eyes", "Blotchy rash behind the ears", "Cough"],
    protection: [
      "Ensure children receive both measles vaccine doses on schedule",
      "Keep unvaccinated children away from sick contacts",
      "Give vitamin A when a case is confirmed",
      "Isolate cases for four days after the rash appears",
    ],
    en: { tagline: "Outbreaks in displacement-affected states", spreadNote: "Vaccination coverage dropped during the conflict; children under five are the most at risk." },
    ar: { tagline: "تفشٍ في الولايات المتأثرة بالنزوح", spreadNote: "انخفضت تغطية التطعيم أثناء الحرب؛ والأطفال دون الخامسة هم الأكثر عرضة." },
  },
  {
    key: "dengue",
    disease: "Dengue",
    level: "high",
    symptoms: ["High fever with headache", "Pain behind the eyes", "Joint and muscle pain", "Skin rash"],
    protection: [
      "Use mosquito repellent and treated nets — the vector bites during the day",
      "Remove standing water in pots, tyres and roof gutters",
      "Avoid NSAIDs (aspirin, ibuprofen) if dengue is suspected",
      "Go to hospital for warning signs: abdominal pain, bleeding, drowsiness",
    ],
    en: { tagline: "High spread in Kordofan, Darfur and the east", spreadNote: "Aedes mosquitoes breed in urban water containers; hospital care is essential when warning signs appear." },
    ar: { tagline: "انتشار مرتفع في كردفان ودارفور والشرق", spreadNote: "يتكاثر البعوض الناقل في حاويات المياه المنزلية؛ والرعاية المستشفوية ضرورية عند ظهور علامات الإنذار." },
  },
  {
    key: "typhoid",
    disease: "Typhoid",
    level: "moderate",
    symptoms: ["Step-ladder rising fever", "Abdominal pain", "Constipation or diarrhea", "Poor appetite"],
    protection: [
      "Boil or treat all drinking water",
      "Avoid street food kept at room temperature",
      "Wash hands thoroughly with soap",
      "Complete the full antibiotic course to prevent relapse and spread",
    ],
    en: { tagline: "Moderate spread, rises in the hot season", spreadNote: "Caused by Salmonella typhi in contaminated food and water; safe water and food handling break the cycle." },
    ar: { tagline: "انتشار متوسط يزداد في موسم الحر", spreadNote: "تسببه بكتيريا السالمونيلا التيفية في الغذاء والماء الملوثين؛ ومياه آمنة وتداول صحي للغذاء يقطعان دورة العدوى." },
  },
  {
    key: "tuberculosis",
    disease: "Tuberculosis",
    level: "moderate",
    symptoms: ["Cough over two weeks", "Night sweats", "Weight loss", "Evening fever"],
    protection: [
      "Cover coughs and ventilate rooms well",
      "Get any chronic cough checked with a sputum test",
      "Complete the full treatment course — stopping early breeds resistance",
      "Screen household members when a case is confirmed",
    ],
    en: { tagline: "Moderate spread worsened by displacement", spreadNote: "Crowded shelters and interrupted treatment programmes raise transmission; treatment is free at TB centres." },
    ar: { tagline: "انتشار متوسط تفاقمه ظروف النزوح", spreadNote: "الملاجئ المزدحمة وانقطاع برامج العلاج يرفعان العدوى؛ والعلاج متوفر مجانًا في مراكز السل." },
  },
  {
    key: "hepatitis-a",
    disease: "Hepatitis A",
    level: "moderate",
    symptoms: ["Yellow eyes and skin", "Dark urine", "Fatigue", "Nausea and abdominal pain"],
    protection: [
      "Wash hands with soap after the toilet and before food",
      "Eat freshly cooked food and wash fruit with clean water",
      "Avoid sharing personal items",
      "Rest and avoid alcohol and unnecessary medicines during illness",
    ],
    en: { tagline: "Moderate spread where water safety is poor", spreadNote: "A liver infection spread by the faecal-oral route; most people recover fully with supportive care." },
    ar: { tagline: "انتشار متوسط حيث تتدهور سلامة المياه", spreadNote: "التهاب كبدي ينتقل عبر الطريق الفموي-البرازي؛ ومعظم المصابين يتعافون تمامًا بالرعاية الداعمة." },
  },
  {
    key: "meningitis",
    disease: "Meningitis",
    level: "watch",
    symptoms: ["Sudden high fever", "Severe headache", "Neck stiffness", "Confusion or drowsiness"],
    protection: [
      "Vaccinate children with the meningococcal vaccine",
      "Avoid crowded places during the dry-season wave",
      "Seek emergency care immediately — hours matter",
      "Close contacts receive preventive antibiotics",
    ],
    en: { tagline: "Watch during the dry season (Dec–Apr)", spreadNote: "Sudan lies in the African meningitis belt; the meningococcal vaccine is part of campaigns in high-risk states." },
    ar: { tagline: "تحت المراقبة في الموسم الجاف (ديسمبر–أبريل)", spreadNote: "يقع السودان ضمن حزام التهاب السحايا الأفريقي؛ ويُعطى لقاح المكورات السحائية في حملات الولايات عالية الخطورة." },
  },
  {
    key: "malnutrition",
    disease: "Malnutrition",
    level: "outbreak",
    symptoms: ["Severe weight loss", "Visible wasting", "Oedema of the feet", "Recurrent infections"],
    protection: [
      "Exclusive breastfeeding for the first six months",
      "Give children diverse meals: legumes, dairy, fruit, eggs when available",
      "Take children for regular growth monitoring",
      "Use therapeutic feeding foods when a child is diagnosed",
    ],
    en: { tagline: "Emergency levels among displaced children", spreadNote: "Conflict and displacement left millions food-insecure; screening and therapeutic feeding save lives." },
    ar: { tagline: "مستويات طارئة بين أطفال النزوح", spreadNote: "أدت الحرب والنزوح إلى انعدام الأمن الغذائي للملايين؛ والفرز والتغذية العلاجية ينقذان الأرواح." },
  },
  {
    key: "diabetes",
    disease: "Diabetes",
    level: "watch",
    symptoms: ["Increased thirst and urination", "Weight loss", "Blurred vision", "Slow-healing wounds"],
    protection: [
      "Walk 30 minutes every day",
      "Cut sugary drinks and refined sugar",
      "Keep a healthy weight and waist size",
      "Check blood sugar yearly after age 35, earlier with family history",
    ],
    en: { tagline: "Watch — rising quietly in urban adults", spreadNote: "A growing burden in Sudanese cities; early detection through the dashboard's screening camps keeps it controlled." },
    ar: { tagline: "تحت المراقبة — يرتفع بصمت بين البالغين", spreadNote: "عبء متزايد في المدن السودانية؛ والكشف المبكر عبر معسكرات الفحص يجعله تحت السيطرة." },
  },
];

export function campaignContent(c: Campaign, lang: "en" | "ar") {
  return lang === "ar" ? c.ar : c.en;
}
