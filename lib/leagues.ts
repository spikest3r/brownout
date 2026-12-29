// Each program has its own daily match, archive, and leaderboard. "All" is the original mixed match.
export type Program = "frc" | "ftc" | "fll";
export type League = "all" | Program;

export const LEAGUES: { id: League; name: string; full: string }[] = [
  { id: "all", name: "All", full: "All programs" },
  { id: "frc", name: "FRC", full: "FIRST Robotics Competition" },
  { id: "ftc", name: "FTC", full: "FIRST Tech Challenge" },
  { id: "fll", name: "FLL", full: "FIRST LEGO League" },
];

export const isLeague = (value: unknown): value is League => LEAGUES.some(league => league.id === value);

// "FTC " before a title, or nothing for the mixed match, so its wording stays the same.
export const leaguePrefix = (league: League): string => league === "all" ? "" : league.toUpperCase() + " ";
