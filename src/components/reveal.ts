import { lockedLetters } from "@/utils/game";

export const flipDuration = 0.28;
export const lockDuration = 0.18;
const stagger = 0.07;

// Locked tiles occupy no time in the reveal sequence.
export function revealTiming(previous: string, target: string, reduced: boolean) {
  let count = 0;
  const delays = lockedLetters(previous, target).map(locked =>
    locked || reduced ? null : count++ * stagger,
  );
  const revealDuration = count ? (count - 1) * stagger + flipDuration : 0;
  return { delays, revealDuration };
}
