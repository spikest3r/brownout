import { normalize } from "./game.ts";

// Player-name rules: format, uniqueness key, and a conservative profanity and impersonation filter.
// Edit these lists to change what is blocked. Keep the entries lowercase and letters only.

// Blocked when they appear anywhere in the name with separators removed (catches "f u c k" and "ba_stard").
const BLOCKED_INSIDE = ["fuck", "shit", "bitch", "cunt", "pussy", "asshole", "bastard", "whore", "slut", "faggot", "nigger", "nigga", "retard", "porn", "penis", "vagina", "twat", "wank", "hitler", "kike", "spic", "chink"];
// Blocked only as a whole word, so short words inside normal words ("class", "assemble") stay allowed.
const BLOCKED_WORDS = ["ass", "sex", "tit", "tits", "cum", "cock", "dick", "rape", "rapist", "nazi"];
// Names players should not claim, since they look like staff or the game itself.
const RESERVED_WORDS = ["admin", "administrator", "moderator", "mod", "official", "support", "developer", "staff", "einstein"];
const RESERVED_INSIDE = ["pitshift","brownout"];

// Common leetspeak substitutions, applied before filtering: "@ss" -> "ass", "sh1t" -> "shit".
const LEET: Record<string, string> = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "8": "b", "@": "a", "$": "s", "!": "i", "+": "t" };

export const NAME_MIN = 3;
export const NAME_MAX = 16;

export function cleanName(raw: unknown): { name: string; key: string } {
  if (typeof raw !== "string") throw Error("Enter a name first.");
  const name = raw.replace(/\s+/g, " ").trim();
  if (name.length < NAME_MIN || name.length > NAME_MAX) throw Error(`Names are ${NAME_MIN} to ${NAME_MAX} characters.`);
  if (!/^[A-Za-z0-9 _-]+$/.test(name)) throw Error("Use letters, numbers, spaces, hyphens, or underscores.");
  const key = normalize(name);
  if (key.length < NAME_MIN) throw Error("Names need at least three letters or numbers.");
  if (isBlocked(name)) throw Error("Pick another name.");
  return { name, key };
}

function isBlocked(name: string): boolean {
  const words = name.toLowerCase().split(/[\s_-]+/).map(word => [...word].map(ch => LEET[ch] ?? ch).join("").replace(/[^a-z]/g, "")).filter(Boolean);
  const joined = words.join("");
  if (words.some(word => BLOCKED_WORDS.includes(word) || RESERVED_WORDS.includes(word))) return true;
  if (BLOCKED_INSIDE.some(term => joined.includes(term))) return true;
  return RESERVED_INSIDE.some(term => joined.includes(term));
}
