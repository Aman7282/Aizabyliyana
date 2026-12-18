"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto max-w-2xl px-4 py-28 text-center space-y-6">
      <p className="eyebrow">Something went wrong</p>
      <h1 className="font-display text-4xl">We couldn&apos;t load this page</h1>
      <p className="text-muted">Please try again in a moment. No payment has been taken.</p>
      <div className="flex justify-center gap-3">
        <button onClick={() => reset()} className="btn btn-dark rounded-full">Try again</button>
        <Link href="/" className="btn btn-outline rounded-full">Home</Link>
      </div>
    </main>
  );
}
