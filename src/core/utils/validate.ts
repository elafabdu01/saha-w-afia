export const PATIENT_ID_PATTERN = /^\d{12}$/;

export function isValidPatientId(value: string): boolean {
  return PATIENT_ID_PATTERN.test(value.trim());
}

export function patientIdError(value: string): string | null {
  const v = value.trim();
  if (!v) return "Enter a patient ID to look up.";
  if (!/^\d+$/.test(v)) return "Patient IDs contain digits only.";
  if (v.length !== 12) return "Patient IDs are exactly 12 digits.";
  return null;
}
