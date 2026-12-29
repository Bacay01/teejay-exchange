import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "@/db/schema";

// One pool per server instance (kept across hot reloads in dev).
const g = globalThis;
if (!g.__tjPool) {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is missing. Add it to .env.local (and to Vercel).");
  g.__tjPool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5 });
}

export const db = drizzle(g.__tjPool, { schema });
export * from "@/db/schema";
