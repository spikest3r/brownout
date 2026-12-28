import { normalize } from "./game.ts";
import type { Answer } from "./types.ts";

const orderedWords = (value: string): string => value.normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f]/g, "").match(/[a-z0-9]+/g)?.sort().join(" ") || "";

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

// Only compare whole responses. Never remove arbitrary words, guess a team number,
// or turn a typo suggestion into an automatic score.
function spokenForms(input: string) {
  const forms = new Set<string>();
  const cleaned = input.trim().toLowerCase()
    .replace(/^(?:i(?:'d| would) (?:say|use|pick)|my answer is|using|use)\s+/, "")
    .replace(/^(?:a|an|the)\s+/, "");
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
  const forms = conversational ? spokenForms(input) : new Set<string>();
  const alternatives = new Set<Answer>();
  for (const answer of answers) {
    for (const spelling of [answer.name, ...answer.aliases]) {
      const term = normalize(spelling);
      if (term === guess) return { answer };
      if (forms.has(term)) alternatives.add(answer);
    }
  }
  if (alternatives.size === 1) return { answer: [...alternatives][0] };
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
