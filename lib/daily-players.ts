import { hash } from "./developer.ts";

// The database never needs a stable, cross-day analytics identifier.
export async function recordPlayer(db:D1Database, day:string, token:string) {
  try {
    const digest = await hash("daily-player|" + day + "|" + token);
    await db.prepare("INSERT OR IGNORE INTO daily_players(day,player) VALUES(?,?)")
      .bind(day,digest).run();
  } catch {
    // Analytics must never prevent gameplay.
    console.error("Could not count daily player");
  }
}

// A finish can arrive after midnight or for an older match with no start timestamp.
// Preserve the original start day and never infer it from the puzzle date.
export async function recordMatch(db:D1Database, day:string, token:string, key:string, event:"start"|"finish") {
  try {
    const [run,player]=await Promise.all([hash("match|"+key),hash("daily-player|"+day+"|"+token)]);
    const sql=event==="start"
      ? `INSERT INTO match_activity(run,started,starter) VALUES(?,?,?)
         ON CONFLICT(run) DO UPDATE SET started=excluded.started,starter=excluded.starter WHERE started IS NULL`
      : `INSERT INTO match_activity(run,finished,finisher) VALUES(?,?,?)
         ON CONFLICT(run) DO UPDATE SET finished=excluded.finished,finisher=excluded.finisher WHERE finished IS NULL`;
    await db.prepare(sql).bind(run,day,player).run();
  } catch {
    console.error("Could not record match activity");
  }
}

function percentage(finished:number, started:number) {
  return started ? Math.round(finished*1000/started)/10 : null;
}

export function shiftDay(day:string, by:number) {
  return new Date(Date.parse(day+"T12:00:00Z")+by*86400000).toISOString().slice(0,10);
}

export async function activityReport(db:D1Database,today:string,end:string,days:number) {
  const start=shiftDay(end,1-days);
  const since=await db.prepare("SELECT min(day) AS day FROM daily_players WHERE day <= ?")
    .bind(today).first<{day:string|null}>();
  const active=await db.prepare(`SELECT day,count(*) AS players FROM daily_players
    WHERE day BETWEEN ? AND ? GROUP BY day`).bind(start,end).all<{day:string;players:number}>();
  const tracked=await db.prepare(`SELECT min(firstDay) AS day FROM (
    SELECT min(started) AS firstDay FROM match_activity WHERE started<=?
    UNION ALL SELECT min(finished) FROM match_activity WHERE finished<=?
  )`).bind(today,today).first<{day:string|null}>();
  const firstMatch=tracked?.day ?? null;
  const starts=await db.prepare(`SELECT started AS day, count(DISTINCT starter) AS total,
    count(DISTINCT CASE WHEN finished IS NOT NULL THEN starter END) AS converted
    FROM match_activity WHERE started BETWEEN ? AND ? GROUP BY started`)
    .bind(start,end).all<{day:string;total:number;converted:number}>();
  const finishes=await db.prepare(`SELECT finished AS day,count(DISTINCT finisher) AS total
    FROM match_activity WHERE finished BETWEEN ? AND ? GROUP BY finished`)
    .bind(start,end).all<{day:string;total:number}>();
  // An original run is keyed by puzzle date, browser, and program. Replays share the
  // same prefix. Restrict the indexed id range so archives don't scan all decks.
  // Count each browser once, even if it played more than one program that day.
  const puzzles=await db.prepare(`SELECT substr(id,1,10) AS puzzle, count(DISTINCT substr(id,12,36)) AS players,
    count(DISTINCT CASE WHEN version>=5 THEN substr(id,12,36) END) AS finished FROM runs
    WHERE id >= ? AND id < ? AND instr(id,'|replay|')=0 GROUP BY substr(id,1,10)`)
    .bind(start+"|",shiftDay(end,1)+"|").all<{puzzle:string;players:number;finished:number}>();
  const first=since?.day ?? null;
  const rows=Array.from({length:days},(_,i)=>{
    const day=shiftDay(end,-i);
    const measured=first ? day>=first : day===today;
    const puzzle=puzzles.results.find(r=>r.puzzle===day);
    const puzzlePlayers=puzzle?.players??0, puzzleFinished=puzzle?.finished??0;
    const available=firstMatch ? day>=firstMatch : day===today;
    const group=starts.results.find(r=>r.day===day);
    const started=group?.total??0, converted=group?.converted??0;
    return {
      day, players:measured ? active.results.find(r=>r.day===day)?.players ?? 0 : null,
      puzzlePlayers, puzzleFinished, puzzleRate:percentage(puzzleFinished,puzzlePlayers),
      started:available ? started : null,
      finished:available ? finishes.results.find(r=>r.day===day)?.total??0 : null,
      converted:available ? converted : null,
      rate:available ? percentage(converted,started) : null
    };
  });
  return {today,first,firstMatch,rows};
}
