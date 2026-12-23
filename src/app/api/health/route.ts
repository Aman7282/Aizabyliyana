import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [categories, products] = await Promise.all([db.category.count(), db.product.count()]);
    return NextResponse.json({ ok: true, categories, products });
  } catch (err) {
    const e = err as { code?: string; errno?: number; sqlState?: string; message?: string };
    // Safe diagnostic code only — never leak credentials or connection strings
    const rawUrl = (process.env.DATABASE_URL || "").trim().replace(/^["']|["']$/g, "");
    let hostHint = "unset";
    try {
      if (rawUrl) hostHint = new URL(rawUrl).hostname;
    } catch {
      hostHint = "invalid_url_format";
    }
    console.error("[health] DB check failed:", e?.code, e?.message);
    return NextResponse.json(
      {
        ok: false,
        code: e?.code || "DB_ERROR",
        errno: e?.errno ?? null,
        sqlState: e?.sqlState ?? null,
        host: process.env.DB_HOST?.trim() || hostHint,
      },
      { status: 503 },
    );
  }
}
