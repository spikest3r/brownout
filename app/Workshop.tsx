"use client";
import React,{useEffect,useMemo,useState,type CSSProperties} from "react";
import {TIERS,CATEGORIES,validateBank} from "../lib/game.ts";
import {formatAnswerBoxes,parseAnswerBoxes} from "../lib/bulk-answers.ts";
import {allQuestions} from "../lib/league-decks.ts";
import {expandAnswers} from "../lib/expanded-answers.ts";
import {Icon,request,pad} from "./ui";
import {DailyPlayers} from "./DailyPlayers";
import {AnswerReviews} from "./AnswerReviews";
import {LeaderboardAdmin} from "./Leaderboard";
import Link from "next/link";
import type {Answer, Question} from "../lib/types.ts";

type Access = {editor: boolean; day: string};
type Row = {revision: number; draft: Question; hasDraft: boolean; source: string};
type FormState = {prompt: string; category: string; boxes: string[]};

const nextDate=(d: string)=>new Date(Date.parse(d+"T12:00:00Z")+86400000).toISOString().slice(0,10);
const toForm=(q: Question): FormState=>({prompt:q.prompt,category:q.category,boxes:formatAnswerBoxes(q.answers)});

export default function Workshop(){
 const [access,setAccess]=useState<Access|null>(null),[pass,setPass]=useState(""),[date,setDate]=useState("");
 const [rows,setRows]=useState<Row[]>([]),[slot,setSlot]=useState(0),[form,setForm]=useState<FormState|null>(null);
 const [bankIndex,setBankIndex]=useState(21),[bankQuery,setBankQuery]=useState("");
 const [dirty,setDirty]=useState(false),[busy,setBusy]=useState(false),[msg,setMsg]=useState(""),[error,setError]=useState("");
 const answers=useMemo<Answer[]>(()=>form?parseAnswerBoxes(form.boxes):[],[form]);
 const phraseCount=useMemo(()=>answers.reduce((n,a)=>n+1+a.aliases.length,0),[answers]);
 const selectedBank=useMemo(()=>expandAnswers(allQuestions[bankIndex]),[bankIndex]);
 const bankPhrases=selectedBank.answers.reduce((n,a)=>n+1+a.aliases.length,0);
 const bankMatches=useMemo(()=>allQuestions.map((q,i)=>({q,i})).filter(({q})=>(q.prompt+" "+q.category).toLowerCase().includes(bankQuery.trim().toLowerCase())),[bankQuery]);

 function pick(data: Row[], n: number){
   setSlot(n);setForm(toForm(data[n].draft));setDirty(false);setMsg("");setError("");
 }
 async function openDate(d: string, n=0){
   if(!d)return;
   setBusy(true);setError("");
   try{const v=await request<{slots: Row[]}>("editor?day="+encodeURIComponent(d));setRows(v.slots);setDate(d);pick(v.slots,n)}
   catch(e){setError((e as Error).message)}finally{setBusy(false)}
 }
 async function check(){
   try{const v=await request<Access>("access");setAccess(v);if(v.editor)await openDate(v.day)}catch(e){setError((e as Error).message)}
 }
 // Load the signed-in session once on mount.
 // eslint-disable-next-line react-hooks/set-state-in-effect, react-hooks/exhaustive-deps
 useEffect(()=>{check()},[]);
 useEffect(()=>{
   if(!dirty)return;
   const warn=(e: BeforeUnloadEvent)=>{e.preventDefault();e.returnValue=""};
   window.addEventListener("beforeunload",warn);return()=>window.removeEventListener("beforeunload",warn)
 },[dirty]);
 function canSwitch(){return !dirty||window.confirm("Discard your unsaved edits?")}
 function change(next: FormState){setForm(next);setDirty(true);setMsg("");setError("")}
 function switchDate(d: string){if(d!==date&&canSwitch())openDate(d)}
 async function login(e: React.FormEvent<HTMLFormElement>){
   e.preventDefault();setBusy(true);setError("");
   try{await request("developer/login",{passcode:pass});setPass("");await check()}
   catch(e){setError((e as Error).message)}finally{setBusy(false)}
 }
 async function logout(){
   if(!canSwitch())return;
   try{await request("developer/logout",{});setAccess(v=>v?{...v,editor:false}:v);setForm(null);setRows([]);setDirty(false);setError("");setMsg("")}
   catch(e){setError((e as Error).message)}
 }
 async function save(publish: boolean){
   if(!form)return;
   setError("");setMsg("");
   let draft: Question={prompt:form.prompt,category:form.category,answers};
   if(publish){try{draft=validateBank(draft)}catch(e){setError((e as Error).message);return}}
   setBusy(true);
   try{
     const v=await request<{revision: number; published: boolean}>("editor/save",{day:date,slot,revision:rows[slot].revision,publish,draft});
     setRows(rows.map((r,i)=>i===slot?{...r,revision:v.revision,draft,hasDraft:!publish,source:publish?"Published":r.source}:r));
     setForm(toForm(draft));setDirty(false);
     setMsg(publish?(date===access?.day?"Published. Players can use these answers on their next guess.":"Published for "+date+"."):"Draft saved. Publish this question to use these answers in the game.");
   }catch(e){setError((e as Error).message)}finally{setBusy(false)}
 }
 return <main className="devPage">
   <div className="devTop"><Link href="/" className="devBrand"><Icon name="bolt"/>Brownout</Link>{access?.editor&&<button className="textBtn" onClick={logout} disabled={busy}>Lock desk</button>}</div>
   {!access?.editor?<section className="lockCard panel"><Icon name="toolbox" size={36}/><h1>Developer desk</h1><p>Enter the team passcode to edit the daily matches.</p><form onSubmit={login}><label htmlFor="passcode">Developer passcode</label><input id="passcode" autoComplete="current-password" type="password" required maxLength={160} value={pass} onChange={e=>setPass(e.target.value)}/><button className="primary" disabled={busy||!access}>{busy?"Checking…":"Unlock desk"}</button></form>{error&&<p role="alert" className="error">{error}</p>}</section>:
   <><section className="deskTitle"><h1>Developer desk</h1><p>Schedule the five rounds of the All match here. FRC, FTC, and FLL matches run on their own rotation. Browse all {allQuestions.length} starter questions in the library below.</p></section>
   <DailyPlayers today={access.day}/>
   <AnswerReviews/>
   {!form?<p role="status">{error||"Loading the match schedule…"}</p>:<div className="deskGrid">
     <aside className="deskSide panel"><h2>Match schedule</h2>
       <label>Match date · Pacific<input type="date" value={date} disabled={busy} onChange={e=>switchDate(e.target.value)}/></label>
       <div className="dayShortcuts">{[["Today",access.day],["Tomorrow",nextDate(access.day)]].map(([name,d])=><button type="button" key={name} className={date===d?"on":""} disabled={busy} onClick={()=>switchDate(d)}>{name}</button>)}</div>
       <div className="slotList">{rows.map((r,i)=><button key={i} disabled={busy} aria-pressed={slot===i} title={r.draft.prompt} className={slot===i?"on":""} onClick={()=>{if(slot!==i&&canSwitch())pick(rows,i)}}><b>Q{pad(i+1)}</b><span>{r.draft.category}<small>{r.hasDraft?"Draft":r.source}</small></span></button>)}</div>
       <div className="bankBrowser"><h3>Question bank · {allQuestions.length}</h3><p>Search every starter prompt, including FIRST teams, awards, geography and robot engineering.</p>
         <label htmlFor="bank-search">Find a question<input id="bank-search" type="search" value={bankQuery} placeholder="Search topics or categories" onChange={e=>{const term=e.target.value;setBankQuery(term);const first=allQuestions.findIndex(q=>(q.prompt+" "+q.category).toLowerCase().includes(term.trim().toLowerCase()));if(first>=0&&!(allQuestions[bankIndex].prompt+" "+allQuestions[bankIndex].category).toLowerCase().includes(term.trim().toLowerCase()))setBankIndex(first)}}/></label>
         <label htmlFor="bank-question">Question<select id="bank-question" value={bankIndex} disabled={!bankMatches.length} onChange={e=>setBankIndex(Number(e.target.value))}>
           {[...new Set(allQuestions.map(q=>q.category))].map(category=><optgroup key={category} label={category}>{bankMatches.filter(({q})=>q.category===category).map(({q,i})=><option key={i} value={i}>{q.prompt}</option>)}</optgroup>)}
         </select></label>
         {!bankMatches.length&&<p>No matching prompts. Try another search.</p>}
         <p className="bankCount">{selectedBank.answers.length} named answers · {bankPhrases} accepted phrases</p>
         <div className="bankPreview" aria-label="Starter answer preview">{TIERS.map((tier,i)=>{
           const entries=selectedBank.answers.filter(a=>a.tier===i);
           return <div key={tier.name}><b style={{color:tier.color}}>{tier.name} · {entries.length}</b><ul>{entries.map(a=><li key={a.name}><strong>{a.name}</strong>{a.aliases.length>0&&<small> | {a.aliases.join(" | ")}</small>}</li>)}</ul></div>
         })}</div>
         <button type="button" className="secondary" disabled={busy} onClick={()=>{if(canSwitch())change(toForm(selectedBank))}}>Load into Q{pad(slot+1)} draft</button>
       </div>
     </aside>
     <section className="panel deskForm"><div className="panelhead"><span className="sectionTag">Question {pad(slot+1)} of 05</span><span className="tag">{dirty?"Unsaved edits":rows[slot].hasDraft?"Saved draft":rows[slot].source}</span></div>
       <fieldset disabled={busy}><div className="deskLead"><h2>Question details</h2><button type="button" className="textBtn" onClick={()=>{if(canSwitch())change(toForm({prompt:"",category:"Toolbox",answers:[]}))}}>Start blank</button></div>
         <label>Prompt<textarea rows={2} maxLength={240} value={form.prompt} onChange={e=>change({...form,prompt:e.target.value})} placeholder="Name a drill bit or driver bit."/></label>
         <label>Category<select value={form.category} onChange={e=>change({...form,category:e.target.value})}>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></label>
         <div className="deskLead answersHead"><h2>Accepted answers</h2><span>{answers.length} named · {phraseCount} accepted phrases</span></div>
         <p className="bulkHelp" id="bulk-help">Each line is one named answer. Names after <code>|</code> are accepted alternatives with the same rarity. Edit or remove any line, then publish to use your exact list. Separate answers with commas or new lines.</p>
         <div className="tierBoxes">{TIERS.map((tier,i)=><div className="tierBox" key={tier.name} style={{"--tier-color":tier.color} as CSSProperties}>
           <div className="tierCaption"><label htmlFor={"tier-"+i}><Icon name={tier.icon} size={18}/>{tier.name}</label><span>{tier.points} pts</span></div>
           <textarea id={"tier-"+i} rows={3} aria-describedby="bulk-help" spellCheck={false} value={form.boxes[i]} placeholder={i===0?"phillipsbit, phillips, star, starbit, impact, impactbit":"Paste answers here"} onChange={e=>change({...form,boxes:form.boxes.map((box,j)=>j===i?e.target.value:box)})}/>
         </div>)}</div>
         <div className="savebar"><button type="button" className="primary" onClick={()=>save(true)}><Icon name="flag"/>Publish question</button><button type="button" className="secondary" onClick={()=>save(false)}>Save draft</button></div>
         {msg&&<p className="success" role="status">{msg}</p>}{error&&<p className="error" role="alert">{error}</p>}
       </fieldset>
     </section>
   </div>}
   <LeaderboardAdmin today={access.day}/></>}</main>
}
