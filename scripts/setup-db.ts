import "dotenv/config";
import { execSync } from "node:child_process";

const url = process.env.DATABASE_URL;
if (!url) {
  console.warn("[db:setup] DATABASE_URL is not set — skipping database setup.");
  process.exit(0);
}

try {
  console.log("[db:setup] Applying MySQL schema migrations...");
  execSync("npx prisma migrate deploy", { stdio: "inherit" });
} catch (err) {
  console.warn("[db:setup] prisma migrate deploy failed, falling back to prisma db push...", (err as Error).message);
  try {
    execSync("npx prisma db push", { stdio: "inherit" });
  } catch (pushErr) {
    console.warn("[db:setup] Could not reach MySQL during this phase (will retry on server start):", (pushErr as Error).message);
    process.exit(0);
  }
}

try {
  console.log("[db:setup] Seeding categories, products, images and admin account...");
  execSync("npx tsx prisma/seed.ts", { stdio: "inherit" });
  console.log("[db:setup] Database ready!");
} catch (seedErr) {
  console.warn("[db:setup] Seed encountered a warning:", (seedErr as Error).message);
}
