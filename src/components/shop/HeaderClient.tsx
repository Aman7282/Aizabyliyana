"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "./CartProvider";
import { BagIcon, CloseIcon, MenuIcon, SearchIcon } from "./Icons";

type Cat = { name: string; slug: string };

export function HeaderClient({ categories, children }: { categories: Cat[]; children: React.ReactNode }) {
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [q, setQ] = useState("");
  const { count, ready } = useCart();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    setMenu(false);
    setSearch(false);
  }, [pathname]);

  const nav = [
    { href: "/shop", label: "Shop All" },
    ...categories.slice(0, 5).map((c) => ({ href: `/collections/${c.slug}`, label: c.name })),
    { href: "/about-us", label: "Our Story" },
    { href: "/blog", label: "Blog" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <>
      <div className="flex items-center justify-between bg-[#361122] px-4 py-2 text-[#f8e5ce] md:px-[max(2rem,calc(50%_-_38rem))]">
        <div className="flex flex-1 items-center gap-2">
          <button className="p-2 lg:hidden" aria-label="Open menu" aria-expanded={menu} onClick={() => setMenu(true)}>
            <MenuIcon />
          </button>
          <button className="p-2" aria-label="Search" onClick={() => setSearch((s) => !s)}>
            <SearchIcon />
          </button>
        </div>
        <div className="flex-none">{children}</div>
        <div className="flex flex-1 justify-end">
          <Link href="/cart" className="relative p-2" aria-label={`Shopping bag, ${ready ? count : 0} items`}>
            <BagIcon className="h-6 w-6" />
            {ready && count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#f8e5ce] text-[10px] text-[#361122]">
                {count}
              </span>
            )}
          </Link>
        </div>
      </div>

      <nav aria-label="Main" className="hidden lg:block border-t border-sand">
        <ul className="mx-auto flex max-w-7xl items-center justify-center gap-8 px-8 py-3 text-[12px] uppercase tracking-[0.2em]">
          {nav.map((n) => (
            <li key={n.href}>
              <Link href={n.href} className={`hover:text-maroon ${pathname === n.href ? "text-maroon" : ""}`}>
                {n.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {search && (
        <form
          role="search"
          className="border-t border-sand bg-ivory px-4 py-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim().slice(0, 80))}`);
          }}
        >
          <div className="mx-auto flex max-w-2xl gap-2">
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} maxLength={80} placeholder="Search for suits, collections…" className="input" aria-label="Search products" />
            <button className="btn btn-dark">Search</button>
          </div>
        </form>
      )}

      {menu && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMenu(false)} />
          <div className="absolute inset-y-0 left-0 w-80 max-w-[85%] bg-white p-6 overflow-y-auto">
            <button className="mb-6 p-1" aria-label="Close menu" onClick={() => setMenu(false)}>
              <CloseIcon />
            </button>
            <ul className="space-y-1">
              <li><Link href="/" className="block py-3 border-b border-sand uppercase tracking-widest text-sm">Home</Link></li>
              {[...nav, ...categories.slice(5).map((c) => ({ href: `/collections/${c.slug}`, label: c.name })), { href: "/faq", label: "FAQs" }].map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="block py-3 border-b border-sand uppercase tracking-widest text-sm">{n.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
