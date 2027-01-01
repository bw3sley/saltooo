import { lockedLetters, type Challenge, type Move } from "./game";

export const progressRows = (challenge: Challenge, moves: readonly Move[], limit = 10) => {
  const rows = [challenge.source, ...moves.map((j) => j.word)].map((p) => lockedLetters(p, challenge.target));
  if (rows.length <= limit) return rows;
  return rows.filter((l, i) => i === 0 || l.join() !== rows[i - 1].join());
};

export const shareText = (challenge: Challenge, moves: readonly Move[], address: string) =>
  [
    `Saltooo nº ${challenge.number} · ${challenge.source} → ${challenge.target}`,
    `${moves.length} turnos (mínimo ${challenge.minimum})`,
    "",
    ...progressRows(challenge, moves).map((l) => l.map((t) => (t ? "🟩" : "⬜")).join("")),
    "",
    address,
  ].join("\n");
