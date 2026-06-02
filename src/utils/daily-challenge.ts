import { desafios, INICIO } from "@/constants/challenges";
import { dataDeBrasilia, diasEntre } from "./date";
import type { Desafio } from "./game";

/** Depois do último desafio, a lista recomeça. */
export const desafioDoDia = (agora: Date): Desafio => {
  const data = dataDeBrasilia(agora);
  const dias = Math.max(0, diasEntre(INICIO, data));
  const [origem, destino, minimo] = desafios[dias % desafios.length];
  return { numero: dias + 1, data, origem, destino, minimo };
};
