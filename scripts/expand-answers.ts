// Local, one-off tool: asks Gemini for extra accepted answers and writes them to lib/generated-answers.ts.
// Run: npm run expand-answers -- [--dry-run] [--limit N] [--only "text"] [--per N] [--model name]
// The API key is read from GEMINI_API_KEY if set, otherwise typed in hidden. It is never saved or logged.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { seed } from "../lib/seed.ts";
import { normalize, validateBank, TIERS } from "../lib/game.ts";
import { expandAnswers, hasHandAdditions } from "../lib/expanded-answers.ts";
import { generated } from "../lib/generated-answers.ts";
import type { Question } from "../lib/types.ts";
import { DEFAULT_MODEL, HttpError, generateText, getKey, parseJson, preflight, sleep } from "./gemini-client.ts";

type Entry = [string, number, ...string[]];

const OUT = fileURLToPath(new URL("../lib/generated-answers.ts", import.meta.url));
const PACE_MS = 6000;
const MAX_ANSWERS = 250;
const MAX_ALIASES = 30;

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(name);
const value = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const dryRun = flag("--dry-run");
const limit = Number(value("--limit") ?? Infinity);
const only = value("--only")?.toLowerCase();
const per = Number(value("--per") ?? 40);
const model = value("--model") ?? DEFAULT_MODEL;

const RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    answers: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          tier: { type: "integer" },
          aliases: { type: "array", items: { type: "string" } },
        },
        required: ["name", "tier", "aliases"],
      },
    },
  },
  required: ["answers"],
};

const tierLegend = TIERS.map((t, i) => `${i} = ${t.name} (${t.points} pts)`).join("; ");

function buildPrompt(q: Question, count: number): string {
  const known = expandAnswers(q).answers.flatMap((a) => [a.name, ...a.aliases]);
  return [
    "You are building the answer list for a robotics and engineering naming game.",
    `Question: "${q.prompt}"`,
    `Category: ${q.category}`,
    `Rarity tiers: ${tierLegend}. Tier 0 is the most common answer; tier 4 is obscure but still correct.`,
    `Already accepted (do not repeat any of these, in any spelling): ${known.join("; ")}`,
    `Return up to ${count} NEW answers that are factually correct for the question.`,
    "For each: name = a concise canonical name, tier = 0-4, aliases = 2-6 realistic alternative spellings or phrasings (plurals, spacing, common misspellings, abbreviations).",
    "Do not include anything that is wrong or off-topic. Respond with JSON only.",
  ].join("\n");
}

// Keeps only answers that are valid and do not reuse a spelling already in use.
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- external JSON, narrowed field by field below
function sanitize(q: Question, items: any[], seen: Set<string>): Entry[] {
  const out: Entry[] = [];
  for (const item of items) {
    const name = typeof item?.name === "string" ? item.name.trim() : "";
    const tier = item?.tier;
    if (!normalize(name) || name.length > 100 || !Number.isInteger(tier) || tier < 0 || tier > 4) continue;
    if (seen.has(normalize(name))) continue;
    const aliases: string[] = [];
    for (const alias of Array.isArray(item.aliases) ? item.aliases : []) {
      if (typeof alias !== "string") continue;
      const trimmed = alias.trim();
      const key = normalize(trimmed);
      if (!key || trimmed.length > 100 || key === normalize(name) || seen.has(key)) continue;
      if (aliases.length >= MAX_ALIASES || aliases.some((a) => normalize(a) === key)) continue;
      aliases.push(trimmed);
    }
    seen.add(normalize(name));
    aliases.forEach((a) => seen.add(normalize(a)));
    out.push([name, tier, ...aliases]);
  }
  // Keep the question under the per-question answer cap.
  const room = Math.max(0, MAX_ANSWERS - q.answers.length);
  return out.slice(0, room);
}

// Final gate: the merged question must pass the same validator the developer desk uses.
function passesValidator(q: Question, entries: Entry[]): boolean {
  const answers = [
    ...q.answers,
    ...entries.map(([name, tier, ...aliases]) => ({ name, tier, aliases })),
  ];
  try {
    validateBank({ prompt: q.prompt, category: q.category, answers });
    return true;
  } catch {
    return false;
  }
}

function writeOut(out: Record<string, Entry[]>) {
  const keys = Object.keys(out).filter((k) => out[k].length > 0);
  const body = keys
    .map((k) => `  ${JSON.stringify(k)}: [\n${out[k].map((e) => "    " + JSON.stringify(e)).join(",\n")},\n  ],`)
    .join("\n");
  const text =
    "// Written by scripts/expand-answers.ts. Review the diff before committing.\n" +
    "// Format: prompt -> [canonical name, tier 0-4, ...aliases]. Hand-written entries in expanded-answers.ts win on conflicts.\n" +
    "export const generated: Record<string, [string, number, ...string[]][]> = {\n" +
    body + (body ? "\n" : "") +
    "};\n";
  fs.writeFileSync(OUT, text, "utf8");
}

async function main() {
  const existing: Record<string, Entry[]> = {};
  for (const k of Object.keys(generated)) existing[k] = generated[k].map((e) => [...e] as Entry);

  const targets = seed.filter(
    (q) =>
      !hasHandAdditions(q.prompt) &&
      !Object.hasOwn(generated, q.prompt) &&
      (!only || q.prompt.toLowerCase().includes(only)),
  ).slice(0, limit);

  if (targets.length === 0) {
    console.log("Nothing to expand: every matching question already has supplemental answers.");
    return;
  }

  const key = await getKey();
  await preflight(key, model);
  console.log(`Key and model OK. ${targets.length} question(s) to expand with ${model}.`);

  if (dryRun) {
    for (const q of targets) console.log(`  - ${q.prompt}`);
    console.log("Dry run: nothing written.");
    return;
  }

  const out = existing;
  let done = 0;
  for (const [i, q] of targets.entries()) {
    if (i > 0) await sleep(PACE_MS);
    const label = `[${i + 1}/${targets.length}] ${q.prompt}`;
    try {
      const raw = await generateText(model, key, buildPrompt(q, per), RESPONSE_SCHEMA);
      const items = parseJson(raw)?.answers;
      const seen = new Set(expandAnswers(q).answers.flatMap((a) => [a.name, ...a.aliases]).map(normalize));
      const entries = sanitize(q, Array.isArray(items) ? items : [], seen);
      if (entries.length === 0 || !passesValidator(q, entries)) {
        console.log(`${label}\n  skipped: no valid answers`);
        continue;
      }
      out[q.prompt] = entries;
      writeOut(out);
      done++;
      console.log(`${label}\n  +${entries.length} answers`);
    } catch (e) {
      if (e instanceof HttpError && (e.status === 401 || e.status === 403)) throw e;
      console.log(`${label}\n  failed: ${(e as Error).message}`);
    }
  }
  console.log(`Done. ${done} question(s) written to lib/generated-answers.ts.`);
}

main().catch((e) => {
  console.error(`Error: ${(e as Error).message}`);
  process.exitCode = 1;
});
