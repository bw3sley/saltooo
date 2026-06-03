import { decodeChallenge, encodeChallenge } from "@/utils/challenge-payload";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import {
  currentPath, lockedLetters, normalizeWord, validateMove,
  type Challenge, type Dictionary, type Move, type ValidationResult,
} from "@/utils/game";

export type Reason = Extract<ValidationResult, { ok: false }>["reason"];
export type Theme = "ivory" | "slate";
type GameSession = { challenge: Challenge; moves: Move[]; completed: boolean };
type Stats = { started: number; perfectWins: number; errors: number; turns: number[] };

type SavedState = {
  game: GameSession | null;
  stats: Stats;
  theme: Theme;
  reduceMotion: boolean;
  seenHelp: boolean;
};

function serialize({ game, stats, theme, reduceMotion, seenHelp }: SavedState) {
  return { game, stats, theme, reduceMotion, seenHelp };
}

type LegacySave = {
  partida: {
    desafio: ReturnType<typeof encodeChallenge>;
    jogadas: { palavra: string; desfeita?: boolean }[];
    concluida: boolean;
  } | null;
  numeros: { iniciadas: number; perfeitas: number; erros: number; turnos: number[] };
  tema: string;
  reduzir: boolean;
  viuAjuda: boolean;
};

function deserialize(saved: LegacySave): SavedState {
  const { partida: game, numeros: stats } = saved;
  return {
    game: game && {
      challenge: decodeChallenge(game.desafio),
      moves: game.jogadas.map(({ palavra, desfeita }) => ({ word: palavra, undo: desfeita })),
      completed: game.concluida,
    },
    stats: { started: stats.iniciadas, perfectWins: stats.perfeitas, errors: stats.erros, turns: stats.turnos },
    theme: saved.tema === "ardosia" ? "slate" : "ivory",
    reduceMotion: saved.reduzir,
    seenHelp: saved.viuAjuda,
  };
}

type State = SavedState & {
  typed: string[];
  cursor: number;
  current: number | null;
  // Increment on each error to replay the shake.
  error: { reason: Reason; attempt: number } | null;
  // Only animate moves made during this visit.
  live: boolean;
  start: (challenge: Challenge) => void;
  typeLetter: (letter: string) => void;
  erase: () => void;
  submit: (dictionary: Dictionary) => void;
  select: (index: number) => void;
  undo: (index: number) => void;
  setTheme: (theme: Theme) => void;
  setReduceMotion: (reduceMotion: boolean) => void;
  closeHelp: () => void;
};

export const currentWord = (p: GameSession) => currentPath(p.challenge.source, p.moves).at(-1)!;

function validSession(game: GameSession | null | undefined): game is GameSession {
  if (!game?.challenge || !Array.isArray(game.moves)) return false;
  const { source, target, date, minimum } = game.challenge;
  const isWord = (word: string) => typeof word === "string" && /^[A-Z]{4,6}$/.test(normalizeWord(word));
  if (!isWord(source) || !isWord(target) || target.length !== source.length ||
      typeof date !== "string" || !Number.isFinite(Date.parse(date)) || !Number.isInteger(minimum)) return false;
  let depth = 0;
  for (const move of game.moves) {
    if (!isWord(move?.word) || move.word.length !== source.length) return false;
    depth += move.undo ? -1 : 1;
    if (depth < 0) return false;
  }
  return game.completed === (normalizeWord(currentWord(game)) === normalizeWord(target));
}

const editableLetters = (game: GameSession) => {
  const word = currentWord(game);
  const locked = lockedLetters(word, game.challenge.target);
  return [...normalizeWord(word)].filter((_, i) => !locked[i]);
};

const resetRow = (s: State) => {
  s.typed = editableLetters(s.game!);
  s.cursor = 0;
  s.current = null;
  s.error = null;
};

let lastSave: string | null = null;
let saveFailed = false;
function warnSaveFailure() {
  if (!saveFailed) window.dispatchEvent(new Event("salto-save-failed"));
  saveFailed = true;
}

