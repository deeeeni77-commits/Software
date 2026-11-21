import { desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, User, users, analyses, InsertAnalysis, Analysis } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;
let memoryAnalyses: Analysis[] = [];
let memoryId = 1;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try { _db = drizzle(process.env.DATABASE_URL); } catch (error) { console.warn("[Database] Failed to connect:", error); }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const values: InsertUser = { openId: user.openId };
  const updateSet: Record<string, unknown> = {};
  (['name', 'email', 'loginMethod'] as const).forEach(field => { if (user[field] !== undefined) { values[field] = user[field] ?? null; updateSet[field] = user[field] ?? null; } });
  if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
  if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; }
  else if (user.openId === ENV.ownerOpenId) { values.role = 'admin'; updateSet.role = 'admin'; }
  if (!values.lastSignedIn) values.lastSignedIn = new Date();
  if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();
  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function saveAnalysis(input: InsertAnalysis): Promise<Analysis> {
  const db = await getDb();
  if (!db) {
    const item = { ...input, id: memoryId++, createdAt: new Date() } as Analysis;
    memoryAnalyses = [item, ...memoryAnalyses].slice(0, 12);
    return item;
  }
  const result = await db.insert(analyses).values(input);
  const inserted = await db.select().from(analyses).where(eq(analyses.id, Number(result[0].insertId))).limit(1);
  return inserted[0];
}

export async function listAnalyses(): Promise<Analysis[]> {
  const db = await getDb();
  if (!db) return memoryAnalyses;
  return db.select().from(analyses).orderBy(desc(analyses.createdAt)).limit(12);
}
