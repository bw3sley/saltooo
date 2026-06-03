import type { Challenge } from "./game";

// Cached API responses and version 1 saves share this format.
export const encodeChallenge = ({ number, date, source, target, minimum }: Challenge) => ({
  numero: number, data: date, origem: source, destino: target, minimo: minimum,
});

export const decodeChallenge = (payload: ReturnType<typeof encodeChallenge>): Challenge => ({
  number: payload.numero, date: payload.data, source: payload.origem,
  target: payload.destino, minimum: payload.minimo,
});
