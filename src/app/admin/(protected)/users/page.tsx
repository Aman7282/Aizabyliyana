import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { CreateUserForm, ToggleUserButton } from "./UserForm";

export default async function AdminUsersPage() {
  const actor = await requireAdmin({ roles: ["SUPER_ADMIN"] });
  const users = await db.adminUser.findMany({ orderBy: { createdAt: "asc" } });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-4xl">Admin Users</h1>
        <p className="text-sm text-muted">Role-based access control. Super Admin only.</p>
      </div>
      <CreateUserForm />
      <div className="admin-card overflow-x-auto">
        <table className="admin-table">
          <thead>
            <tr><th>Name</th><th>Email</th><th>Role</th><th>2FA</th><th>Last Login</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td className="font-medium">{u.name}</td>
                <td className="text-xs">{u.email}</td>
                <td><span className="badge bg-sand text-ink">{u.role}</span></td>
                <td>
                  <span className={`badge ${u.totpEnabled ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                    {u.totpEnabled ? "Enabled" : "Pending"}
                  </span>
                </td>
                <td className="text-xs text-muted">{u.lastLoginAt ? `${u.lastLoginAt.toLocaleString("en-GB")} (${u.lastLoginIp || "?"})` : "Never"}</td>
                <td>{u.isActive ? "Active" : "Disabled"}</td>
                <td className="text-right">
                  {u.id !== actor.id && <ToggleUserButton id={u.id} isActive={u.isActive} />}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
