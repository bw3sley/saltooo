import { create } from "zustand";
import { persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import {
  caminhoAtual, letrasLivres, letrasTrocadas, validar,
  type Desafio, type Dicionario, type Jogada, type Resultado,
} from "@/utils/game";

export type Motivo = Extract<Resultado, { ok: false }>["motivo"];
export type Tema = "marfim" | "ardosia";
type Partida = { desafio: Desafio; jogadas: Jogada[]; concluida: boolean };
type Numeros = { iniciadas: number; perfeitas: number; erros: number; turnos: number[] };

type Salvo = {
  partida: Partida | null;
  numeros: Numeros;
  tema: Tema;
  reduzir: boolean;
  viuAjuda: boolean;
};
type Estado = Salvo & {
  digitadas: string[];
  /** Posição, entre as letras livres, que recebe a próxima letra. */
  cursor: number;
  atual: number | null;
  /** `vez` muda a cada erro, para a linha tremer de novo. */
  erro: { motivo: Motivo; vez: number } | null;
  /** Jogadas feitas nesta visita. Só elas animam. */
  aoVivo: boolean;
  iniciar: (desafio: Desafio) => void;
  digitar: (letra: string) => void;
  apagar: () => void;
  confirmar: (dicionario: Dicionario) => void;
  desfazer: () => void;
  mudarTema: (tema: Tema) => void;
  mudarReduzir: (reduzir: boolean) => void;
  fecharAjuda: () => void;
};

export const palavraAtual = (p: Partida) => caminhoAtual(p.desafio.origem, p.jogadas).at(-1)!;

const limparLinha = (s: Estado) => {
  const p = s.partida!;
  s.digitadas = Array(letrasLivres(palavraAtual(p), p.desafio.destino)).fill("");
  s.cursor = 0;
  s.atual = null;
  s.erro = null;
};

export const useJogo = create<Estado>()(
  persist(
    immer((set) => ({
      partida: null,
      numeros: { iniciadas: 0, perfeitas: 0, erros: 0, turnos: [] },
      tema: "marfim",
      reduzir: false,
      viuAjuda: false,
      digitadas: [],
      cursor: 0,
      atual: null,
      erro: null,
      aoVivo: false,

      iniciar: (desafio) => set((s) => {
        const mesma = s.partida?.desafio.data === desafio.data
          && s.partida.desafio.origem === desafio.origem && s.partida.desafio.destino === desafio.destino;
        if (!mesma) s.partida = { desafio, jogadas: [], concluida: false };
        s.aoVivo = false;
        limparLinha(s);
      }),

      digitar: (letra) => set((s) => {
        if (!s.partida || s.partida.concluida || s.cursor >= s.digitadas.length) return;
        s.digitadas[s.cursor] = letra;
        s.atual = s.cursor;
        s.erro = null;
        const vazia = s.digitadas.indexOf("");
        s.cursor = vazia < 0 ? s.digitadas.length : vazia;
      }),

      apagar: () => set((s) => {
        if (!s.partida || s.partida.concluida) return;
        // Na correção, o cursor está em cima de uma letra. Fora dela, apaga a anterior.
        const alvo = s.digitadas[s.cursor] ? s.cursor : s.cursor - 1;
        if (alvo < 0) return;
        s.digitadas[alvo] = "";
        s.cursor = alvo;
        s.atual = alvo > 0 ? alvo - 1 : null;
        s.erro = null;
      }),

      confirmar: (dicionario) => set((s) => {
        const p = s.partida;
        if (!p || p.concluida) return;
        const anterior = palavraAtual(p);
        const r = validar(anterior, p.desafio.destino, s.digitadas, dicionario);
        if (!r.ok) {
          s.erro = { motivo: r.motivo, vez: (s.erro?.vez ?? 0) + 1 };
          if (r.motivo === "incompleta") return;
          s.numeros.erros++;
          s.cursor = letrasTrocadas(anterior, p.desafio.destino, s.digitadas).at(-1) ?? s.digitadas.length - 1;
          return;
        }
        if (p.jogadas.length === 0) s.numeros.iniciadas++;
        p.jogadas.push({ palavra: r.palavra });
        s.aoVivo = true;
        limparLinha(s);
        if (s.digitadas.length === 0) {
          p.concluida = true;
          s.numeros.turnos.push(p.jogadas.length);
          if (p.jogadas.length <= p.desafio.minimo) s.numeros.perfeitas++;
        }
      }),

      desfazer: () => set((s) => {
        const p = s.partida;
        if (!p || p.concluida) return;
        const volta = caminhoAtual(p.desafio.origem, p.jogadas).at(-2);
        if (!volta) return;
        p.jogadas.push({ palavra: volta, desfeita: true });
        s.aoVivo = true;
        limparLinha(s);
      }),

      mudarTema: (tema) => set((s) => { s.tema = tema; }),
      mudarReduzir: (reduzir) => set((s) => { s.reduzir = reduzir; }),
      fecharAjuda: () => set((s) => { s.viuAjuda = true; }),
    })),
    {
      name: "salto",
      version: 1,
      skipHydration: true,
      partialize: ({ partida, numeros, tema, reduzir, viuAjuda }): Salvo => ({ partida, numeros, tema, reduzir, viuAjuda }),
    },
  ),
);
