import { travas, type Desafio, type Jogada } from "./game";

/** Um quadro por palavra, do começo ao fim. Em partidas longas, repetições seguidas viram uma linha. */
export const evolucao = (desafio: Desafio, jogadas: readonly Jogada[], limite = 10) => {
  const linhas = [desafio.origem, ...jogadas.map((j) => j.palavra)].map((p) => travas(p, desafio.destino));
  if (linhas.length <= limite) return linhas;
  return linhas.filter((l, i) => i === 0 || l.join() !== linhas[i - 1].join());
};

export const textoParaCompartilhar = (desafio: Desafio, jogadas: readonly Jogada[], endereco: string) =>
  [
    `Salto nº ${desafio.numero} · ${desafio.origem} → ${desafio.destino}`,
    `${jogadas.length} turnos (mínimo ${desafio.minimo})`,
    "",
    ...evolucao(desafio, jogadas).map((l) => l.map((t) => (t ? "🟩" : "⬜")).join("")),
    "",
    endereco,
  ].join("\n");
