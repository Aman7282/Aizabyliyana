"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type Measurements = Record<string, number | string>;

export type CartLine = {
  key: string; // productId + size + measurements fingerprint
  productId: string;
  slug: string;
  name: string;
  image: string;
  pricePence: number; // display only — the server always recalculates from the database
  size: string | null;
  measurements?: Measurements | null;
  quantity: number;
};

type CartCtx = {
  lines: CartLine[];
  count: number;
  subtotalPence: number;
  ready: boolean;
  add: (line: Omit<CartLine, "key">) => void;
  update: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  clear: () => void;
};

const Ctx = createContext<CartCtx | null>(null);
const KEY = "aiza_cart_v2";
const MAX_QTY = 10;

export const lineKey = (l: Pick<CartLine, "productId" | "size" | "measurements">) =>
  `${l.productId}|${l.size ?? ""}|${l.measurements ? JSON.stringify(l.measurements) : ""}`;

function sanitize(raw: unknown): CartLine[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (l): l is CartLine =>
        l && typeof l.productId === "string" && typeof l.name === "string" && Number.isInteger(l.quantity) && Number.isInteger(l.pricePence),
    )
    .slice(0, 30)
    .map((l) => ({ ...l, key: lineKey(l), quantity: Math.min(Math.max(1, l.quantity), MAX_QTY) }));
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      setLines(sanitize(JSON.parse(localStorage.getItem(KEY) || "[]")));
    } catch {
      setLines([]);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(lines));
  }, [lines, ready]);

  const add = useCallback((input: Omit<CartLine, "key">) => {
    const line = { ...input, key: lineKey(input) };
    setLines((prev) => {
      if (prev.some((l) => l.key === line.key))
        return prev.map((l) => (l.key === line.key ? { ...l, quantity: Math.min(l.quantity + line.quantity, MAX_QTY) } : l));
      return [...prev, line];
    });
  }, []);

  const update = useCallback((key: string, quantity: number) => {
    setLines((prev) => prev.map((l) => (l.key === key ? { ...l, quantity: Math.min(Math.max(1, quantity), MAX_QTY) } : l)));
  }, []);

  const remove = useCallback((key: string) => setLines((prev) => prev.filter((l) => l.key !== key)), []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo(
    () => ({
      lines,
      ready,
      count: lines.reduce((s, l) => s + l.quantity, 0),
      subtotalPence: lines.reduce((s, l) => s + l.quantity * l.pricePence, 0),
      add,
      update,
      remove,
      clear,
    }),
    [lines, ready, add, update, remove, clear],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
