"use client";

import { useActionState, useState } from "react";
import { loginAction, verify2faLoginAction, type ActionState } from "../actions";

const initial: ActionState = {};

export function LoginForm() {
  const [loginState, loginFormAction, loginPending] = useActionState(loginAction, initial);
  const [totpState, totpFormAction, totpPending] = useActionState(verify2faLoginAction, initial);
  const [use2fa] = useState(false);

  const show2fa = use2fa || loginState.needs2fa || totpState.needs2fa;

  if (show2fa) {
    return (
      <form action={totpFormAction} className="space-y-5">
        <p className="text-sm text-muted">
          Enter the 6-digit verification code from your authenticator app.
        </p>
        <div>
          <label className="label" htmlFor="totp">Authentication Code</label>
          <input
            id="totp"
            name="totp"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            required
            autoFocus
            placeholder="000000"
            className="input text-center text-2xl tracking-[0.4em]"
          />
        </div>
        {totpState.error && <p className="field-error">{totpState.error}</p>}
        <button disabled={totpPending} className="btn w-full bg-maroon text-white hover:bg-maroon-dark">
          {totpPending ? "Verifying…" : "Verify & Sign In"}
        </button>
      </form>
    );
  }

  return (
    <form action={loginFormAction} className="space-y-5">
      <div>
        <label className="label" htmlFor="email">Admin Email</label>
        <input id="email" name="email" type="email" required autoComplete="username" className="input" />
      </div>
      <div>
        <label className="label" htmlFor="password">Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="input" />
      </div>
      {loginState.error && <p className="field-error">{loginState.error}</p>}
      <button disabled={loginPending} className="btn w-full bg-ink text-white hover:bg-maroon">
        {loginPending ? "Signing in…" : "Sign In"}
      </button>
    </form>
  );
}
