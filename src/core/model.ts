export type Role = "DOCTOR" | "PATIENT";

export interface SessionUser {
  id: string;
  role: Role;
  name: string;
  email: string;
}
