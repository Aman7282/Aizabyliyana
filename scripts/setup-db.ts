import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import "dotenv/config";
import { publishWeddingGuides } from "./wedding-guides";

const require = createRequire(import.meta.url);
const mariadb = require("mariadb");

function parseMysqlConfig(raw: string) {
  const clean = raw.trim().replace(/^["']|["']$/g, "");
  const u = new URL(clean);
  return {
    host: process.env.DB_HOST?.trim() || u.hostname || "127.0.0.1",
    port: Number(process.env.DB_PORT || u.port || 3306),
    user: process.env.DB_USER?.trim() || decodeURIComponent(u.username),
    password: process.env.DB_PASSWORD ?? decodeURIComponent(u.password),
    database: decodeURIComponent(u.pathname.replace(/^\/+/, "")),
    multipleStatements: true,
    connectTimeout: 10000,
  };
}

async function run() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.warn("[db:setup] DATABASE_URL is not set — skipping database setup.");
    return;
  }

  let cfg = parseMysqlConfig(url);
  let conn: any;

  try {
    conn = await mariadb.createConnection(cfg);
    console.log(`[db:setup] Connected to MySQL at ${cfg.host}:${cfg.port}/${cfg.database}`);
  } catch (err: any) {
    // Fallback: if 127.0.0.1 fails inside an isolated build/runtime container, try srv2112.hstgr.io or DB_REMOTE_HOST
    const fallbackHost = process.env.DB_REMOTE_HOST?.trim();
    if (fallbackHost && fallbackHost !== cfg.host) {
      try {
        cfg = { ...cfg, host: fallbackHost };
        conn = await mariadb.createConnection(cfg);
        console.log(`[db:setup] Connected to MySQL via fallback host ${cfg.host}`);
      } catch (err2: any) {
        console.warn(`[db:setup] Could not connect to MySQL (${err?.code || err?.message} / ${err2?.code || err2?.message}). Skipping.`);
        return;
      }
    } else {
      console.warn(`[db:setup] Could not connect to MySQL at ${cfg.host}:${cfg.port} (${err?.code || err?.message}). Skipping.`);
      return;
    }
  }

  try {
    const tables: any[] = await conn.query("SHOW TABLES LIKE 'Product'");
    if (tables.length === 0) {
      console.log("[db:setup] Creating MySQL tables from migration.sql...");
      const sqlPath = path.join(process.cwd(), "prisma/migrations/20261223000000_initial_mysql/migration.sql");
      const ddl = fs.readFileSync(sqlPath, "utf8");
      await conn.query(ddl);
      console.log("[db:setup] Tables created successfully.");
    } else {
      console.log("[db:setup] MySQL tables already exist.");
      const cols: any[] = await conn.query("SHOW COLUMNS FROM `Product` LIKE 'faqs'");
      if (cols.length === 0) {
        console.log("[db:setup] Adding `faqs` JSON column to `Product`...");
        await conn.query("ALTER TABLE `Product` ADD COLUMN `faqs` JSON NULL AFTER `metaDescription`");
      }
    }
    const blogMigration = path.join(process.cwd(), "prisma/migrations/20261229000000_blog/migration.sql");
    await conn.query(fs.readFileSync(blogMigration, "utf8"));
    console.log("[db:setup] BlogPost table ready.");
    await conn.query(fs.readFileSync(path.join(process.cwd(), "prisma/migrations/20261229010000_blog_categories/migration.sql"), "utf8"));
    await publishWeddingGuides(conn);
  } finally {
    await conn.end();
  }

  try {
    const { execSync } = await import("node:child_process");
    console.log("[db:setup] Running seed script...");
    execSync("npx tsx prisma/seed.ts", { stdio: "inherit" });
  } catch (seedErr: any) {
    console.warn("[db:setup] Seed warning:", seedErr?.message);
  }
}

run().catch((e) => {
  console.warn("[db:setup] Non-fatal error:", e?.message || e);
});
