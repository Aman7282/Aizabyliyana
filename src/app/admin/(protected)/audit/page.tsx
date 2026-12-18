import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function AdminAuditPage() {
  await requireAdmin({ roles: ["SUPER_ADMIN"] });
  const logs = await db.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 150,
    include: { user: { select: { email: true } } },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-4xl">Security Audit Log</h1>
        <p className="text-sm text-muted">Immutable trail of logins, failed attempts, product changes, orders and exports.</p>
      </div>
      <div className="admin-card overflow-x-auto">
        <table className="admin-table">
          <thead>
            <tr><th>Time</th><th>Actor</th><th>Action</th><th>Entity</th><th>IP</th></tr>
          </thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id}>
                <td className="text-xs text-muted whitespace-nowrap">{l.createdAt.toLocaleString("en-GB")}</td>
                <td className="text-xs">{l.user?.email || "—"}</td>
                <td className="font-mono text-xs">{l.action}</td>
                <td className="text-xs text-muted">{l.entity ? `${l.entity} ${l.entityId ?? ""}` : "—"}</td>
                <td className="text-xs font-mono text-muted">{l.ip || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
