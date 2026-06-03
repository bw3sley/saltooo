import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";
import { challenges } from "@/constants/challenges";
import { progressRows, shareText } from "./share";
import { brasiliaDate, timeUntilMidnight, formatClock } from "./date";
import { dailyChallenge } from "./daily-challenge";
import { rating, createDictionary, shortestPath, buildRow, normalizeWord, validateMove, type Challenge } from "./game";
import { currentWord, useGame } from "@/stores/game-store";

const dictionary = createDictionary(readFileSync("public/words.txt", "utf8"));
const challenge: Challenge = { number: 1, date: "2026-12-27", source: "LONGE", target: "PERTO", minimum: 6 };

describe("rules", () => {
  it("restores accents on a valid move", () => {
    expect(validateMove("MANTA", "MANHÃ", ["H"], dictionary)).toEqual({ ok: true, word: "MANHÃ" });
  });
  it("explains each rejection", () => {
    const reason = (p: string) => validateMove("LONGE", "PERTO", [...p], dictionary);
    expect(reason("LONGE")).toMatchObject({ reason: "unchanged" });
    expect(reason("MONTE")).toMatchObject({ reason: "tooManyChanges" });
    expect(reason("LONGX")).toMatchObject({ reason: "unknownWord" });
    expect(reason("LON")).toMatchObject({ reason: "incomplete" });
  });
  it("fills locked letters in the row", () => {
    expect(buildRow("MONTE", "PERTO", ["P", "O"])).toEqual(["P", "O", "", "T", ""]);
  });
  it("rates the game by turns above the minimum", () => {
    expect([6, 8, 11, 16, 17].map((t) => rating(t, 6))).toEqual(["Perfeito!", "Excelente!", "Muito bem!", "Boa!", "Conseguiu!"]);
  });
});

describe("challenges", () => {
  it("has 40 unique challenges", () => {
    expect(challenges).toHaveLength(40);
    expect(new Set(challenges.map((d) => d.join())).size).toBe(40);
  });
  it.each(challenges)("%s → %s takes at least %i turns", (source, target, minimum) => {
    expect(dictionary.get(normalizeWord(source))).toBe(source);
    expect(dictionary.get(normalizeWord(target))).toBe(target);
    expect(shortestPath(source, target, dictionary)!.length - 1).toBe(minimum);
  });
});

describe("calendar", () => {
  it("rolls over at midnight in Brasília", () => {
    expect(brasiliaDate(new Date("2026-12-28T02:59:59Z"))).toBe("2026-12-27");
    expect(dailyChallenge(new Date("2026-12-28T03:00:00Z"))).toMatchObject({ number: 2, date: "2026-12-28", source: "JOGO" });
    expect(formatClock(timeUntilMidnight("2026-12-27", Date.parse("2026-12-27T21:40:18Z")))).toBe("05:19:42");
  });
  it("restarts the list on day 41", () => {
    expect(dailyChallenge(new Date("2027-02-05T12:00:00Z"))).toMatchObject({ number: 41, source: "LONGE" });
  });
});

describe("game", () => {
  const getGame = useGame.getState;
  const initial = getGame();
  const play = (letters: string) => {
    const index = [...letters].findIndex((letter, i) => letter !== getGame().typed[i]);
    getGame().select(index);
    getGame().typeLetter(letters[index]);
    getGame().submit(dictionary);
  };
  beforeEach(() => {
    useGame.setState(initial, true);
    getGame().start(challenge);
  });

  it("wins in the minimum turns by typing only editable letters", () => {
    ["MONGE", "MONTE", "PONE", "ONO", "OR", "E"].forEach(play);
    expect(getGame().game!.completed).toBe(true);
    expect(getGame().game!.moves.map((j) => j.word)).toEqual(["MONGE", "MONTE", "PONTE", "PONTO", "PORTO", "PERTO"]);
    expect(getGame().stats).toEqual({ started: 1, perfectWins: 1, errors: 0, turns: [6] });
  });
  it("corrects only the wrong letter without spending a turn on the error", () => {
    ["MONGE", "MONTE"].forEach(play);
    play("BONE");
    expect(getGame().game!.moves).toHaveLength(2);
    expect(getGame().stats.errors).toBe(1);
    expect(getGame().cursor).toBe(0);
    play("F");
    expect(currentWord(getGame().game!)).toBe("FONTE");
  });
  it("undo costs a turn and restores the previous word and locks", () => {
    ["MONGE", "MONTE"].forEach(play);
    expect(getGame().typed.join("")).toBe("MONE");
    getGame().undo(1);
    expect(currentWord(getGame().game!)).toBe("MONGE");
    expect(getGame().typed).toHaveLength(5);
    getGame().undo(0);
    getGame().undo(0);
    expect(currentWord(getGame().game!)).toBe("LONGE");
    expect(getGame().game!.moves).toHaveLength(4);
  });
  it("keeps the same game until the next day", () => {
    play("MONGE");
    getGame().start(challenge);
    expect(getGame().game!.moves).toHaveLength(1);
    getGame().start({ ...challenge, date: "2026-12-28" });
    expect(getGame().game!.moves).toHaveLength(0);
  });
});

describe("sharing", () => {
  it("hides intermediate words", () => {
    const text = shareText(challenge, [{ word: "MONGE" }, { word: "MONTE" }], "https://exemplo");
    expect(text).toContain("LONGE → PERTO");
    expect(text).not.toMatch(/MONGE|MONTE/);
    expect(text).toContain("⬜⬜⬜🟩⬜");
  });
  it("collapses consecutive repeats in long games", () => {
    expect(progressRows(challenge, Array(20).fill({ word: "MONGE" }))).toHaveLength(1);
  });
});
