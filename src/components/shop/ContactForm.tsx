"use client";

import { useActionState } from "react";
import { submitContact, type FormState } from "@/app/actions/shop";

const initial: FormState = {};

export function ContactForm() {
  const [state, action, pending] = useActionState(submitContact, initial);

  if (state.ok) {
    return (
      <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-6 text-emerald-900">
        <h3 className="font-display text-2xl mb-2">Message received</h3>
        <p className="text-sm">{state.message || "Thank you for contacting Aiza by Liyaana. Our Manchester team will reply shortly."}</p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="c-name">Full Name *</label>
          <input id="c-name" name="name" required maxLength={80} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="c-email">Email Address *</label>
          <input id="c-email" name="email" type="email" required maxLength={254} className="input" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="c-phone">Phone / WhatsApp (Optional)</label>
          <input id="c-phone" name="phone" maxLength={25} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="c-subject">Subject *</label>
          <input id="c-subject" name="subject" required maxLength={120} placeholder="Order, bespoke sizing, enquiry…" className="input" />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="c-message">Message *</label>
        <textarea id="c-message" name="message" required rows={5} maxLength={2000} className="input" />
      </div>
      {/* Honeypot */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      {state.error && <p className="field-error">{state.error}</p>}
      <button disabled={pending} className="btn rounded-full bg-maroon text-white hover:bg-maroon-dark">
        {pending ? "Sending…" : "Send Message"}
      </button>
    </form>
  );
}
