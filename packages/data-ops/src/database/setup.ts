// packages/data-ops/database/setup.ts
import { drizzle } from "drizzle-orm/d1";
import * as authSchema from "@/drizzle/auth-schema";
import * as infoscreenSchema from "@/drizzle/infoscreen-schema";

const schema = {
  ...authSchema,
  ...infoscreenSchema,
};

let db: ReturnType<typeof drizzle<typeof schema>>;

export function initDatabase(d1Db: D1Database) {
  if (db) {
    return db
  }
  db = drizzle(d1Db, { schema });
  return db;
}

export function getDb() {
  if (!db) {
    throw new Error("Database not initialized");
  }
  return db;
}
