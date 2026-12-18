import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-28 text-center space-y-6">
      <p className="eyebrow">404</p>
      <h1 className="font-display text-5xl">Page not found</h1>
      <p className="text-muted">The page you&apos;re looking for may have moved or no longer exists.</p>
      <div className="flex justify-center gap-3 pt-2">
        <Link href="/" className="btn btn-dark rounded-full">Go Home</Link>
        <Link href="/shop" className="btn btn-outline rounded-full">Shop Collection</Link>
      </div>
    </main>
  );
}
