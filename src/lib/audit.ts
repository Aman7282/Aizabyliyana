import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { getClientIp } from "@/lib/security/ip";

export async function audit(
  userId: string | null,
  action: string,
  entity?: string,
  entityId?: string,
  details?: Prisma.InputJsonValue,
): Promise<void> {
  try {
    await db.auditLog.create({
      data: { userId, action, entity, entityId, details, ip: await getClientIp() },
    });
  } catch (e) {
    console.error("audit log failed", e);
  }
}
