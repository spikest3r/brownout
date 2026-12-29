import { cleanName } from "./names.ts";
import { hash } from "./developer.ts";
import { LEAGUES, type League } from "./leagues.ts";

// Errors whose message is safe to show the player. The API turns these into the given HTTP status.
export class PitError extends Error {
  readonly status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export const DAY_MS = 24 * 60 * 60 * 1000;
const CLAIMS_PER_HOUR = 30;
export const BOARD_SIZE = 10;

// The pit_player cookie is the device's identity. Returns "" when it is missing or malformed.
export function playerToken(cookieToken: string): string {
  return /^[a-f0-9-]{36}$/.test(cookieToken) ? cookieToken : "";
}

interface PlayerRow {
  id: string;
  name: string;
  name_key: string;
  renamed_at: number | null;
}

async function playerOf(db: D1Database, token: string): Promise<PlayerRow | null> {
  return db.prepare("SELECT id,name,name_key,renamed_at FROM players WHERE id=?").bind(token).first<PlayerRow>();
}

// Caps how often one address can claim names. Reuses the attempts table, keyed by a hash of the address.
async function throttleClaims(db: D1Database, addr: string, now: number): Promise<void> {
  const bucket = Math.floor(now / 3600000);
  const id = await hash("claim:" + bucket + ":" + addr);
  const row = await db.prepare("INSERT INTO developer_attempts(id,count,expires) VALUES(?,1,?) ON CONFLICT(id) DO UPDATE SET count=count+1 RETURNING count")
    .bind(id, (bucket + 1) * 3600000).first<{ count: number }>();
  if ((row?.count ?? 0) > CLAIMS_PER_HOUR) throw new PitError("Too many name changes from this network. Try again later.", 429);
}

// Gives this device a name, or changes it. Names are unique ignoring case, spacing, and punctuation.
export async function claimName(db: D1Database, token: string, rawName: unknown, addr: string, now: number): Promise<string> {
  const { name, key } = cleanName(rawName);
  await throttleClaims(db, addr, now);
  const player = await playerOf(db, token);
  if (player && player.name_key !== key && player.renamed_at && now - player.renamed_at < DAY_MS) {
    throw new PitError("You can change your name once a day.", 429);
  }
  try {
    if (!player) {
      await db.prepare("INSERT INTO players(id,name,name_key,created_at,renamed_at) VALUES(?,?,?,?,NULL)").bind(token, name, key, now).run();
    } else if (player.name_key === key) {
      // Same name ignoring case: update the display text without starting the one-a-day change limit.
      await db.prepare("UPDATE players SET name=? WHERE id=?").bind(name, token).run();
    } else {
      await db.prepare("UPDATE players SET name=?,name_key=?,renamed_at=? WHERE id=?").bind(name, key, now, token).run();
    }
  } catch (error) {
    if (/UNIQUE/i.test(String(error))) throw new PitError("That name is taken. Try another.", 409);
    throw error;
  }
  return name;
}

export async function profileOf(db: D1Database, token: string, now: number): Promise<{ name: string | null; nextNameChangeAt: number | null }> {
  const player = token ? await playerOf(db, token) : null;
  const next = player?.renamed_at ? player.renamed_at + DAY_MS : 0;
  return { name: player?.name ?? null, nextNameChangeAt: next > now ? next : null };
}

export interface BoardRow { rank: number; name: string; score: number; you: boolean }
export interface Board { scope: "today"; day: string; league: League; rows: BoardRow[]; me: { rank: number; name: string; score: number } | null }

// Today's board: one official score per player for the match day and program.
export async function boardFor(db: D1Database, token: string, day: string, league: League = "all"): Promise<Board> {
  const totals = "SELECT player_id AS id, score AS score, created_at AS first FROM scores WHERE day=? AND league=?";
  const [top, mine] = await Promise.all([
    db.prepare(`SELECT t.id AS id, p.name AS name, t.score AS score FROM (${totals}) t JOIN players p ON p.id=t.id ORDER BY t.score DESC, t.first ASC LIMIT ${BOARD_SIZE}`).bind(day, league).all<{ id: string; name: string; score: number }>(),
    token ? db.prepare(`SELECT p.name AS name, t.score AS score, (SELECT COUNT(*) FROM (${totals}) o WHERE o.score > t.score OR (o.score = t.score AND o.first < t.first)) + 1 AS rank FROM (${totals}) t JOIN players p ON p.id=t.id WHERE t.id=?`)
      .bind(day, league, day, league, token).first<{ name: string; score: number; rank: number }>() : Promise.resolve(null),
  ]);
  return {
    scope: "today",
    day,
    league,
    rows: top.results.map((row, i) => ({ rank: i + 1, name: row.name, score: row.score, you: row.id === token })),
    me: mine ? { rank: mine.rank, name: mine.name, score: mine.score } : null,
  };
}

// Developer desk: the day's entries plus totals, so the desk can show what a wipe would remove.
export interface AdminEntry { league: League; rank: number; name: string; nameKey: string; score: number; createdAt: number }
export interface AdminBoard { day: string; entries: AdminEntry[]; totalScores: number; totalPlayers: number }

export async function adminBoard(db: D1Database, day: string): Promise<AdminBoard> {
  const [list, counts] = await Promise.all([
    db.prepare("SELECT s.league AS league, p.name AS name, p.name_key AS nameKey, s.score AS score, s.created_at AS createdAt FROM scores s JOIN players p ON p.id=s.player_id WHERE s.day=? ORDER BY s.score DESC, s.created_at ASC")
      .bind(day).all<Omit<AdminEntry, "rank">>(),
    db.prepare("SELECT (SELECT COUNT(*) FROM scores) AS scores, (SELECT COUNT(*) FROM players) AS players").bind().first<{ scores: number; players: number }>(),
  ]);
  return {
    day,
    // Each program is its own board, so ranks restart for each one.
    entries: LEAGUES.flatMap(({ id }) => list.results.filter(row => row.league === id).map((row, i) => ({ ...row, rank: i + 1 }))),
    totalScores: counts?.scores ?? 0,
    totalPlayers: counts?.players ?? 0,
  };
}

// Removes one player's score for a day and program. Returns how many rows were deleted (0 or 1).
export async function removeScore(db: D1Database, day: string, league: League, nameKey: string): Promise<number> {
  const result = await db.prepare("DELETE FROM scores WHERE day=? AND league=? AND player_id=(SELECT id FROM players WHERE name_key=?)").bind(day, league, nameKey).run();
  return result.meta.changes ?? 0;
}

export async function clearDay(db: D1Database, day: string): Promise<number> {
  const result = await db.prepare("DELETE FROM scores WHERE day=?").bind(day).run();
  return result.meta.changes ?? 0;
}

// Deletes every score and every player name. Match runs and questions are kept.
export async function clearEverything(db: D1Database): Promise<{ scores: number; players: number }> {
  const before = await adminBoard(db, "");
  await db.batch([db.prepare("DELETE FROM scores").bind(), db.prepare("DELETE FROM players").bind()]);
  return { scores: before.totalScores, players: before.totalPlayers };
}
