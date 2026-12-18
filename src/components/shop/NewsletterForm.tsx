"use client";

import { useActionState } from "react";
import { subscribeNewsletter, type FormState } from "@/app/actions/shop";

const initial: FormState = {};

export function NewsletterForm() {
  const [state, action, pending] = useActionState(subscribeNewsletter, initial);

  if (state.ok) {
    return (
      <p className="text-sm text-emerald-300 border border-emerald-500/40 px-4 py-3">
        {state.message || "Thank you for subscribing to The Aiza Circle."}
      </p>
    );
  }

  return (
    <form action={action} className="space-y-3">
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="email"
          name="email"
          required
          maxLength={254}
          placeholder="Your email address"
          aria-label="Email address"
          className="flex-1 bg-white/10 border border-white/25 px-4 py-3 text-sm text-white placeholder:text-white/50 outline-none focus:border-gold"
        />
        <button disabled={pending} className="btn btn-light whitespace-nowrap">
          {pending ? "Joining…" : "Subscribe"}
        </button>
      </div>
      {/* Honeypot for spam bots */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <label className="flex items-start gap-2 text-xs text-white/60 leading-relaxed cursor-pointer">
        <input type="checkbox" name="consent" required className="mt-0.5 accent-maroon" />
        <span>
          Yes, email me about new collections and offers from Aiza by Liyaana. You can unsubscribe at any time. See our{" "}
          <a href="/privacy-policy" className="underline hover:text-white">privacy policy</a>.
        </span>
      </label>
      {state.error && <p className="text-xs text-red-300">{state.error}</p>}
    </form>
  );
}
