import type { Answer, Question, Tier } from "./types.ts";

// Set to false before release to close replay access on both the client and server.
export const REPLAY_ENABLED = true;

export const TIERS: Tier[] = [
  {name:"Kit Part",points:10,color:"#a0adc6",icon:"nut"},
  {name:"Pit Spare",points:25,color:"#68dcc3",icon:"wrench"},
  {name:"Custom Fab",points:50,color:"#79aff9",icon:"gear"},
  {name:"Captain’s Pick",points:75,color:"#c3a0ff",icon:"star"},
  {name:"Blue Banner",points:100,color:"#ffbd70",icon:"flag"}
];

export const CATEGORIES: string[] = ["Toolbox","Mechanisms","Electronics","Software","Game history","Fabrication","Pit crew","FIRST","Teams","Awards","Geography"];

export const MAX_ANSWERS = 1000;
// Letters that Unicode does not split into a base letter and an accent. Without this
// map they would be deleted, so "Şanlıurfa" and "Łódź" would lose letters.
const LETTERS: Record<string, string> = {ı:"i",ø:"o",ł:"l",đ:"d",ð:"d",ħ:"h",ŧ:"t",ß:"ss",æ:"ae",œ:"oe",þ:"th"};
// Most answers are plain ASCII, and checking one compares thousands of spellings.
export const fold = (s: string): string => /^[\x20-\x7e]*$/.test(s) ? s.toLowerCase() :
  s.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[ıøłđðħŧßæœþ]/g,c=>LETTERS[c]);
export const normalize = (s: unknown): string => fold(String(s ?? "")).replace(/[^a-z0-9]/g,"");

export function dayOf(date: Date = new Date()): string {
  const p = new Intl.DateTimeFormat("en-US",{timeZone:"America/Los_Angeles",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(date);
  const val = (k: string): string => p.find(x => x.type === k)!.value;
  return [val("year"), val("month"), val("day")].join("-");
}

// Validates untrusted JSON from the developer desk; every field is checked below.
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- external JSON, narrowed field by field below
export function validateBank(q: any): Question {
  if(!q||typeof q.prompt!=="string"||q.prompt.trim().length<6||q.prompt.length>240)throw Error("Use a prompt between 6 and 240 characters.");
  if(!CATEGORIES.includes(q.category))throw Error("Choose a category.");
  if(!Array.isArray(q.answers)||q.answers.length<1||q.answers.length>MAX_ANSWERS)throw Error("Include 1–"+MAX_ANSWERS+" accepted answers.");
  const seen = new Set<string>();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- external JSON, narrowed field by field below
  const answers: Answer[] = q.answers.map((a: any) => {
    if(!a||typeof a.name!=="string"||!normalize(a.name)||a.name.length>100||!Number.isInteger(a.tier)||a.tier<0||a.tier>4)throw Error("Every answer needs a name and a rarity.");
    if(!Array.isArray(a.aliases)||a.aliases.length>30||a.aliases.some((s: unknown)=>typeof s!=="string"||!normalize(s)||s.length>100))throw Error("Check alternative spellings (30 per answer maximum).");
    const words = [a.name, ...a.aliases].map(normalize);
    for(const word of new Set(words)){if(seen.has(word))throw Error("The spelling “"+word+"” appears in more than one answer or rarity. Keep it in one place.");seen.add(word);}
    return {name:a.name.trim(),tier:a.tier,aliases:[...new Set<string>(a.aliases.map((x: string)=>x.trim()).filter((x: string)=>normalize(x)!==normalize(a.name)))]};
  });
  return {prompt:q.prompt.trim(),category:q.category,answers};
}
