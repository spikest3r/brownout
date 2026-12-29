import type { Supplement } from "./brownout-vocabulary.ts";
import { normalize } from "./game.ts";
import type { ProgramQuestion } from "./program-questions.ts";
import { rosters, usCities, usRegionals, worldCities, worldRegionals } from "./regional-data.ts";

// FRC questions about events, cities, and teams around the world. A question stores only a
// few answers, because every match saves its questions. The full lists are added when an
// answer is checked, like the other official lists in brownout-catalog.ts.

const places: Record<string, string[]> = {
  AB: ["Alberta"], BC: ["British Columbia"], ON: ["Ontario"], QC: ["Quebec"],
  AL: ["Alabama"], AR: ["Arkansas"], AZ: ["Arizona"], CA: ["California"], CO: ["Colorado"], CT: ["Connecticut"],
  FL: ["Florida"], GA: ["Georgia"], HI: ["Hawaii"], IA: ["Iowa"], ID: ["Idaho"], IL: ["Illinois"], IN: ["Indiana"],
  KS: ["Kansas"], LA: ["Louisiana"], MA: ["Massachusetts"], MD: ["Maryland"], ME: ["Maine"], MI: ["Michigan"],
  MN: ["Minnesota"], MO: ["Missouri"], MS: ["Mississippi"], NC: ["North Carolina"], ND: ["North Dakota"],
  NH: ["New Hampshire"], NJ: ["New Jersey"], NV: ["Nevada"], NY: ["New York"], OH: ["Ohio"], OK: ["Oklahoma"],
  OR: ["Oregon"], PA: ["Pennsylvania"], RI: ["Rhode Island"], SC: ["South Carolina"], TN: ["Tennessee"], TX: ["Texas"],
  UT: ["Utah"], VA: ["Virginia"], VT: ["Vermont"], WA: ["Washington"], WI: ["Wisconsin"],
  Türkiye: ["Turkey"], Taiwan: ["Chinese Taipei"],
};

const entries = (rows: string[]) => rows.flatMap((row, tier) => row.split(";").filter(Boolean).map(entry => {
  const [name, ...others] = entry.split("|");
  return { name, others, tier };
}));
const saint = (name: string) => /^St\. /.test(name) ? [name.replace("St.", "Saint")] : [];

const regionals = (rows: string[]) => entries(rows).map<Supplement>(({ name, others, tier }) => {
  const names = [name, ...saint(name), ...others];
  return [name + " Regional", tier, ...names, ...names.flatMap(n => [n + " Regional", "Regional " + n])];
});

const cities = (rows: string[]) => entries(rows).map<Supplement>(({ name, others, tier }) => {
  const [city, place] = name.split(", ");
  const names = [city, ...saint(city), ...others];
  return [name, tier, ...names, ...names.flatMap(n => [place, ...(places[place] ?? [])].map(p => n + " " + p))];
});

// Players know a team by its number, its name, or both. Sponsors and schools are often part
// of the official name ("PrepaTec - ABTOMAT - VISE"), so each distinctive part counts too.
function teams(rows: string[]): Supplement[] {
  const list = entries(rows).map(({ name, tier }) => {
    const [number, ...words] = name.split(" ");
    return { number, name: words.join(" "), tier };
  });
  const parts = (name: string) => name.split(/\s+-\s*|\s*-\s+/).map(s => s.trim()).filter(Boolean);
  const uses = new Map<string, number>();
  for (const t of list) for (const key of new Set([t.name, ...parts(t.name)].map(normalize))) uses.set(key, (uses.get(key) ?? 0) + 1);
  const short = (name: string) => name.replace(/^(?:team|the)\s+/i, "").replace(/\s+(?:robotics team|robotics|robotik|team)$/i, "");
  return list.map(({ number, name, tier }) => {
    const pieces = parts(name);
    const names = [name, ...(pieces.length > 1 ? pieces.filter(p => uses.get(normalize(p)) === 1) : [])];
    // A shortened name counts unless it is too short or is another team's full name.
    names.push(...names.map(short).filter(s => normalize(s).length > 3 && !uses.has(normalize(s))));
    const known = [...new Set(names)].filter(n => /[a-z]/.test(normalize(n)));
    return [(number + " " + name).trim(), tier, number, ...known, ...known.slice(0, 1).map(n => n + " " + number)];
  });
}

interface Regional { topic: string; category: string; prompt: string; answers: Supplement[] }

const regional: Regional[] = [
  { topic: "regionals", category: "FIRST", prompt: "Name an FRC regional event, past or present.",
    answers: [...regionals(usRegionals), ...regionals(worldRegionals)] },
  { topic: "regionals", category: "FIRST", prompt: "Name an FRC regional held outside the United States.",
    answers: regionals(worldRegionals) },
  { topic: "cities", category: "Geography", prompt: "Name a city that has hosted an official FRC event.",
    answers: [...cities(usCities), ...cities(worldCities)] },
  { topic: "cities", category: "Geography", prompt: "Name a city outside the United States that has hosted an official FRC event.",
    answers: cities(worldCities) },
  { topic: "teams", category: "Teams", prompt: "Name an FRC team from Canada, by number or name.",
    answers: teams(rosters.canada) },
  { topic: "teams", category: "Teams", prompt: "Name an FRC team from Latin America or the Caribbean, by number or name.",
    answers: teams(rosters.latinAmerica) },
  { topic: "teams", category: "Teams", prompt: "Name an FRC team from the Asia-Pacific region, by number or name.",
    answers: teams(rosters.asiaPacific) },
  { topic: "teams", category: "Teams", prompt: "Name an FRC team from Europe, the Middle East or Africa, by number or name.",
    answers: teams(rosters.emea) },
];

// Two regional questions on one topic would ask for much the same answers.
export const regionalTopics = new Map(regional.map(r => [r.prompt, "Regional " + r.topic]));
export const regionalAnswers = new Map(regional.map(r => [r.prompt, r.answers]));

export const regionalQuestions: ProgramQuestion[] = regional.map(({ category, prompt, answers }) => {
  const sample = [0, 1, 2, 3, 4].flatMap(tier => answers.filter(a => a[1] === tier).slice(0, 3));
  return { programs: ["frc"], question: { category, prompt,
    answers: sample.map(([name, tier]) => ({ name, tier, aliases: [] })) } };
});
