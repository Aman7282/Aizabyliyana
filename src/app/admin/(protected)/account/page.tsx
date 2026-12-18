import { requireAdmin } from "@/lib/auth";
import { ChangePasswordCard, TwoFactorSetupCard } from "./SecurityForms";

export default async function AdminAccountPage() {
  const admin = await requireAdmin({ allowWithout2fa: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-4xl">Security &amp; 2FA</h1>
        <p className="text-sm text-muted">Signed in as {admin.email} ({admin.role.replace("_", " ")})</p>
      </div>
      <TwoFactorSetupCard enabled={admin.totpEnabled} />
      <ChangePasswordCard />
    </div>
  );
}
