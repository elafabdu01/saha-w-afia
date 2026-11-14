/**
 * Password hashing for Health & Beyond.
 * bcryptjs is pure JS (no native bindings), so it installs cleanly on
 * Windows/macOS/Linux alike. Stored hashes start with "$2" ($2a$/$2b$).
 */
import * as bcrypt from "bcryptjs";

const ROUNDS = 10;

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, ROUNDS);
}

export async function verifyPassword(plain: string, stored: string): Promise<boolean> {
  if (!stored) return false;
  // Backward-compat: the original seed wrote plain-text passwords.
  // If the stored value is not a bcrypt hash, do a constant-time-ish direct
  // compare so an old DB keeps working until it is re-seeded with hashes.
  if (!stored.startsWith("$2")) {
    if (plain.length !== stored.length) return false;
    let diff = 0;
    for (let i = 0; i < plain.length; i++) {
      diff |= plain.charCodeAt(i) ^ stored.charCodeAt(i);
    }
    return diff === 0;
  }
  return bcrypt.compare(plain, stored);
}
