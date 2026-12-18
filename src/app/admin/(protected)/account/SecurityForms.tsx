"use client";

import { useActionState, useState } from "react";
import { begin2faSetup, changePasswordAction, confirm2faAction, type ActionState } from "../../actions";

const initial: ActionState = {};

export function TwoFactorSetupCard({ enabled }: { enabled: boolean }) {
  const [setup, setSetup] = useState<{ qr: string; secret: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [state, action, pending] = useActionState(confirm2faAction, initial);

  const start = async () => {
    setLoading(true);
    try {
      setSetup(await begin2faSetup());
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-card p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl">Two-Factor Authentication (TOTP)</h2>
        <span className={`badge ${enabled || state.ok ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
          {enabled || state.ok ? "Enabled" : "Not Enabled"}
        </span>
      </div>
      <p className="text-sm text-muted">
        Protect your admin portal with Google Authenticator, Microsoft Authenticator, Authy or 1Password.
      </p>
      {state.ok && <p className="text-sm text-emerald-700 font-medium">{state.message}</p>}
      {state.error && <p className="field-error">{state.error}</p>}

      {!setup ? (
        <button type="button" onClick={start} disabled={loading} className="btn btn-dark rounded">
          {loading ? "Generating…" : enabled ? "Reconfigure 2FA" : "Set Up 2FA"}
        </button>
      ) : (
        <form action={action} className="space-y-4 pt-2 border-t border-sand">
          <p className="text-sm">1. Scan this QR code in your authenticator app:</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={setup.qr} alt="2FA QR Code" className="h-48 w-48 border border-sand bg-white p-2 rounded" />
          <p className="text-xs text-muted">Manual key: <code className="font-mono bg-sand px-1.5 py-0.5 rounded">{setup.secret}</code></p>
          <div>
            <label className="label" htmlFor="code2fa">2. Enter the 6-digit code</label>
            <input id="code2fa" name="code" required pattern="[0-9]{6}" maxLength={6} inputMode="numeric" className="input max-w-[200px] text-center tracking-[0.3em]" />
          </div>
          <button disabled={pending} className="btn bg-maroon text-white hover:bg-maroon-dark rounded">
            {pending ? "Verifying…" : "Verify & Enable 2FA"}
          </button>
        </form>
      )}
    </div>
  );
}

export function ChangePasswordCard() {
  const [state, action, pending] = useActionState(changePasswordAction, initial);
  return (
    <form action={action} className="admin-card p-6 space-y-4">
      <h2 className="font-display text-2xl">Change Password</h2>
      <p className="text-xs text-muted">Minimum 12 characters with 3 of: uppercase, lowercase, number, symbol. Signs out all other devices.</p>
      {state.error && <p className="field-error">{state.error}</p>}
      {state.ok && <p className="text-sm text-emerald-700">{state.message}</p>}
      <div className="space-y-3 max-w-md">
        <div>
          <label className="label" htmlFor="cp-cur">Current Password</label>
          <input id="cp-cur" name="currentPassword" type="password" required className="input" />
        </div>
        <div>
          <label className="label" htmlFor="cp-new">New Password</label>
          <input id="cp-new" name="newPassword" type="password" required minLength={12} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="cp-con">Confirm New Password</label>
          <input id="cp-con" name="confirmPassword" type="password" required minLength={12} className="input" />
        </div>
      </div>
      <button disabled={pending} className="btn btn-dark rounded">
        {pending ? "Updating…" : "Update Password"}
      </button>
    </form>
  );
}
