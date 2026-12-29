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
  const [byPlay,setByPlay]=useState(false);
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
      <span className="tag">{current===undefined?"…":count(current)} active today</span>
      <span>{open?"Close −":"View history +"}</span>
    </button>
    {open&&<div className="dailyBody">
      <div className="dailyTools">
        <div role="group" aria-label="Group results by">
          <button aria-pressed={!byPlay} onClick={()=>setByPlay(false)}>Puzzle date</button>
          <button aria-pressed={byPlay} onClick={()=>setByPlay(true)}>Play date</button>
        </div>
        <div>{[7,30].map(n=><button key={n} aria-pressed={days===n} onClick={()=>setDays(n)}>{n} days</button>)}</div>
        <label>Through <input type="date" min="2000-01-01" max={latest} value={end||latest} onChange={e=>{
          if(e.target.value && e.target.validity.valid)go(e.target.value);
        }}/></label>
        <button className="textBtn" onClick={()=>go(latest)}>Today</button>
        <button className="textBtn" onClick={()=>setRefresh(n=>n+1)}>Refresh</button>
      </div>
      {error?<p className="error" role="alert">{error}</p>:!report?<p role="status">Loading activity…</p>:<>
        <div className="dailyTable" key={last+days+String(byPlay)}>
          <table aria-label={byPlay?"Completions by Pacific play date":"Completions by puzzle date"}>
            <thead><tr>
              <th scope="col">{byPlay?"Play date":"Puzzle date"}</th>
              {byPlay&&<th scope="col">Active</th>}
              <th scope="col">Started</th><th scope="col">Finished</th><th scope="col">Finish rate</th>
            </tr></thead>
            <tbody>{rows.map(r=>{
              const rate=byPlay?r.rate:r.puzzleRate;
              return <tr key={r.day}>
                <th scope="row"><time dateTime={r.day}>{label(r.day)}{r.day===latest?" · Today":""}</time></th>
                {byPlay&&<td>{count(r.players)}</td>}
                <td>{count(byPlay?r.started:r.puzzlePlayers)}</td>
                <td>{count(byPlay?r.finished:r.puzzleFinished)}</td>
                <td><div className="dailyMetric">
                  <span aria-hidden="true">{rate!==null&&<i style={{width:rate+"%"}}/>}</span>
                  <b>{rate===null?"—":rate.toFixed(1)+"%"}</b>
                </div>
                {byPlay && rate!==null && <small>{count(r.converted)} of {count(r.started)} starters</small>}</td>
              </tr>;
            })}</tbody>
          </table>
        </div>
        <div className="dailyPager">
          <button className="textBtn" disabled={first<="2000-01-01"} onClick={()=>go(shift(first,-1))}>← Earlier</button>
          <span>{first} – {last}</span>
          <button className="textBtn" disabled={last>=latest} onClick={()=>go(shift(last,1))}>Later →</button>
        </div>
        {byPlay ? <>
          <p><b>Active</b> includes online practice. <b>Started</b> and <b>Finished</b> count browsers that started or finished a full game that Pacific day, including archives and replays.</p>
          <p><b>Finish rate</b> is the share of that day’s starters who finished at least one game they started that day, even if they finished later. The Finished column also includes games started on earlier dates.</p>
          {report.firstMatch&&<p>Start and finish tracking began partway through {report.firstMatch}. Earlier results are available by puzzle date.</p>}
        </> : <p><b>Finish rate</b> is the percentage of browsers that started this puzzle and completed all five rounds. Later archive plays count toward the puzzle date. Practice and replays are excluded.</p>}
        <p>Each browser counts once per column per day. Passing a round counts toward finishing. A dash means tracking was unavailable or there were no starters.</p>
      </>}
    </div>}
  </section>;
}
