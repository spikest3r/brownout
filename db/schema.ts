import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
export const questions = sqliteTable("questions", {
  key: text("key").primaryKey(), day: text("day").notNull(), slot: integer("slot").notNull(), draft: text("draft").notNull(), published: text("published"), revision: integer("revision").notNull()
});
export const runs = sqliteTable("runs", {
  id: text("id").primaryKey(), day: text("day").notNull(), deck: text("deck").notNull(), results: text("results").notNull(), version: integer("version").notNull()
});

export const developerSessions = sqliteTable("developer_sessions", {
  id: text("id").primaryKey(), expires: integer("expires").notNull()
});
export const developerAttempts = sqliteTable("developer_attempts", {
  id: text("id").primaryKey(), count: integer("count").notNull(), expires: integer("expires").notNull()
});
