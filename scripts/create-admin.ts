import "dotenv/config";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";
import { parseMysqlConfig } from "../src/lib/db";

async function main() {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  const name = process.env.ADMIN_NAME || "Super Admin";

  if (!email || !email.includes("@")) {
    throw new Error("Set ADMIN_EMAIL in environment (e.g. ADMIN_EMAIL=admin@aizabyliyaana.co.uk).");
  }
  if (password.length < 12) {
    throw new Error("Set ADMIN_PASSWORD in environment with at least 12 characters.");
  }

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL must be configured with a MySQL connection string.");
  }
  const adapter = new PrismaMariaDb(parseMysqlConfig(connectionString));
  const db = new PrismaClient({ adapter });
  try {
    const hash = await bcrypt.hash(password, 12);
    const user = await db.adminUser.upsert({
      where: { email },
      update: { passwordHash: hash, isActive: true, failedLogins: 0, lockedUntil: null, role: "SUPER_ADMIN", passwordChangedAt: new Date() },
      create: { email, name, role: "SUPER_ADMIN", passwordHash: hash },
    });
    console.log(`SUPER_ADMIN ready: ${user.email} (2FA will be enforced on first login).`);
  } finally {
    await db.$disconnect();
  }
}

main().catch((e) => {
  console.error(e.message || e);
  process.exit(1);
});
