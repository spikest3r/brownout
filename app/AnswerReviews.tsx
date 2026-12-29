"use client";
import {useEffect, useState} from "react";
import type {ReviewRow} from "../lib/types.ts";
import {TIERS} from "../lib/game.ts";
import {request} from "./ui";
import "./reviews.css";

type Status = ReviewRow["status"];
type Page = {rows:ReviewRow[]; total:number; page:number};
const tabs:Status[] = ["pending","approved","dismissed"];
const route = "editor/reviews";
const timestamp = new Intl.DateTimeFormat("en-US",{dateStyle:"medium",timeStyle:"short",timeZone:"America/Los_Angeles"});

function Decision({row,busy,submit}:{row:ReviewRow;busy:boolean;submit:(action:string,tier?:number,canonical?:string)=>void}) {
  const [score,setScore] = useState("0");
  const [alias,setAlias] = useState("");
  const [answers,setAnswers] = useState<string[]>();
  const [error,setError] = useState("");
  async function change(value:string) {
    setScore(value);
    if (value !== "alias" || answers) return;
    setError("");
    try {
      const r = await request<{answers:string[]}>(route+"?id="+row.id);
      setAnswers(r.answers);
    } catch (e) { setError((e as Error).message); }
  }
  if (row.status!=="pending") return <div className="reviewActions">
    {row.status==="approved" && <span>{row.canonical && <>Alias of <strong>{row.canonical}</strong> · </>}{TIERS[row.tier!].points} pts</span>}
    <button className="secondary" disabled={busy} onClick={()=>submit("restore")}>{row.status==="approved"?"Undo approval":"Restore"}</button>
  </div>;
  return <div className="reviewActions">
    <select aria-label={"Score or alias for "+row.guess} disabled={busy} value={score} onChange={e=>change(e.target.value)}>
      {TIERS.map((tier,i)=><option key={tier.name} value={i}>{tier.points} pts · {tier.name}</option>)}
      <option value="alias">Alias of existing answer</option>
    </select>
    {score==="alias" && <div>
      <input aria-label="Existing answer" type="search" list={"targets-"+row.id} value={alias} disabled={!answers||busy}
        onChange={e=>setAlias(e.target.value)} placeholder={answers?"Find an answer…":"Loading…"}/>
      <datalist id={"targets-"+row.id}>{answers?.map(name=><option key={name} value={name}/>)}</datalist>
      {error && <small role="alert">{error}</small>}
    </div>}
    <button className="primary" disabled={busy||(score==="alias"&&!answers?.includes(alias))}
      onClick={()=>score==="alias"?submit("approve",undefined,alias):submit("approve",Number(score))}>
      {score==="alias"?"Add alias":"Add answer"}
    </button>
    <button className="textBtn" disabled={busy} onClick={()=>submit("dismiss")}>Dismiss</button>
  </div>;
}

export function AnswerReviews() {
  const [open,setOpen]=useState(false);
  const [status,setStatus]=useState<Status>("pending");
  const [query,setQuery]=useState("");
  const [sort,setSort]=useState("popular");
  const [page,setPage]=useState(0);
  const [refresh,setRefresh]=useState(0);
  const [data,setData]=useState<Page>();
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState("");
  const [error,setError]=useState("");
  const [pending,setPending]=useState<number>();
  useEffect(()=>{
    const controller=new AbortController();
    const timer=setTimeout(async()=>{
      const params=new URLSearchParams({status,q:query,sort,page:String(page)});
      try {
        const result=await request<Page>(route+"?"+params,undefined,{signal:controller.signal});
        if(controller.signal.aborted)return;
        setData(result);
        setError("");
        if(status==="pending"&&!query)setPending(result.total);
        if(result.page!==page)setPage(result.page);
      } catch(e){if(!controller.signal.aborted)setError((e as Error).message);}
    },query?200:0);
    return ()=>{clearTimeout(timer);controller.abort();};
  },[query,page,status,sort,refresh]);
  function reset(){
    setNotice("");setError("");setData(undefined);setPage(0);setRefresh(n=>n+1);
  }
  async function decide(row:ReviewRow,action:string,tier?:number,canonical?:string){
    setBusy(true);setNotice("");setError("");
    try {
      await request(route,{action,id:row.id,status:row.status,tier,canonical});
      setError("");
      setNotice(action==="approve"?"“"+row.guess+"” is live for this prompt.":action==="dismiss"?"Moved to dismissed.":"Returned to pending.");
      setPending(n=>n===undefined?n:Math.max(0,n+(action==="restore"?1:-1)));
      setData(d=>d && {...d,rows:d.rows.filter(r=>r.id!==row.id)});
      setRefresh(n=>n+1);
    } catch(e){setError((e as Error).message);}
    finally{setBusy(false);}
  }
  return <section className="panel reviewDesk" aria-label="Rejected answers">
    <button type="button" className="reviewToggle" aria-expanded={open} onClick={()=>{if(!open)setRefresh(n=>n+1);setOpen(!open)}}>
      <strong>Rejected answers</strong><span className="tag">{pending??"…"} pending</span>
      <span>{open?"Close −":"Review +"}</span>
    </button>
    {open && <div className="reviewBody">
      <p>Adding an answer makes it live wherever this exact prompt appears. Choose an alias to give another spelling the same score. Approved answers stay separate from scheduled drafts.</p>
      <div className="reviewTools">
        <div>{tabs.map(t=><button key={t} aria-pressed={status===t} disabled={busy} onClick={()=>{setStatus(t);reset()}}>{t}</button>)}</div>
        <input type="search" placeholder="Search guesses or prompts" aria-label="Search guesses or prompts" maxLength={240} value={query} onChange={e=>{setQuery(e.target.value);reset()}}/>
        <select aria-label="Sort guesses" value={sort} onChange={e=>{setSort(e.target.value);reset()}}>
          <option value="popular">Most attempts</option><option value="recent">Most recent</option>
        </select>
        <button className="textBtn" disabled={busy} onClick={reset}>Refresh</button>
      </div>
      {notice&&<p className="success" role="status">{notice}</p>}
      {error&&<p className="error" role="alert">{error}</p>}
      {!data&&!error&&<p role="status">Loading guesses…</p>}
      {data && <>
        {!data.total&&<p>{query?"No matches.":status==="pending"?"All caught up. New rejected answers will appear here.":"No "+status+" guesses yet."}</p>}
        {data.rows.map(row=><article key={row.id} className="reviewItem">
          <div>
            <small>{row.category} · {row.slot===-1?"Practice":row.day+" · Q"+(row.slot+1)}</small>
            <h3>{row.prompt}</h3>
            <strong className="reviewGuess"><bdi>{row.guess}</bdi></strong>
            <small>{row.attempts} {row.attempts===1?"attempt":"attempts"} · Last seen {timestamp.format(row.last_seen)} PT</small>
          </div>
          <Decision row={row} busy={busy} submit={(...args)=>decide(row,...args)}/>
        </article>)}
        {data.total>0&&<div className="reviewNav"><span>{data.page*20+1}–{Math.min(data.page*20+20,data.total)} of {data.total}</span>
          <button className="textBtn" disabled={!page||busy} onClick={()=>{setPage(page-1);setData(undefined)}}>Previous</button>
          <button className="textBtn" disabled={(page+1)*20>=data.total||busy} onClick={()=>{setPage(page+1);setData(undefined)}}>Next</button>
        </div>}
      </>}
    </div>}
  </section>;
}
