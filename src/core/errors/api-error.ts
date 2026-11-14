const FRIENDLY: Record<string, string> = {
  INVALID_CREDENTIALS: "No account matches that email, password and role.",
  PATIENT_NOT_FOUND: "No patient found with that ID.",
  EVENT_NOT_FOUND: "That health event no longer exists.",
  FORBIDDEN: "You do not have access to that data.",
  FORBIDDEN_ROLE: "Your role does not allow this action.",
  VALIDATION: "Some fields need attention before saving.",
};

export class ApiError extends Error {
  code: string;
  status: number;

  constructor(code: string, message: string, status = 400) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
  }
}

export function friendlyMessage(code: string, message?: string): string {
  return message ?? FRIENDLY[code] ?? "Something went wrong. Please try again.";
}
