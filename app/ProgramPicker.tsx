"use client";

import React from "react";
import {LEAGUES, type League} from "../lib/leagues.ts";

// Chooses which program's questions, archive, and leaderboard to show.
export function ProgramPicker({league, pick, busy}: {league: League; pick: (league: League) => void; busy: boolean}) {
  return <div className="programPicker" role="group" aria-label="Program">
    {LEAGUES.map(({id, name, full}) => (
      <button type="button" key={id} aria-pressed={league === id} aria-label={id === "all" ? full : name + ", " + full} title={full} disabled={busy} onClick={() => pick(id)}>{name}</button>
    ))}
  </div>;
}
