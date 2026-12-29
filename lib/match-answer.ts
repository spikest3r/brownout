import { fold, normalize } from "./game.ts";
import type { Answer } from "./types.ts";

const orderedWords = (value: string): string => fold(value).match(/[a-z0-9]+/g)?.sort().join(" ") || "";

function phraseDistance(inputWords: string[], spelling: string): number {
  const remaining = inputWords.filter(word => !["a", "an", "the"].includes(word));
  const termWords = orderedWords(spelling).split(" ");
  const extras = remaining.length - termWords.length;
  if (extras < 0 || extras > (termWords.length >= 3 ? 3 : 2)) return Infinity;
  if (termWords.length === 1 && termWords[0].length < 6) return Infinity;
  let typo = 0, abbreviated = 0;
  for (const word of termWords) {
    let index = remaining.indexOf(word);
    if (index < 0 && !typo && word.length >= 4) {
      index = remaining.findIndex(candidate => distance(candidate, word, 1) === 1);
      if (index >= 0) typo = 1;
    }
    // "auto path" for "Autonomous Path": a shortened word in a multi-word answer.
    if (index < 0 && termWords.length >= 2 && word.length > 4) {
      index = remaining.findIndex(candidate => candidate.length >= 4 && word.startsWith(candidate));
      if (index >= 0) abbreviated = 1;
    }
    if (index < 0) return Infinity;
    remaining.splice(index, 1);
  }
  if (extras < 1 && !abbreviated) return Infinity;
  return 2 + Math.max(extras, 0) / termWords.length + typo * 0.5 + abbreviated * 0.5;
}

// Banded edit distance, including an adjacent letter swap as one edit.
function distance(a: string, b: string, limit: number): number {
  const miss = limit + 1;
  if (Math.abs(a.length - b.length) > limit) return miss;
  let older = new Uint16Array(b.length + 1).fill(miss);
  let previous = Uint16Array.from({ length: b.length + 1 }, (_, j) => Math.min(j, miss));
  let current = new Uint16Array(b.length + 1).fill(miss);
  for (let i = 1; i <= a.length; i++) {
    const start = Math.max(1, i - limit), end = Math.min(b.length, i + limit);
    current[start - 1] = start === 1 ? Math.min(i, miss) : miss;
    if (end < b.length) current[end + 1] = miss;
    for (let j = start; j <= end; j++) {
      current[j] = Math.min(current[j - 1] + 1, previous[j] + 1,
        previous[j - 1] + Number(a[i - 1] !== b[j - 1]));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        current[j] = Math.min(current[j], older[j - 2] + 1);
      }
    }
    [older, previous, current] = [previous, current, older];
  }
  return previous[b.length];
}

export interface MatchResult {
  answer?: Answer;
  suggestions?: string[];
}

// Match a complete activity to its object, never an arbitrary substring.
// The action label keeps "starting a team" separate from "mentoring a team".
const actions: [string, RegExp, RegExp?][] = [
  ["host", /^(?:host(?:ing)?|organi[sz](?:e|ing)|hold(?:ing)?|run(?:ning)?|put(?:ting)? on|plan(?:ning)?)\s+/, /\b(?:scrimmages?|tournaments?|events?|competitions?|workshops?|camps?|seminars?|webinars?|classes|class|sessions?|drives?|fundraisers?|fairs?|festivals?|open houses?|meetings?|demos?|demonstrations?|presentations?|stem nights?|outreach days?)$/],
  ["wear", /^(?:wear(?:ing)?|put(?:ting)? on)\s+/, /\b(?:glasses|goggles|protection|gloves|masks?|helmets?|shields?|shoes|boots|ppe)$/],
  ["check", /^(?:check(?:ing)?|inspect(?:ing)?|verify|verifying)\s+/],
  ["mentor", /^(?:mentor(?:ing)?|coach(?:ing)?)\s+/, /\b(?:teams?|students?|rookies?|fll|ftc|clubs?)$/],
  ["start", /^(?:start(?:ing)?|found(?:ing)?|creat(?:e|ing))\s+/, /\b(?:teams?|clubs?|programs?|chapters?)$/],
  ["give", /^(?:giv(?:e|ing)|deliver(?:ing)?)\s+/, /\b(?:demos?|demonstrations?|presentations?|talks?)$/],
  ["attend", /^(?:attend(?:ing)?|participat(?:e|ing) in|tak(?:e|ing) part in)\s+/],
  ["perform", /^(?:perform(?:ing)?|conduct(?:ing)?|do(?:ing)?|carry(?:ing)? out)\s+/],
  ["use", /^(?:use|using|utili[sz](?:e|ing))\s+/],
];

