import { afterEach, expect, it, vi } from "vitest";
import { fetchChallenge } from "./game";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("rejects stale and malformed challenges before they can replace a save", async () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-28T03:00:00Z"));
  const today = { numero: 2, data: "2026-12-28", origem: "JOGO", destino: "DADO", minimo: 4 };
  const request = vi.fn();
  vi.stubGlobal("fetch", request);
  for (const change of [{ data: "2026-12-27" }, { destino: "PERTO" }, { minimo: 0 }]) {
    request.mockResolvedValueOnce(Response.json({ ...today, ...change }));
    await expect(fetchChallenge()).rejects.toThrow("Invalid daily challenge");
  }
  request.mockResolvedValueOnce(Response.json(today));
  await expect(fetchChallenge()).resolves.toMatchObject({ source: "JOGO", target: "DADO" });
});
