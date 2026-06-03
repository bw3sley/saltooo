import { decodeChallenge } from "@/utils/challenge-payload";
import { normalizeWord, type Challenge } from "@/utils/game";
import { brasiliaDate } from "@/utils/date";

async function request(url: string) {
  const r = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return r;
}

export async function fetchWords(): Promise<string> {
  return (await request("/words.txt")).text();
}

export async function fetchChallenge(): Promise<Challenge> {
  const response = await request("/api/challenge");
  const challenge = decodeChallenge(await response.json());
  const { source, target, minimum, number, date } = challenge;
  if (date !== brasiliaDate(new Date()) || !Number.isSafeInteger(number) || number < 1 ||
      !Number.isSafeInteger(minimum) || minimum < 1 ||
      typeof source !== "string" || typeof target !== "string" || source.length !== target.length ||
      ![source, target].every(word => /^[A-Z]{4,6}$/.test(normalizeWord(word))) ||
      normalizeWord(source) === normalizeWord(target)) {
    throw new Error("Invalid daily challenge");
  }
  return challenge;
}
