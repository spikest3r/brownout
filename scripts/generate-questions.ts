// Local, one-off tool: asks Gemini for new questions with answer lists and writes them to lib/generated-questions.ts.
// Run: npm run generate-questions -- [--count N] [--batch N] [--answers N] [--category "Name"] [--model name] [--dry-run]
// Generated questions are appended to the seed bank. Review the diff before committing.
// The API key is read from GEMINI_API_KEY if set, otherwise typed in hidden. It is never saved or logged.
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { seed } from "../lib/seed.ts";
import { generatedQuestions } from "../lib/generated-questions.ts";
import { CATEGORIES, TIERS, normalize, validateBank } from "../lib/game.ts";
import type { Question } from "../lib/types.ts";
import { DEFAULT_MODEL, HttpError, generateText, getKey, parseJson, preflight, sleep } from "./gemini-client.ts";

// Must match the stride used by starter() in lib/seed.ts. A bank size that is a multiple of it breaks the daily rotation.
const STRIDE = 37;
const MIN_ANSWERS = 10; // scripts/check-game.ts requires at least 10 answers per question
const MAX_ANSWERS = 250;
const MAX_ALIASES = 30;
const PACE_MS = 6000;

const OUT = fileURLToPath(new URL("../lib/generated-questions.ts", import.meta.url));

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(name);
const value = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const dryRun = flag("--dry-run");
const count = Number(value("--count") ?? 10);
const batch = Number(value("--batch") ?? 5);
const answersPer = Number(value("--answers") ?? 25);
const categoryArg = value("--category");
const model = value("--model") ?? DEFAULT_MODEL;

type Entry = { name: string; tier: number; aliases: string[] };

const ANSWER_SCHEMA = {
  type: "object",
  properties: {
    name: { type: "string" },
    tier: { type: "integer" },
    aliases: { type: "array", items: { type: "string" } },
  },
  required: ["name", "tier", "aliases"],
};

const RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    questions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          prompt: { type: "string" },
          answers: { type: "array", items: ANSWER_SCHEMA },
        },
        required: ["prompt", "answers"],
      },
    },
  },
  required: ["questions"],
};

const tierLegend = TIERS.map((t, i) => `${i} = ${t.name} (${t.points} pts)`).join("; ");

function buildPrompt(category: string, n: number, perQuestion: number, avoid: string[]): string {
  return [
    "You are writing questions for a naming game for robotics and engineering teams (FIRST, FLL, FTC, FRC and makers).",
    `Write ${n} NEW questions in the category "${category}".`,
    'Each question is one short prompt that starts with "Name" and asks the player to name things, for example: "Name a type of gear."',
    `Each question needs about ${perQuestion} accepted answers. For each answer: name = a concise canonical name; tier = 0-4 (${tierLegend}); aliases = 1-5 other correct names or spellings.`,
    "Every answer must be factually correct for its question. Prefer a clear, checkable set of answers over vague ones.",
    avoid.length ? `Do not repeat or closely reword these existing questions: ${avoid.join(" | ")}` : "",
    "Respond with JSON only.",
  ].filter(Boolean).join("\n");
}

// Keeps valid answers only; drops collisions, bad tiers, and over-long text.
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- external JSON, narrowed field by field below
function cleanAnswers(items: any[]): Entry[] {
  const seen = new Set<string>();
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
    out.push({ name, tier, aliases });
    if (out.length >= MAX_ANSWERS) break;
  }
  return out;
}

// Turns one model item into a Question, or null when it fails any check.
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- external JSON, narrowed in cleanAnswers and validateBank
function cleanQuestion(item: any, category: string, seenPrompts: Set<string>): Question | null {
  const prompt = typeof item?.prompt === "string" ? item.prompt.trim() : "";
  if (prompt.length < 6 || prompt.length > 240 || seenPrompts.has(normalize(prompt))) return null;
  const answers = cleanAnswers(Array.isArray(item.answers) ? item.answers : []);
  if (answers.length < MIN_ANSWERS) return null;
  try {
    return validateBank({ prompt, category, answers });
  } catch {
    return null;
  }
}

function writeOut(list: Question[]) {
  const body = list.map((q) => "  " + JSON.stringify(q, null, 2).replace(/\n/g, "\n  ") + ",").join("\n");
  const text =
    'import type { Question } from "./types.ts";\n' +
    "// Written by scripts/generate-questions.ts. Review the diff before committing.\n" +
    "export const generatedQuestions: Question[] = [\n" +
    body + (body ? "\n" : "") +
    "];\n";
  fs.writeFileSync(OUT, text, "utf8");
}

async function main() {
  if (categoryArg && !CATEGORIES.includes(categoryArg)) {
    throw Error(`Unknown category. Use one of: ${CATEGORIES.join(", ")}`);
  }
  const categories = categoryArg ? [categoryArg] : CATEGORIES;

  // Hand-written and legacy questions are everything in the seed except the generated ones.
  const base = seed.length - generatedQuestions.length;
  const list: Question[] = [...generatedQuestions];
  const startLen = list.length;
  const seenPrompts = new Set(seed.map((q) => normalize(q.prompt)));

  const key = await getKey();
  await preflight(key, model);
  console.log(`Key and model OK. Target: ${count} new question(s) in batches of ${batch}, using ${model}.`);
  console.log(`Categories: ${categories.join(", ")}. Bank size now ${base + list.length}.`);
  if (dryRun) {
    console.log("Dry run: nothing written.");
    return;
  }

  const maxBatches = Math.ceil(count / batch) * 3 + 3;
  let attempts = 0;
  while (list.length - startLen < count && attempts < maxBatches) {
    if (attempts > 0) await sleep(PACE_MS);
    const category = categories[attempts % categories.length];
    const want = Math.min(batch, count - (list.length - startLen));
    attempts++;
    const label = `[batch ${attempts}] ${category} (want ${want})`;
    try {
      const avoid = list.filter((q) => q.category === category).map((q) => q.prompt);
      const raw = await generateText(model, key, buildPrompt(category, want, answersPer, avoid), RESPONSE_SCHEMA);
      const items = parseJson(raw)?.questions;
      const fresh: Question[] = [];
      for (const item of Array.isArray(items) ? items : []) {
        const q = cleanQuestion(item, category, seenPrompts);
        if (q) {
          fresh.push(q);
          seenPrompts.add(normalize(q.prompt));
        }
      }
      if (fresh.length === 0) {
        console.log(`${label}\n  skipped: no valid questions`);
        continue;
      }
      list.push(...fresh.slice(0, want));
      // Keep the bank size off multiples of STRIDE; drop the newest question if it would land on one.
      let dropped = 0;
      while (list.length > startLen && (base + list.length) % STRIDE === 0) {
        list.pop();
        dropped++;
      }
      writeOut(list);
      console.log(`${label}\n  +${fresh.length - dropped} questions${dropped ? ` (${dropped} dropped to keep the rotation valid)` : ""}`);
    } catch (e) {
      if (e instanceof HttpError && (e.status === 401 || e.status === 403)) throw e;
      console.log(`${label}\n  failed: ${(e as Error).message}`);
    }
  }
  console.log(`Done. ${list.length - startLen} new question(s) in lib/generated-questions.ts. Bank size now ${base + list.length}.`);
}

main().catch((e) => {
  console.error(`Error: ${(e as Error).message}`);
  process.exitCode = 1;
});
