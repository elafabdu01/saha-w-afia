/**
 * Health awareness days shown on the notifications page calendar.
 * Bilingual static content (EN/AR), recurring every year on the same date.
 */
export interface AwarenessDay {
  key: string;
  /** MM-DD, recurring yearly */
  date: string;
  icon: "heart" | "ribbon" | "women" | "children" | "diabetes" | "malaria" | "immunization" | "hand" | "mental";
  en: { title: string; note: string };
  ar: { title: string; note: string };
}

export const AWARENESS_DAYS: AwarenessDay[] = [
  {
    key: "world-health-day",
    date: "04-07",
    icon: "heart",
    en: { title: "World Health Day", note: "Free screenings and health walks at partner clinics across Sudan." },
    ar: { title: "اليوم العالمي للصحة", note: "فحوصات مجانية ومسيرات صحية في العيادات الشريكة في أنحاء السودان." },
  },
  {
    key: "world-malaria-day",
    date: "04-25",
    icon: "malaria",
    en: { title: "World Malaria Day", note: "Distribution of treated mosquito nets and free rapid malaria tests." },
    ar: { title: "اليوم العالمي للملاريا", note: "توزيع ناموسيات معالجة وفحوصات ملاريا سريعة مجانية." },
  },
  {
    key: "world-hand-hygiene",
    date: "05-05",
    icon: "hand",
    en: { title: "World Hand Hygiene Day", note: "Hand-washing stations and hygiene demonstrations in schools." },
    ar: { title: "اليوم العالمي لنظافة الأيدي", note: "نقاط غسل اليدين وعروض توعوية في المدارس." },
  },
  {
    key: "blood-donor-day",
    date: "06-14",
    icon: "heart",
    en: { title: "World Blood Donor Day", note: "Blood donation drives — every donation can save three lives." },
    ar: { title: "اليوم العالمي للمتبرعين بالدم", note: "حملات التبرع بالدم — كل تبرع قد ينقذ ثلاثة أرواح." },
  },
  {
    key: "mental-health-day",
    date: "10-10",
    icon: "mental",
    en: { title: "World Mental Health Day", note: "Free counselling sessions and community support circles." },
    ar: { title: "اليوم العالمي للصحة النفسية", note: "جلسات إرشاد مجانية ولقاءات دعم مجتمعية." },
  },
  {
    key: "breast-cancer-day",
    date: "10-01",
    icon: "ribbon",
    en: { title: "Breast Cancer Awareness Day", note: "Free clinical breast exams and self-check training for women." },
    ar: { title: "يوم التوعية بسرطان الثدي", note: "فحوصات ثدي سريرية مجانية وتدريب على الفحص الذاتي للنساء." },
  },
  {
    key: "womens-day",
    date: "03-08",
    icon: "women",
    en: { title: "International Women's Day", note: "Maternal health check-ups and nutrition support for mothers." },
    ar: { title: "اليوم الدولي للمرأة", note: "فحوصات صحة الأم والتغذية للحوامل والأمهات." },
  },
  {
    key: "childrens-day",
    date: "11-20",
    icon: "children",
    en: { title: "World Children's Day", note: "Free check-ups and catch-up vaccinations for children under ten." },
    ar: { title: "اليوم العالمي للطفل", note: "فحوصات مجانية وتطعيمات استدراكية للأطفال دون العاشرة." },
  },
  {
    key: "diabetes-day",
    date: "11-14",
    icon: "diabetes",
    en: { title: "World Diabetes Day", note: "Free blood-sugar screening and dietitian consultations." },
    ar: { title: "اليوم العالمي للسكري", note: "فحص سكر الدم مجانًا واستشارات أخصائيي التغذية." },
  },
  {
    key: "immunization-week",
    date: "04-24",
    icon: "immunization",
    en: { title: "World Immunization Week", note: "Catch-up doses for children who missed routine vaccinations." },
    ar: { title: "أسبوع التحصين العالمي", note: "جرعات استدراكية للأطفال الذين فاتتهم التطعيمات الروتينية." },
  },
];

export function awarenessDayContent(day: AwarenessDay, lang: "en" | "ar") {
  return lang === "ar" ? day.ar : day.en;
}
