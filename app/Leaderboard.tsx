"use client";
import React, {useEffect, useState} from "react";
import {Icon, request} from "./ui";

type Row = {rank: number; name: string; score: number; you: boolean};
type Board = {scope: "today" | "all"; day: string; rows: Row[]; me: {rank: number; name: string; score: number} | null};
type Profile = {name: string | null; nextNameChangeAt: number | null};

const NAME_KEY = "pit-name";
const readSavedName = (): string => {
  try { return localStorage.getItem(NAME_KEY) ?? ""; } catch { return ""; }
};
const saveName = (name: string) => {
  try { localStorage.setItem(NAME_KEY, name); } catch { /* private mode: the server still remembers the name */ }
};

// Home-screen board: today's top 10 or the all-time top 10, with the player's own row highlighted.
export function Leaderboard() {
  const [scope, setScope] = useState<"today" | "all">("today");
  const [board, setBoard] = useState<Board | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let live = true;
    request<Board>("leaderboard?scope=" + scope)
      .then(result => { if (live) { setBoard(result); setError(""); } })
      .catch(e => { if (live) setError((e as Error).message); });
    return () => { live = false; };
  }, [scope]);

  return <section className="leaderboard" aria-labelledby="leaderboardTitle">
    <div className="leaderboardHead">
      <h2 id="leaderboardTitle"><Icon name="trophy" size={18}/> Leaderboard</h2>
      <div className="boardToggle" role="group" aria-label="Board">
        {[["today", "Today"], ["all", "All-time"]].map(([value, label]) => (
          <button key={value} type="button" aria-pressed={scope === value} onClick={() => setScope(value as "today" | "all")}>{label}</button>
        ))}
      </div>
    </div>
    <p className="boardNote">{scope === "today" ? "Top scores for today’s match." : "Total points from every posted match."}</p>
    {error && <p className="error" role="alert">{error}</p>}
    {!board && !error && <p className="boardNote">Loading…</p>}
    {board && board.rows.length === 0 && <p className="boardNote">No scores yet. Finish a match and post your score.</p>}
    {board && board.rows.length > 0 && <ol className="boardRows">
      {board.rows.map(row => (
        <li key={row.rank} className={row.you ? "boardYou" : ""}>
          <span className="boardRank">{row.rank}</span>
          <span className="boardName">{row.name}{row.you && <small> (you)</small>}</span>
          <span className="boardScore">{row.score.toLocaleString("en-US")}</span>
        </li>
      ))}
    </ol>}
    {board?.me && !board.rows.some(row => row.you) && <p className="boardMe">You: #{board.me.rank} · {board.me.name} · {board.me.score.toLocaleString("en-US")} pts</p>}
  </section>;
}

// Results-screen form: posts this match's score under the device's name. Asks for a name the first time only.
export function ScorePost({day}: {day: string}) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [name, setName] = useState("");
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [posted, setPosted] = useState<Board | null>(null);
  const [now] = useState(() => Date.now());
  useEffect(() => {
    let live = true;
    request<Profile>("me")
      .then(p => { if (live) { setProfile(p); setName(p.name ?? readSavedName()); } })
      .catch(() => { if (live) setProfile({name: null, nextNameChangeAt: null}); });
    return () => { live = false; };
  }, []);

  async function post() {
    if (busy) return;
    setBusy(true); setMessage("");
    try {
      // A player with no name sends the name with the score; the server claims it in the same request.
      const result = await request<{board: Board}>("score/submit", profile?.name ? {day} : {day, name});
      setPosted(result.board);
      setProfile(p => ({name: p?.name ?? name.trim(), nextNameChangeAt: p?.nextNameChangeAt ?? null}));
      saveName(name.trim());
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function saveNewName() {
    if (busy) return;
    setBusy(true); setMessage("");
    try {
      const next = await request<Profile>("name", {name});
      setProfile(next);
      setEditing(false);
      setName(next.name ?? name);
      saveName(next.name ?? name);
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (!profile) return <p className="postNote" role="status">Checking your name…</p>;
  if (posted?.me) return <div className="postDone" role="status">
    <Icon name="check" size={18}/> Posted as <b>{posted.me.name}</b>. You’re #{posted.me.rank} today with {posted.me.score.toLocaleString("en-US")} pts.
  </div>;

  const needsName = !profile.name || editing;
  const locked = profile.nextNameChangeAt !== null && profile.nextNameChangeAt > now;
  return <div className="postBox">
    {needsName ? <>
      <label className="inputLabel" htmlFor="postName">{profile.name ? "New name" : "Your name"}</label>
      <div className="guessBox">
        <input id="postName" value={name} maxLength={16} autoComplete="nickname" disabled={busy} placeholder="3 to 16 characters" onChange={e => setName(e.target.value)} onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); if (profile.name) saveNewName(); else post(); } }}/>
      </div>
      <div className="actions">
        <button type="button" className="primary" disabled={busy} onClick={profile.name ? saveNewName : post}>
          <Icon name="bolt"/>{busy ? "Saving…" : profile.name ? "Save name" : "Post score"}
        </button>
        {profile.name && <button type="button" className="textBtn" disabled={busy} onClick={() => { setEditing(false); setMessage(""); }}>Cancel</button>}
      </div>
    </> : <>
      <p className="postNote">Posting as <b>{profile.name}</b></p>
      <div className="actions">
        <button type="button" className="primary" disabled={busy} onClick={post}><Icon name="bolt"/>{busy ? "Posting…" : "Post score"}</button>
        <button type="button" className="textBtn" disabled={busy || locked} onClick={() => { setEditing(true); setName(profile.name ?? ""); setMessage(""); }}>
          {locked ? "Name change available later" : "Change name"}
        </button>
      </div>
    </>}
    {message && <p className="error" role="alert">{message}</p>}
  </div>;
}
