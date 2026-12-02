"use client";
import React,{useEffect,useMemo,useState} from "react";
import type {CSSProperties} from "react";
import {TIERS,dayOf,normalize} from "../lib/game.ts";
import {formatCountdown,nextPacificMidnight} from "../lib/daily-time.ts";
import type {Answer, Result} from "../lib/types.ts";
import {Icon} from "./ui";

export type ScoreRow = Result & { answers?: Answer[] };

export function NextGameCountdown({onDayChange}: {onDayChange: (day: string) => void}){
  const [clock,setClock]=useState<{now:number;target:number}|null>(null);
  useEffect(()=>{
    const tick=()=>{
      const now=Date.now();
      setClock(previous=>({now,target:previous&&now<previous.target?previous.target:nextPacificMidnight(new Date(now))}));
      onDayChange(dayOf(new Date(now)));
    };
    tick();
    const interval=setInterval(tick,1000);
    return()=>clearInterval(interval);
  },[onDayChange]);
  return <p className="nextGameClock" role="timer">Next game in <time dateTime={clock?new Date(clock.target).toISOString():undefined}>{clock?formatCountdown(clock.target-clock.now):"--:--:--"}</time></p>;
}

function RoundAnswers({row,index}: {row: ScoreRow; index: number}){
  const [open,setOpen]=useState(false),[tier,setTier]=useState<"all"|number>("all"),[query,setQuery]=useState("");
  const answers=useMemo(()=>[...(row.answers||[])].sort((a,b)=>b.tier-a.tier||a.name.localeCompare(b.name)),[row.answers]);
  const counts=useMemo(()=>TIERS.map((_,i)=>answers.filter(answer=>answer.tier===i).length),[answers]);
  const filtered=useMemo(()=>answers.filter(answer=>(tier==="all"||answer.tier===tier)&&(!query||[answer.name,...answer.aliases].some(name=>normalize(name).includes(normalize(query))))),[answers,tier,query]);
  const panelId="score-answers-"+index;
  return <div className={"scoreRound"+(open?" open":"")} style={{"--answer-tier":TIERS[row.tier]?.color||"#e7dfc8"} as CSSProperties}>
    <button className="roundToggle" type="button" aria-expanded={open} aria-controls={panelId} onClick={()=>setOpen(!open)}>
      <span className="roundNumber">{index+1}</span>
      <Icon name={row.points<=10?"book":"trophy"} size={21}/>
      <span className="roundSummary"><small>{row.prompt}</small><b>{row.name}</b></span>
      <span className="roundPoints">{row.points}<span className="chevron" aria-hidden="true"/></span>
    </button>
    {open&&<div className="answerExplorer" id={panelId}>
      <div className="rarityFilters" aria-label={"Filter answers for round "+(index+1)}>
        <button type="button" aria-pressed={tier==="all"} onClick={()=>setTier("all")}>All <span>{answers.length}</span></button>
        {TIERS.map((level,i)=><button key={level.name} type="button" aria-pressed={tier===i} style={{"--filter-tier":level.color} as CSSProperties} onClick={()=>setTier(i)}>{level.name} <span>{counts[i]}</span></button>)}
      </div>
      <label className="answerSearch"><span className="readerOnly">Search answers for round {index+1}</span><input type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search all answers and aliases"/></label>
      <div className="answerList" role="list" aria-label={"Accepted answers for round "+(index+1)}>
        {filtered.map(answer=><div className={"answerEntry"+(answer.name===row.name?" chosen":"")} role="listitem" key={answer.name} style={{"--answer-tier":TIERS[answer.tier]?.color||"#e7dfc8"} as CSSProperties}>
          <Icon name={TIERS[answer.tier]?.icon||"terminal"} size={18}/>
          <span><b>{answer.name}</b>{answer.aliases.length>0&&<small>{answer.aliases.join(" · ")}</small>}</span>
          {answer.name===row.name&&<em>Your answer</em>}
          <strong className="tierChip">+{TIERS[answer.tier]?.points||0}</strong>
        </div>)}
        {!filtered.length&&<p className="noAnswers">No answers match. Try another search or rarity.</p>}
      </div>
      <p className="answerCount">{filtered.length} of {answers.length} named answers · alternate spellings shown beneath each name</p>
    </div>}
  </div>;
}

export function ScorecardRounds({results}: {results: ScoreRow[]}){
  return <div className="answerReview"><div className="answerReviewHeading"><b>The answers</b><span>Tap a round to see every accepted answer.</span></div>
    {results.map((row,index)=><RoundAnswers key={index} row={row} index={index}/>)}
  </div>;
}
