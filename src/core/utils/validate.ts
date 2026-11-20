export const PATIENT_ID_PATTERN = /^\d{12}$/;

export function isValidPatientId(value: string): boolean {
  return PATIENT_ID_PATTERN.test(value.trim());
}

export type PatientIdErrorKey = "empty" | "digits" | "length";

/** Returns a dict key for records.lookupErr.* — translated at the call site. */
export function patientIdErrorKey(value: string): PatientIdErrorKey | null {
  const v = value.trim();
  if (!v) return "empty";
  if (!/^\d+$/.test(v)) return "digits";
  if (v.length !== 12) return "length";
  return null;
}
