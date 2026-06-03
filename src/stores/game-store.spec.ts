import { expect, it, vi } from "vitest";

it("migrates version 1 saves and edits one position at a time", async () => {
  const save = {
    version: 1,
    state: {
      partida: {
        desafio: { numero: 1, data: "2026-12-27", origem: "LONGE", destino: "PERTO", minimo: 6 },
        jogadas: [{ palavra: "MONGE" }, { palavra: "LONGE", desfeita: true }],
        concluida: false,
      },
      numeros: { iniciadas: 2, perfeitas: 1, erros: 3, turnos: [6] },
      tema: "ardosia", reduzir: true, viuAjuda: true,
    },
  };
  let stored = JSON.stringify(save);
  const setItem = vi.fn((_key: string, value: string) => { stored = value; });
  vi.stubGlobal("window", { localStorage: { getItem: () => stored, setItem } });
  try {
    const { useGame } = await import("./game-store");
    await useGame.persist.rehydrate();
    const state = useGame.getState();
    expect(state).toMatchObject({
      game: { moves: [{ word: "MONGE" }, { word: "LONGE", undo: true }], completed: false },
      stats: { started: 2, perfectWins: 1, errors: 3, turns: [6] },
      theme: "slate", reduceMotion: true, seenHelp: true,
    });
    state.start({ number: 1, date: "2026-12-27", source: "LONGE", target: "PERTO", minimum: 6 });
    const [key, value] = setItem.mock.lastCall!;
    expect(key).toBe("salto");
    expect(JSON.parse(value)).toEqual({ version: 2, state: {
      game: state.game, stats: state.stats, theme: "slate", reduceMotion: true, seenHelp: true,
    } });
    const dictionary = new Map([["MONGE", "MONGE"], ["MONTE", "MONTE"]]);
    state.typeLetter("M");
    state.select(1);
    state.typeLetter("A");
    expect(useGame.getState().typed.join("")).toBe("LANGE");
    state.erase();
    expect(useGame.getState().typed.join("")).toBe("LONGE");
    expect(useGame.getState().cursor).toBe(1);
    state.select(0);
    state.typeLetter("M");
    state.submit(dictionary);
    state.select(3);
    state.typeLetter("T");
    state.submit(dictionary);
    state.undo(0);
    expect(useGame.getState().game?.moves.slice(-2)).toEqual([
      { word: "MONGE", undo: true }, { word: "LONGE", undo: true },
    ]);
    stored = value;
    state.select(1);
    expect(stored).toBe(value);
    expect(useGame.getState().game?.moves).toHaveLength(2);
  } finally {
    vi.unstubAllGlobals();
  }
});

it("recovers valid parts of an incomplete save without losing moves or preferences", async () => {
  const challenge = { number: 1, date: "2026-12-27", source: "LONGE", target: "PERTO", minimum: 6 };
  const game = { challenge, moves: [{ word: "MONGE" }], completed: false };
  const state = { game, stats: { started: 1 }, theme: "slate" };
  const localStorage = { getItem: () => JSON.stringify({ version: 2, state }), setItem: vi.fn() };
  vi.resetModules();
  vi.stubGlobal("window", { localStorage });
  try {
    const { useGame } = await import("./game-store");
    await useGame.persist.rehydrate();
    expect(useGame.getState()).toMatchObject({ game, theme: "slate", stats: {
      started: 1, turns: [], errors: 0, perfectWins: 0,
    } });
    state.game.moves = [{ word: "" }];
    await useGame.persist.rehydrate();
    expect(useGame.getState()).toMatchObject({ game: null, theme: "slate", stats: { started: 1 } });
  } finally {
    vi.unstubAllGlobals();
  }
});
