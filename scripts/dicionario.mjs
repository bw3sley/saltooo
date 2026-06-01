// Gera public/palavras.txt a partir de https://github.com/fserb/pt-br (MIT).
// Uso: node scripts/dicionario.mjs <pasta com lexico, conjugacoes e icf>
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const pasta = process.argv[2];
if (!pasta) throw new Error("Informe a pasta com lexico, conjugacoes e icf.");
const ler = (nome) => readFileSync(join(pasta, nome), "utf8").split(/\r?\n/).filter(Boolean);
const semAcento = (p) => p.normalize("NFD").replace(/\p{M}/gu, "");
const serve = (p) => /^\p{Ll}+$/u.test(p) && /^[a-z]{4,6}$/.test(semAcento(p));

const lexico = new Set(ler("lexico"));
const raridade = new Map(ler("icf").map((l) => {
  const i = l.lastIndexOf(",");
  return [l.slice(0, i), Number(l.slice(i + 1))];
}));

// O léxico só traz a forma básica. Plurais e femininos entram se também aparecem no corpus.
const bases = (p) => [
  [/s$/, ""], [/es$/, ""], [/a$/, "o"], [/as$/, "o"], [/a$/, ""], [/as$/, ""], [/ns$/, "m"], [/ões$/, "ão"],
  [/ães$/, "ão"], [/ais$/, "al"], [/éis$/, "el"], [/óis$/, "ol"], [/is$/, "il"], [/uis$/, "ul"], [/ã$/, "ão"], [/ãs$/, "ão"],
].filter(([fim]) => fim.test(p)).map(([fim, troca]) => p.replace(fim, troca));

const aceitas = new Set([...lexico, ...ler("conjugacoes")].filter(serve));
for (const p of raridade.keys()) if (serve(p) && bases(p).some((b) => lexico.has(b))) aceitas.add(p);

// Grafias que só mudam no acento viram uma entrada. Fica a mais comum.
const grafia = new Map();
const peso = (p) => raridade.get(p) ?? 99;
for (const p of aceitas) {
  const chave = semAcento(p);
  const atual = grafia.get(chave);
  if (!atual || peso(p) < peso(atual)) grafia.set(chave, p);
}
// Fora: palavra obscura que encurtaria LONGE → PERTO e tornaria o mínimo injusto.
grafia.delete("pongo");
const lista = [...grafia.values()].sort();
writeFileSync("public/palavras.txt", lista.join("\n") + "\n");
if (process.argv[3]) writeFileSync(process.argv[3], JSON.stringify(Object.fromEntries(lista.map((p) => [semAcento(p), peso(p)]))));
console.log(`${lista.length} palavras`);
