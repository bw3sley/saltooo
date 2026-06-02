// Build public/words.txt from https://github.com/fserb/pt-br (MIT).
// Usage: node scripts/build-dictionary.mjs <folder containing lexico, conjugacoes and icf>
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const folder = process.argv[2];
if (!folder) throw new Error("Provide the folder containing lexico, conjugacoes and icf.");
const readLines = (name) => readFileSync(join(folder, name), "utf8").split(/\r?\n/).filter(Boolean);
const stripAccents = (p) => p.normalize("NFD").replace(/\p{M}/gu, "");
const isValid = (p) => /^\p{Ll}+$/u.test(p) && /^[a-z]{4,6}$/.test(stripAccents(p));

const lexicon = new Set(readLines("lexico"));
const rarity = new Map(readLines("icf").map((l) => {
  const i = l.lastIndexOf(",");
  return [l.slice(0, i), Number(l.slice(i + 1))];
}));

// Include plurals and feminine forms only when the corpus supports them.
const bases = (p) => [
  [/s$/, ""], [/es$/, ""], [/a$/, "o"], [/as$/, "o"], [/a$/, ""], [/as$/, ""], [/ns$/, "m"], [/ões$/, "ão"],
  [/ães$/, "ão"], [/ais$/, "al"], [/éis$/, "el"], [/óis$/, "ol"], [/is$/, "il"], [/uis$/, "ul"], [/ã$/, "ão"], [/ãs$/, "ão"],
].filter(([end]) => end.test(p)).map(([end, replacement]) => p.replace(end, replacement));

const accepted = new Set([...lexicon, ...readLines("conjugacoes")].filter(isValid));
for (const p of rarity.keys()) if (isValid(p) && bases(p).some((b) => lexicon.has(b))) accepted.add(p);

// Keep the most common spelling for each unaccented key.
const spelling = new Map();
const weight = (p) => rarity.get(p) ?? 99;
for (const p of accepted) {
  const key = stripAccents(p);
  const current = spelling.get(key);
  if (!current || weight(p) < weight(current)) spelling.set(key, p);
}
// Exclude a rare word that would unfairly shorten LONGE → PERTO.
spelling.delete("pongo");
const list = [...spelling.values()].sort();
writeFileSync("public/words.txt", list.join("\n") + "\n");
if (process.argv[3]) writeFileSync(process.argv[3], JSON.stringify(Object.fromEntries(list.map((p) => [stripAccents(p), weight(p)]))));
console.log(`${list.length} words`);
