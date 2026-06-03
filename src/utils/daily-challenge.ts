import { challenges, START_DATE } from "@/constants/challenges";
import { brasiliaDate, daysBetween } from "./date";
import type { Challenge } from "./game";

export const dailyChallenge = (now: Date): Challenge => {
  const date = brasiliaDate(now);
  const days = Math.max(0, daysBetween(START_DATE, date));
  const [source, target, minimum] = challenges[days % challenges.length];
  return { number: days + 1, date, source, target, minimum };
};
