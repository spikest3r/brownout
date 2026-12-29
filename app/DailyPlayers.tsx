"use client";
import {useEffect,useState} from "react";
import {request} from "./ui";
import type {activityReport} from "../lib/daily-players.ts";
import "./daily-players.css";

type Report=Awaited<ReturnType<typeof activityReport>>;
const dateFormat=new Intl.DateTimeFormat("en-US",{weekday:"short",month:"short",day:"numeric",timeZone:"UTC"});
const label=(day:string)=>dateFormat.format(new Date(day+"T12:00:00Z"));
const count=(value:number|null)=>value===null?"—":value.toLocaleString("en-US");
const shift=(day:string, offset:number)=>new Date(Date.parse(day+"T12:00:00Z")+offset*86400000).toISOString().slice(0,10);

export function DailyPlayers({today}:{today:string}) {
  const [open,setOpen]=useState(false);
  const [end,setEnd]=useState("");
  const [days,setDays]=useState(7);
  const [report,setReport]=useState<Report>();
  const [current,setCurrent]=useState<number>();
  const [refresh,setRefresh]=useState(0);
  const [error,setError]=useState("");
  const latest=report?.today??today;
  useEffect(()=>{
    const controller=new AbortController();
    const params=new URLSearchParams({days:String(days),end});
    request<Report>("editor/players?"+params,undefined,{signal:controller.signal}).then(data=>{
      if(controller.signal.aborted)return;
      setReport(data);
      setError("");
      if(data.rows[0]?.day===data.today)setCurrent(data.rows[0].players??0);
    }).catch(e=>{if(!controller.signal.aborted)setError(e.message)});
    return ()=>controller.abort();
  },[end,days,refresh]);
  const rows=report?.rows??[];
  const peak=Math.max(1,...rows.map(row=>row.players??0));
  const last=rows[0]?.day??latest;
  const first=rows.at(-1)?.day??last;
  function go(date:string) {
    setEnd(date>=latest?"":date);
    setRefresh(n=>n+1);
  }
  return <section className="panel dailyPlayers" aria-label="Daily players">
    <button type="button" className="dailyToggle" aria-expanded={open} onClick={()=>{
      if(!open)go(latest);
      setOpen(!open);
    }}>
      <strong>Daily players</strong>
      <span className="tag">{current===undefined?"…":count(current)} today</span>
      <span>{open?"Close −":"View history +"}</span>
    </button>
    {open&&<div className="dailyBody">
      <div className="dailyTools">
        <div>{[7,30].map(n=><button key={n} aria-pressed={days===n} onClick={()=>setDays(n)}>{n} days</button>)}</div>
        <label>Through <input type="date" min="2000-01-01" max={latest} value={end||latest} onChange={e=>{
          if(e.target.value && e.target.validity.valid)go(e.target.value);
        }}/></label>
        <button className="textBtn" onClick={()=>go(latest)}>Today</button>
        <button className="textBtn" onClick={()=>setRefresh(n=>n+1)}>Refresh</button>
      </div>
      {error?<p className="error" role="alert">{error}</p>:!report?<p role="status">Loading activity…</p>:<>
        <div className="dailyTable" key={last+days}>
          <table aria-label="Player counts by Pacific date">
            <thead><tr><th scope="col">Pacific date</th><th scope="col">Daily players</th><th scope="col">Puzzle players</th></tr></thead>
            <tbody>{rows.map(r=><tr key={r.day}>
              <th scope="row"><time dateTime={r.day}>{label(r.day)}{r.day===latest?" · Today":""}</time></th>
              <td><div className="dailyMetric">
                <span aria-hidden="true">{r.players!==null&&<i style={{width:(100*r.players/peak)+"%"}}/>}</span>
                <b>{count(r.players)}</b>
              </div></td>
              <td>{count(r.puzzlePlayers)}</td>
            </tr>)}</tbody>
          </table>
        </div>
        <div className="dailyPager">
          <button className="textBtn" disabled={first<="2000-01-01"} onClick={()=>go(shift(first,-1))}>← Earlier</button>
          <span>{first} – {last}</span>
          <button className="textBtn" disabled={last>=latest} onClick={()=>go(shift(last,1))}>Later →</button>
        </div>
        <p><b>Daily players</b> counts each browser once per Pacific day, including archive games, replays and online practice. A dash means tracking was unavailable.{report.first&&" Tracking began partway through "+report.first+"."}</p>
        <p><b>Puzzle players</b> counts browsers that started that date’s puzzle, including later archive plays. Replays don’t add to this count.</p>
      </>}
    </div>}
  </section>;
}
