import { normalize, TIERS } from "./game.mjs";

// Backslash protects punctuation in existing answer names when editing them as text.
const escapeTerm = text => text.replace(/[\\,|\r\n]/g, c => "\\" + c);
export function formatAnswerBoxes(answers) {
  return TIERS.map((_, tier) => answers.filter(a => a.tier === tier)
    .map(a => [a.name, ...a.aliases].map(escapeTerm).join(" | ")).join("\n"));
}

function splitBox(text) {
  const groups = [];
  let parts = [], term = "";
  function finishTerm() {
    if (term.trim()) parts.push(term.trim());
    term = "";
  }
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === "\\" && i + 1 < text.length && /[\\,|\r\n]/.test(text[i + 1])) {
      term += text[++i];
    } else if (c === "|") {
      finishTerm();
    } else if (c === "," || c === "\n" || c === "\r") {
      finishTerm();
      if (parts.length) groups.push(parts);
      parts = [];
    } else {
      term += c;
    }
  }
  finishTerm();
  if (parts.length) groups.push(parts);
  return groups;
}

export function parseAnswerBoxes(boxes) {
  return boxes.flatMap((text, tier) => {
    const groups = splitBox(text);
    // A pasted standalone synonym can already belong to a named answer in this box.
    const grouped = new Set(groups.filter(parts => parts.length > 1).flat().map(normalize));
    const singles = new Set();
    return groups.flatMap(([name, ...aliases]) => {
      const key = normalize(name);
      if (!aliases.length) {
        if (grouped.has(key) || singles.has(key)) return [];
        singles.add(key);
      }
      return [{ name, aliases, tier }];
    });
  });
}