export const useGame = create<State>()(
  persist(
    immer((set) => ({
      game: null,
      stats: { started: 0, perfectWins: 0, errors: 0, turns: [] },
      theme: "ivory",
      reduceMotion: false,
      seenHelp: false,
      typed: [],
      cursor: 0,
      current: null,
      error: null,
      live: false,

      start: (challenge) => set((s) => {
        const sameGame = s.game?.challenge.date === challenge.date
          && s.game.challenge.source === challenge.source && s.game.challenge.target === challenge.target;
        if (!sameGame) s.game = { challenge, moves: [], completed: false };
        s.live = false;
        resetRow(s);
      }),

      select: (index) => set((s) => {
        if (index >= 0 && index < s.typed.length) s.cursor = index;
      }),

      typeLetter: (letter) => set((s) => {
        if (!s.game || s.game.completed || !/^[A-Z]$/.test(letter)) return;
        s.typed = editableLetters(s.game);
        s.current = s.typed[s.cursor] === letter ? null : s.cursor;
        s.typed[s.cursor] = letter;
        s.error = null;
      }),

      erase: () => set((s) => {
        if (!s.game || s.game.completed) return;
        s.typed = editableLetters(s.game);
        s.current = null;
        s.error = null;
      }),

      submit: (dictionary) => set((s) => {
        const p = s.game;
        if (!p || p.completed || s.current === null) return;
        const previous = currentWord(p);
        const r = validateMove(previous, p.challenge.target, s.typed, dictionary);
        if (!r.ok) {
          s.error = { reason: r.reason, attempt: (s.error?.attempt ?? 0) + 1 };
          if (r.reason === "incomplete") return;
          s.stats.errors++;
          s.cursor = s.current;
          return;
        }
        if (p.moves.length === 0) s.stats.started++;
        p.moves.push({ word: r.word });
        s.live = true;
        resetRow(s);
        if (s.typed.length === 0) {
          p.completed = true;
          s.stats.turns.push(p.moves.length);
          if (p.moves.length <= p.challenge.minimum) s.stats.perfectWins++;
        }
      }),

      undo: (index) => set((s) => {
        const p = s.game;
        if (!p || p.completed) return;
        const path = currentPath(p.challenge.source, p.moves);
        if (!Number.isInteger(index) || index < 0 || index >= path.length - 1) return;
        for (let i = path.length - 2; i >= index; i--) {
          p.moves.push({ word: path[i], undo: true });
        }
        s.live = true;
        resetRow(s);
      }),

      setTheme: (theme) => set((s) => { s.theme = theme; }),
      setReduceMotion: (reduceMotion) => set((s) => { s.reduceMotion = reduceMotion; }),
      closeHelp: () => set((s) => { s.seenHelp = true; }),
    })),
    {
      name: "salto",
      storage: createJSONStorage<SavedState>(() => ({
        getItem(key) {
          try {
            lastSave = window.localStorage.getItem(key);
            return lastSave;
          } catch {
            warnSaveFailure();
            return null;
          }
        },
        setItem(key, value) {
          if (typeof window === "undefined") return;
          try {
            // A suspended tab can resume before its storage event arrives.
            const latest = window.localStorage.getItem(key);
            if (latest !== lastSave && latest !== null) {
              void useGame.persist.rehydrate();
              return;
            }
            if (value !== latest) window.localStorage.setItem(key, value);
            lastSave = value;
            saveFailed = false;
          } catch {
            warnSaveFailure();
          }
        },
        removeItem: key => window.localStorage.removeItem(key),
      })),
      version: 2,
      skipHydration: true,
      partialize: serialize,
      merge: (saved, state) => {
        const data = saved as Partial<SavedState> | undefined;
        if (!data) return state;
        const stats = data.stats;
        const count = (n = 0) => Number.isSafeInteger(n) && n >= 0 ? n : 0;
        const next: State = {
          ...state,
          game: validSession(data.game) ? data.game : null,
          stats: {
            started: count(stats?.started), errors: count(stats?.errors), perfectWins: count(stats?.perfectWins),
            turns: Array.isArray(stats?.turns) ? stats.turns.filter(n => count(n) > 0) : [],
          },
          theme: data.theme === "slate" ? "slate" : "ivory",
          reduceMotion: data.reduceMotion === true,
          seenHelp: data.seenHelp === true,
        };
        if (next.game && JSON.stringify(next.game) !== JSON.stringify(state.game)) {
          next.live = false;
          resetRow(next);
        }
        return next;
      },
      migrate: (saved, version) => {
        if (version !== 1) throw new Error("Unsupported save version");
        return deserialize(saved as LegacySave);
      },
    },
  ),
);
