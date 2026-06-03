export type Dictionary = ReadonlyMap<string, string>;
export type Challenge = { number: number; date: string; source: string; target: string; minimum: number };
export type Move = { word: string; undo?: boolean };

export const normalizeWord = (text: string) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").toUpperCase();

// Uppercase unaccented keys map to uppercase words with their original accents.
export const createDictionary = (text: string): Dictionary =>
  new Map(
    text.split(/\r?\n/).filter(Boolean).map((p) => [normalizeWord(p), p.toUpperCase()]),
  );

export const lockedLetters = (word: string, target: string) =>
  [...normalizeWord(word)].map((letter, i) => letter === normalizeWord(target)[i]);

export const buildRow = (previous: string, target: string, typed: readonly string[]) => {
  let next = 0;
  const base = normalizeWord(previous);
  return lockedLetters(previous, target).map((isLocked, i) =>
    isLocked ? base[i] : (typed[next++] ?? ""),
  );
};

export const countEditableLetters = (previous: string, target: string) =>
  lockedLetters(previous, target).filter((t) => !t).length;

export type ValidationResult =
  | { ok: true; word: string }
  | { ok: false; reason: "incomplete" | "unchanged" | "tooManyChanges" | "unknownWord" };

export const validateMove = (previous: string, target: string, typed: readonly string[], dictionary: Dictionary): ValidationResult => {
  const row = buildRow(previous, target, typed);
  if (row.some((l) => !l)) return { ok: false, reason: "incomplete" };
  const base = normalizeWord(previous);
  const changes = row.filter((l, i) => l !== base[i]).length;
  if (changes === 0) return { ok: false, reason: "unchanged" };
  if (changes > 1) return { ok: false, reason: "tooManyChanges" };
  const word = dictionary.get(row.join(""));
  return word ? { ok: true, word } : { ok: false, reason: "unknownWord" };
};

export const changedIndices = (previous: string, target: string, typed: readonly string[]) => {
  const editable = [...normalizeWord(previous)].filter((_, i) => !lockedLetters(previous, target)[i]);
  return typed.flatMap((l, i) => (l && l !== editable[i] ? [i] : []));
};

// Undo pops the active path while the full history retains the return move.
export const currentPath = (source: string, moves: readonly Move[]) => {
  const path = [source];
  for (const j of moves) {
    if (j.undo) path.pop();
    else path.push(j.word);
  }
  return path;
};

// Breadth-first search that preserves locked letters.
export const shortestPath = (source: string, target: string, words: { has(p: string): boolean }): string[] | null => {
  const start = normalizeWord(source);
  const end = normalizeWord(target);
  const parents = new Map<string, string | null>([[start, null]]);
  const queue = [start];
  for (const current of queue) {
    if (current === end) {
      const path: string[] = [];
      for (let p: string | null = end; p; p = parents.get(p) ?? null) path.unshift(p);
      return path;
    }
    for (let i = 0; i < current.length; i++) {
      if (current[i] === end[i]) continue;
      for (let c = 65; c <= 90; c++) {
        const p = current.slice(0, i) + String.fromCharCode(c) + current.slice(i + 1);
        if (!parents.has(p) && words.has(p)) {
          parents.set(p, current);
          queue.push(p);
        }
      }
    }
  }
  return null;
};

export const rating = (turns: number, minimum: number) => {
  const extra = turns - minimum;
  if (extra <= 0) return "Perfeito!";
  if (extra <= 2) return "Excelente!";
  if (extra <= 5) return "Muito bem!";
  if (extra <= 10) return "Boa!";
  return "Conseguiu!";
};
