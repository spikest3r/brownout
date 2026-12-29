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

export function shiftDay(day:string, by:number) {
  return new Date(Date.parse(day+"T12:00:00Z")+by*86400000).toISOString().slice(0,10);
}

export async function activityReport(db:D1Database,today:string,end:string,days:number) {
  const start=shiftDay(end,1-days);
  const since=await db.prepare("SELECT min(day) AS day FROM daily_players WHERE day <= ?")
    .bind(today).first<{day:string|null}>();
  const active=await db.prepare(`SELECT day,count(*) AS players FROM daily_players
    WHERE day BETWEEN ? AND ? GROUP BY day`).bind(start,end).all<{day:string;players:number}>();
  // An original run is keyed by puzzle date and browser. Replays share the
  // same prefix. Restrict the indexed id range so archives don't scan all decks.
  const puzzles=await db.prepare(`SELECT substr(id,1,10) AS puzzle, count(*) AS players FROM runs
    WHERE id >= ? AND id < ? AND instr(id,'|replay|')=0 GROUP BY substr(id,1,10)`)
    .bind(start+"|",shiftDay(end,1)+"|").all<{puzzle:string;players:number}>();
  const first=since?.day ?? null;
  const rows=Array.from({length:days},(_,i)=>{
    const day=shiftDay(end,-i);
    const measured=first ? day>=first : day===today;
    return {day,players:measured ? active.results.find(r=>r.day===day)?.players ?? 0 : null,
      puzzlePlayers:puzzles.results.find(r=>r.puzzle===day)?.players ?? 0};
  });
  return {today,first,rows};
}
