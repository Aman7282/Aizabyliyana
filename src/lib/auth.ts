import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { AdminUser, Role } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { randomToken, sha256 } from "@/lib/security/crypto";
import { getClientIp, getUserAgent } from "@/lib/security/ip";

const isProd = process.env.NODE_ENV === "production";
// "__Host-" prefix: cookie is bound to this exact host, Secure, path=/ — cannot be set by subdomains
export const SESSION_COOKIE = isProd ? "__Host-aiza_sid" : "aiza_sid";
const ABSOLUTE_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const IDLE_TTL_MS = 30 * 60 * 1000; // 30 minutes of inactivity

export type SafeAdmin = Pick<AdminUser, "id" | "email" | "name" | "role" | "totpEnabled">;

export async function createSession(userId: string): Promise<void> {
  const token = randomToken(32);
  const now = Date.now();
  await db.session.create({
    data: {
      id: sha256(token),
      userId,
      ip: await getClientIp(),
      userAgent: await getUserAgent(),
      expiresAt: new Date(now + ABSOLUTE_TTL_MS),
    },
  });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: "strict",
    path: "/",
    maxAge: ABSOLUTE_TTL_MS / 1000,
  });
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await db.session.deleteMany({ where: { id: sha256(token) } });
  jar.delete(SESSION_COOKIE);
}

export async function destroyAllSessions(userId: string): Promise<void> {
  await db.session.deleteMany({ where: { userId } });
}

/** Validates the session cookie. Memoised per request. */
export const getCurrentAdmin = cache(async (): Promise<SafeAdmin | null> => {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token || token.length > 100) return null;

  const session = await db.session.findUnique({ where: { id: sha256(token) }, include: { user: true } });
  if (!session) return null;

  const now = Date.now();
  const expired =
    session.expiresAt.getTime() < now ||
    session.lastSeenAt.getTime() + IDLE_TTL_MS < now ||
    !session.user.isActive ||
    session.createdAt < session.user.passwordChangedAt; // password change kills old sessions

  if (expired) {
    await db.session.delete({ where: { id: session.id } }).catch(() => {});
    return null;
  }

  if (now - session.lastSeenAt.getTime() > 60_000) {
    await db.session.update({ where: { id: session.id }, data: { lastSeenAt: new Date() } }).catch(() => {});
  }

  const { id, email, name, role, totpEnabled } = session.user;
  return { id, email, name, role, totpEnabled };
});

type RequireOpts = { roles?: Role[]; allowWithout2fa?: boolean };

/**
 * MUST be called at the top of every admin page AND every admin server action / route handler.
 * Server actions are public HTTP endpoints — never rely on the page/layout check alone.
 */
export async function requireAdmin(opts: RequireOpts = {}): Promise<SafeAdmin> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");

  if (process.env.REQUIRE_ADMIN_2FA !== "false" && !admin.totpEnabled && !opts.allowWithout2fa) {
    redirect("/admin/account?setup2fa=1");
  }
  if (opts.roles && !opts.roles.includes(admin.role)) {
    redirect("/admin?denied=1");
  }
  return admin;
}

export const MANAGERS: Role[] = ["SUPER_ADMIN", "ADMIN"];
