import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, float } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const analyses = mysqlTable("analyses", {
  id: int("id").autoincrement().primaryKey(),
  projectName: varchar("projectName", { length: 160 }).notNull(),
  complexity: int("complexity").notNull(),
  teamSize: int("teamSize").notNull(),
  repeatability: int("repeatability").notNull(),
  qualitySensitivity: int("qualitySensitivity").notNull(),
  deliveryPressure: int("deliveryPressure").notNull(),
  qualityScore: float("qualityScore").notNull(),
  speedScore: float("speedScore").notNull(),
  balanceScore: float("balanceScore").notNull(),
  automationShare: int("automationShare").notNull(),
  manualShare: int("manualShare").notNull(),
  strategy: varchar("strategy", { length: 80 }).notNull(),
  confidence: int("confidence").notNull(),
  rationale: text("rationale").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type Analysis = typeof analyses.$inferSelect;
export type InsertAnalysis = typeof analyses.$inferInsert;
