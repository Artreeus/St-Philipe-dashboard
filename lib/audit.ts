import { prisma } from "./prisma"

export async function logAction(
  userId: string,
  orgId: string,
  action: string,
  entityType: string,
  entityId?: string,
  detail?: string,
  ip?: string
): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: { userId, orgId, action, entityType, entityId: entityId ?? null, detail: detail ?? null, ip: ip ?? null },
    })
  } catch {
    // Audit failures must never break the main flow
  }
}
