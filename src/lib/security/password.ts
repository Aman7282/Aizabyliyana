import "server-only";
import bcrypt from "bcryptjs";

const COST = 12;
// Pre-computed hash used to equalise timing when the user doesn't exist (prevents user enumeration)
let dummyHash: string | null = null;

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, COST);
}

export async function verifyPassword(password: string, hash: string | null | undefined): Promise<boolean> {
  if (!hash) {
    dummyHash ??= await bcrypt.hash("timing-equaliser-not-a-password", COST);
    await bcrypt.compare(password, dummyHash);
    return false;
  }
  return bcrypt.compare(password, hash);
}

const COMMON = new Set([
  "password1234", "123456789012", "qwertyuiopas", "aizabyliyaana", "letmein12345", "welcome12345", "admin1234567",
]);

/** NCSC-aligned policy: length over complexity, block common/obvious passwords. */
export function passwordPolicyError(password: string, email?: string): string | null {
  if (password.length < 12) return "Password must be at least 12 characters.";
  if (password.length > 128) return "Password must be at most 128 characters.";
  if (COMMON.has(password.toLowerCase())) return "This password is too common.";
  if (email && password.toLowerCase().includes(email.split("@")[0].toLowerCase()))
    return "Password must not contain your email name.";
  if (/^(.)\1+$/.test(password)) return "Password is too simple.";
  const classes = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(password)).length;
  if (classes < 3) return "Use at least three of: lowercase, uppercase, number, symbol.";
  return null;
}
