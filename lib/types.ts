export interface Answer {
  name: string;
  tier: number;
  aliases: string[];
}

export interface Question {
  prompt: string;
  category: string;
  answers: Answer[];
  answersExplicit?: boolean;
  reviewed?: ReviewedAnswer[];
}

export interface Tier {
  name: string;
  points: number;
  color: string;
  icon: string;
}

export interface Venue {
  id: string;
  short: string;
  name: string;
  event: string;
  start: number;
}

export interface Result {
  prompt: string;
  category: string;
  name: string;
  tier: number;
  points: number;
  answers?: Answer[];
}

export interface RunRow {
  id: string;
  day: string;
  deck: string;
  results: string;
  version: number;
}

export interface PitEnv {
  DB?: D1Database;
  PIT_DEVELOPER_PASSCODE?: string;
}

export interface ReviewedAnswer {
  guess: string;
  canonical: string | null;
  tier: number;
}
export interface ReviewRow {
  id: number;
  prompt: string;
  category: string;
  guess: string;
  day: string;
  slot: number;
  attempts: number;
  last_seen: number;
  status: "pending" | "dismissed" | "approved";
  canonical: string | null;
  tier: number | null;
}
