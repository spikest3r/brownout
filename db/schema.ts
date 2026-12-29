import { sqliteTable, text, integer, primaryKey, index, uniqueIndex } from "drizzle-orm/sqlite-core";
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

// Leaderboard. A player is the device's pit_player cookie; the name is unique ignoring case and spacing.
export const players = sqliteTable("players", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  nameKey: text("name_key").notNull().unique(),
  createdAt: integer("created_at").notNull(),
  renamedAt: integer("renamed_at")
});
// One official score per player, per program, per match day. "all" is the original mixed match.
export const scores = sqliteTable("scores", {
  playerId: text("player_id").notNull(),
  day: text("day").notNull(),
  league: text("league").notNull().default("all"),
  score: integer("score").notNull(),
  createdAt: integer("created_at").notNull()
}, table => [
  primaryKey({ columns: [table.playerId, table.day, table.league] }),
  index("scores_day_score").on(table.day, table.league, table.score)
]);

// One row per exact phrase and prompt. Preserve the submitted spelling for review.
export const answerReviews = sqliteTable("answer_reviews", {
  id: integer("id").primaryKey({autoIncrement:true}),
  prompt: text("prompt").notNull(),
  category: text("category").notNull(),
  guess: text("guess").notNull(),
  attempts: integer("attempts").notNull().default(1),
  lastSeen: integer("last_seen").notNull(),
  day: text("day").notNull(),
  slot: integer("slot").notNull(),
  status: text("status").notNull().default("pending"),
  canonical: text("canonical"),
  tier: integer("tier"),
  approvedKey: text("approved_key")
}, table => [
  uniqueIndex("review_guess").on(table.prompt, table.guess),
  uniqueIndex("review_approval").on(table.prompt, table.approvedKey),
  index("review_queue").on(table.status, table.attempts, table.lastSeen)
]);

// One daily digest per browser. A digest is different on every Pacific day.
export const dailyPlayers = sqliteTable("daily_players", {
  day: text("day").notNull(),
  player: text("player").notNull()
}, table => [primaryKey({columns:[table.day,table.player]})]);

// Link the start and finish of one match, without a reusable player ID.
export const matchActivity = sqliteTable("match_activity", {
  run: text("run").primaryKey(),
  started: text("started"),
  starter: text("starter"),
  finished: text("finished"),
  finisher: text("finisher")
}, table => [
  index("match_activity_started").on(table.started),
  index("match_activity_finished").on(table.finished)
]);
