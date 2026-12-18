"use client";

import { useActionState } from "react";
import { createAdminUserAction, toggleAdminUserAction, type ActionState } from "../../actions";

const initial: ActionState = {};

export function CreateUserForm() {
  const [state, action, pending] = useActionState(createAdminUserAction, initial);
  return (
    <form action={action} className="admin-card p-6 space-y-4">
      <h2 className="font-display text-2xl">Add Staff / Admin Account</h2>
      {state.error && <p className="field-error">{state.error}</p>}
      {state.ok && <p className="text-sm text-emerald-700">{state.message}</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <input name="name" required placeholder="Full name" className="input" />
        <input name="email" type="email" required placeholder="email@aizabyliyaana.co.uk" className="input" />
        <input name="password" type="password" required minLength={12} placeholder="Temp password (12+ chars)" className="input" />
        <select name="role" defaultValue="STAFF" className="input">
          <option value="STAFF">Staff (orders &amp; messages)</option>
          <option value="ADMIN">Admin (+ products &amp; categories)</option>
          <option value="SUPER_ADMIN">Super Admin (full access)</option>
        </select>
      </div>
      <button disabled={pending} className="btn bg-maroon text-white hover:bg-maroon-dark rounded">
        {pending ? "Creating…" : "Create User"}
      </button>
    </form>
  );
}

export function ToggleUserButton({ id, isActive }: { id: string; isActive: boolean }) {
  const [state, action, pending] = useActionState(async () => toggleAdminUserAction(id, !isActive), initial);
  return (
    <form action={action} className="inline">
      <button disabled={pending} className="text-xs underline text-maroon cursor-pointer">
        {isActive ? "Deactivate" : "Reactivate"}
      </button>
      {state.error && <span className="block text-[11px] text-red-700">{state.error}</span>}
    </form>
  );
}
