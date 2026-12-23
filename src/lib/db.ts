import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export function parseMysqlConfig(raw: string) {
  const clean = raw.trim().replace(/^["']|["']$/g, "");
  const u = new URL(clean);
  const database = decodeURIComponent(u.pathname.replace(/^\/+/, ""));
  const host = process.env.DB_HOST?.trim() || u.hostname || "127.0.0.1";
  const port = Number(process.env.DB_PORT || u.port || 3306);
  const user = process.env.DB_USER?.trim() || decodeURIComponent(u.username);
  const password = process.env.DB_PASSWORD ?? decodeURIComponent(u.password);

  return {
    host,
    port,
    user,
    password,
    database,
    connectionLimit: 5,
    connectTimeout: 10000,
    acquireTimeout: 10000,
  };
}

function create() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL must be configured with a MySQL connection string.");
  }

  const adapter = new PrismaMariaDb(parseMysqlConfig(connectionString));
  return new PrismaClient({ adapter, log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"] });
}

export const db = globalForPrisma.prisma ?? create();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;
