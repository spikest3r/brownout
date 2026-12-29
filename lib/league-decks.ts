import type { League, Program } from "./leagues.ts";
import { programQuestions } from "./program-questions.ts";
import { familyOf } from "./question-bank.ts";
import { regionalQuestions, regionalTopics } from "./regional-questions.ts";
import { seed, starter } from "./seed.ts";
import type { Question } from "./types.ts";

const added = [...programQuestions, ...regionalQuestions];

// Every question in the game, for the developer desk and the answer review queue.
export const allQuestions: Question[] = [...seed, ...added.map(p => p.question)];

// Reworded versions of one question share its answers, so a match should use only one of them.
export const topicOf = (q: Question): string => q.category === "Game history" ? q.category : familyOf.get(q.prompt) ?? regionalTopics.get(q.prompt) ?? q.prompt;

// Starter topics that also suit FTC, by their first wording. All other topics are FRC only.
export const ftcTopics = new Set([
  "Name a drill bit or driver bit you could use in a robotics workshop.",
  "Name a sensor that measures distance without touching the target.",
  "Name a way to keep a shaft from sliding sideways through its bearings.",
  "Name a data structure used in programming.",
  "Name a mechanism that turns rotary motion into linear motion.",
  "Name a tool that can hold a workpiece still.",
  "Name a component that can produce light.",
  "Name a type of bearing.",
  "Name a tool for measuring a length or diameter.",
  "Name a way to represent a number in computer code.",
  "Name a type of 3D printer filament.",
  "Name a type of gear.",
  "Name a screw drive shape.",
  "Name something a multimeter can measure.",
  "Name a common CAD sketch constraint.",
  "Name a type of wheel used on a mobile robot.",
  "Name something used to label robot wires.",
  "Name a responsibility a robotics team might assign to a student.",
  "Name a community activity a FIRST team could organize.",
  "Name a safety practice a FIRST team should follow in the shop.",
  "Name a kind of information a scouting team might record.",
  "Name a decision an alliance might make before a match.",
  "Name a document a FIRST team might consult during the season.",
  "Name a country where a FIRST team could compete.",
  "Name a common part in a robot drivetrain.",
  "Name a drivetrain layout or wheel arrangement.",
  "Name a robot intake component.",
  "Name a way a robot could move a game piece internally.",
  "Name a part of a flywheel shooter.",
  "Name a robot lift or elevator component.",
  "Name a joint or component on a robot arm.",
  "Name a device a robot could use to grab a game piece.",
  "Name an endgame or climbing mechanism part.",
  "Name a way to reduce friction in a robot mechanism.",
  "Name a way to retain a component on a shaft.",
  "Name a mechanical way to transmit torque.",
  "Name a fastener a robot team might stock.",
  "Name a robot frame material.",
  "Name a sensor a robot can use for feedback.",
  "Name a kind of robot position sensor.",
  "Name a type of electrical connector.",
  "Name a tool used to diagnose robot wiring.",
  "Name a common electrical failure mode on a robot.",
  "Name a wire management item on a robot.",
  "Name a task a robot program might perform.",
  "Name a source of robot telemetry.",
  "Name an autonomous navigation concept.",
  "Name a computer vision task on a robot.",
  "Name a programming concept used in robot code.",
  "Name a way to test robot software before a match.",
  "Name a shop process for making robot parts.",
  "Name a machine a robotics team might use in the build room.",
  "Name a hand tool used to assemble a robot.",
  "Name a type of 3D print defect.",
  "Name a CAD feature used to model a robot part.",
  "Name a dimension or tolerance on a technical drawing.",
  "Name a material used to prototype a robot mechanism.",
  "Name a way to join two robot parts.",
  "Name an item a pit crew should pack for competition.",
  "Name a common reason a robot might be repaired between matches.",
  "Name a team resource beyond the robot itself.",
  "Name a place within a FIRST Championship venue.",
  "Name a way to identify an FRC team at an event.",
  "Name a type of robot wheel.",
  "Name a mechanical design tradeoff a team might consider.",
]);
// FLL Challenge teams build with LEGO, so few of the workshop topics fit.
export const fllTopics = new Set([
  "Name a component that can produce light.",
  "Name a tool for measuring a length or diameter.",
  "Name a type of gear.",
  "Name a community activity a FIRST team could organize.",
  "Name a country where a FIRST team could compete.",
  "Name a place within a FIRST Championship venue.",
  "Name a way to identify an FRC team at an event.",
]);
const namesFrc = /\bFRC\b|FIRST Robotics Competition|REBUILT|Einstein|Championship FIRST Leadership/;
const namesFtc = /\bFTC\b|FIRST Tech Challenge/;
const namesFll = /\bFLL\b|LEGO League/;

// The programs a starter question suits. A program named in the prompt decides it.
export function programsOf(q: Question): Program[] {
  if (/FIRST robotics game or LEGO League/.test(q.prompt)) return ["frc", "ftc", "fll"];
  if (namesFrc.test(q.prompt)) return ["frc"];
  if (namesFtc.test(q.prompt)) return ["ftc"];
  if (namesFll.test(q.prompt)) return ["fll"];
  const topic = topicOf(q);
  return ["frc", ...(ftcTopics.has(topic) ? ["ftc" as const] : []), ...(fllTopics.has(topic) ? ["fll" as const] : [])];
}

export function poolFor(program: Program): Question[] {
  return [
    ...seed.filter(q => programsOf(q).includes(program)),
    ...added.filter(p => p.programs.includes(program)).map(p => p.question),
  ];
}

const gcd = (a: number, b: number): number => b ? gcd(b, a % b) : a;

// Mix the pool with a coprime stride, then swap questions until no five in a row,
// including across the end of the cycle, share a topic.
function mix(pool: Question[]): Question[] {
  const n = pool.length;
  let stride = Math.round(n * 0.382);
  while (gcd(stride, n) !== 1) stride++;
  const cycle = pool.map((_, i) => pool[i * stride % n]);
  const topics = cycle.map(topicOf);
  const clashes = (i: number) => [-4, -3, -2, -1, 1, 2, 3, 4].some(d => topics[(i + d + n) % n] === topics[i]);
  const swap = (i: number, j: number) => {
    [cycle[i], cycle[j]] = [cycle[j], cycle[i]];
    [topics[i], topics[j]] = [topics[j], topics[i]];
  };
  for (let i = 0; i < n; i++) {
    for (let step = 5; clashes(i) && step < n; step++) {
      const j = (i + step) % n;
      swap(i, j);
      if (clashes(i) || clashes(j)) swap(i, j);
    }
  }
  return cycle;
}

const cycles = new Map<Program, Question[]>();
export function leagueDeck(league: League, day: string): Question[] {
  if (league === "all") return starter(day);
  let cycle = cycles.get(league);
  if (!cycle) cycles.set(league, cycle = mix(poolFor(league)));
  const days = Math.floor((Date.parse(day + "T12:00:00Z") - Date.parse("2026-11-21T12:00:00Z")) / 86400000);
  const n = cycle.length;
  return [0, 1, 2, 3, 4].map(i => cycle[((days * 5 + i) % n + n) % n]);
}
