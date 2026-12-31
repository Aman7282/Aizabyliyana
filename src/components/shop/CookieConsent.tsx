"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const KEY = "aiza_consent_v1";

function loadTagManager(marketing: boolean) {
  if (document.getElementById("aiza-gtm")) return;
  const google = window as Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
  const queue = (google.dataLayer ??= []);
  google.gtag = function () {
    queue.push(arguments);
  };
  const ads = marketing ? "granted" : "denied";
  google.gtag("consent", "default", {
    analytics_storage: "granted", ad_storage: ads, ad_user_data: ads, ad_personalization: ads,
  });
  google.gtag("js", new Date());
  queue.push({ "gtm.start": Date.now(), event: "gtm.js" });
  const script = document.createElement("script");
  script.id = "aiza-gtm";
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtm.js?id=GTM-WC3S3NJD";
  document.head.appendChild(script);
}

/**
 * UK GDPR / PECR cookie notice. This site sets NO non-essential cookies by default.
 * Analytics/marketing scripts must only be loaded when consent.analytics === true.
 * "Reject" is given equal prominence to "Accept" as required by ICO guidance.
 */
export function CookieConsent() {
  const [open, setOpen] = useState(false);
  const [prefs, setPrefs] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null");
      if (typeof saved?.analytics !== "boolean") setOpen(true);
      else {
        setAnalytics(saved.analytics);
        setMarketing(saved.marketing === true);
        if (saved.analytics) loadTagManager(saved.marketing === true);
      }
    } catch {
      setOpen(true);
    }
    const reopen = () => {
      setPrefs(true);
      setOpen(true);
    };
    window.addEventListener("aiza:cookie-settings", reopen);
    return () => window.removeEventListener("aiza:cookie-settings", reopen);
  }, []);

  const save = (a: boolean, m: boolean) => {
    localStorage.setItem(KEY, JSON.stringify({ necessary: true, analytics: a, marketing: m, date: new Date().toISOString() }));
    setOpen(false);
    window.dispatchEvent(new Event("aiza:consent-updated"));
    setAnalytics(a);
    setMarketing(m);
    // Unload any previously activated tags when preferences change.
    if (document.getElementById("aiza-gtm")) window.location.reload();
    else if (a) loadTagManager(m);
  };

  if (!open) return null;

  return (
    <div role="dialog" aria-live="polite" aria-label="Cookie preferences" className="fixed inset-x-0 bottom-0 z-50 p-4">
      <div className="mx-auto max-w-3xl bg-white shadow-2xl border border-sand p-6">
        <h2 className="text-xl mb-2">Your privacy</h2>
        <p className="text-sm text-muted leading-relaxed">
          We use strictly necessary storage to run this site (your shopping bag and secure checkout). With your
          permission we&apos;d also like to use analytics and marketing cookies to improve our service. You can change
          your choice at any time. Read our <Link href="/cookie-policy" className="underline">cookie policy</Link>.
        </p>

        {prefs && (
          <div className="mt-4 space-y-3 text-sm">
            <label className="flex items-start gap-3">
              <input type="checkbox" checked disabled className="mt-1" />
              <span><strong>Strictly necessary</strong> — required for the bag, checkout and security. Always on.</span>
            </label>
            <label className="flex items-start gap-3">
              <input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} className="mt-1" />
              <span><strong>Analytics</strong> — helps us understand how the site is used.</span>
            </label>
            <label className="flex items-start gap-3">
              <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} className="mt-1" />
              <span><strong>Marketing</strong> — personalised offers on social media.</span>
            </label>
          </div>
        )}

        <div className="mt-5 flex flex-wrap gap-3">
          <button className="btn btn-dark" onClick={() => save(true, true)}>Accept all</button>
          <button className="btn btn-dark" onClick={() => save(false, false)}>Reject non-essential</button>
          {prefs ? (
            <button className="btn btn-outline" onClick={() => save(analytics, marketing)}>Save choices</button>
          ) : (
            <button className="btn btn-outline" onClick={() => setPrefs(true)}>Manage preferences</button>
          )}
        </div>
      </div>
    </div>
  );
}

export function CookieSettingsLink({ className }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event("aiza:cookie-settings"))}>
      Cookie settings
    </button>
  );
}