function responseText(input: string) {
  return input.trim().toLowerCase()
    .replace(/[.!?]+$/, "")
    .replace(/^(?:i(?:'d| would) (?:say|use|pick)|my answer is)\s+/, "")
    .replace(/^(?:a|an|the)\s+/, "");
}

// "Team 6989", "FRC Team #6989", and "Team Kaiser" mean the same as "6989" and "Kaiser".
const withoutTeam = (text: string): string => normalize(
  text.replace(/^(?:frc|ftc|team|number|no\b|[\s#.])+(?=\d)/, "").replace(/^team\s+/, ""));

function activity(text: string) {
  for (const [action, prefix, nouns] of actions) {
    if (!prefix.test(text)) continue;
    const object = text.replace(prefix, "").replace(/^(?:a|an|the)\s+/, "");
    if (nouns && !nouns.test(object)) continue;
    if (object.length < 3 || /^\d+$/.test(normalize(object)) ||
        /^(?:no|not|never|without|nothing|anything|something|it|the|a|an)\b/.test(object)) continue;
    return { action, object, implied: !!nouns || action === "use" };
  }
}

function spokenForms(cleaned: string) {
  const forms = new Set<string>();
  const word = normalize(cleaned);
  if (!word || /^\d+$/.test(word)) return forms;
  forms.add(word);
  if (/[^s]s$/.test(word) && word.length > 3 && !/(?:us|is|ics|ous)$/.test(word)) {
    forms.add(word.slice(0, -1));
    if (/(?:ches|shes|xes|sses)$/.test(word)) forms.add(word.slice(0, -2));
    if (/ies$/.test(word)) forms.add(word.slice(0, -3) + "y");
  } else if (word.length >= 3 && /[a-z]$/.test(word)) {
    forms.add(word + "s");
    if (word.endsWith("y")) forms.add(word.slice(0, -1) + "ies");
  }
  return forms;
}

export function matchAnswer(answers: Answer[], input: unknown, conversational = false): MatchResult {
  if (typeof input !== "string" || input.length > 120) return {};
  const guess = normalize(input);
  if (!guess) return {};
  const text = conversational ? responseText(input) : "";
  const forms = spokenForms(text);
  const teamless = withoutTeam(text);
  let team: Answer | undefined;
  const phrase = conversational ? activity(text) : undefined;
  const objects = phrase && spokenForms(phrase.object);
  const alternatives = new Set<Answer>();
  const related = new Set<Answer>();
  for (const answer of answers) {
    for (const spelling of [answer.name, ...answer.aliases]) {
      const term = normalize(spelling);
      if (term === guess) return { answer };
      if (!conversational) continue;
      if (term === teamless) team ??= answer;
      if (forms.has(term)) alternatives.add(answer);
      if (phrase?.implied && objects?.has(term)) related.add(answer);
      if (!spelling.includes(" ")) continue;
      const stored = activity(responseText(spelling));
      if (!stored) continue;
      const object = normalize(stored.object);
      if (forms.has(object) || (phrase?.action === stored.action && objects?.has(object))) {
        related.add(answer);
      }
    }
  }
  if (team) return { answer: team };
  if (alternatives.size === 1) return { answer: [...alternatives][0] };
  if (!alternatives.size && related.size === 1) return { answer: [...related][0] };
  if (!alternatives.size && related.size > 1) {
    return related.size <= 3 ? { suggestions: [...related].map(a => a.name) } : {};
  }
  if (guess.length < 3 || /^\d+$/.test(guess)) return {};

  const words = orderedWords(input);
  const inputWords = words.split(" ");
  const numbers = guess.match(/\d+/g)?.join("/") || "";
  let best = Infinity;
  let suggestions: string[] = [];
  for (const answer of answers) {
    let closest = Infinity;
    for (const spelling of [answer.name, ...answer.aliases]) {
      const term = normalize(spelling), length = Math.min(term.length, guess.length);
      if (length < 3 || (term.match(/\d+/g)?.join("/") || "") !== numbers) continue;
      const limit = length >= 6 ? 3 : length >= 4 ? 2 : 1;
      const reordered = words.includes(" ") && words === orderedWords(spelling);
      const edits = reordered ? 1 : distance(guess, term, limit);
      if (edits <= limit) closest = Math.min(closest, edits);
      closest = Math.min(closest, phraseDistance(inputWords, spelling));
    }
    if (closest === Infinity || closest > best) continue;
    if (closest < best) { best = closest; suggestions = []; }
    suggestions.push(answer.name);
  }
  return suggestions.length && suggestions.length <= 3 ? { suggestions } : {};
}
