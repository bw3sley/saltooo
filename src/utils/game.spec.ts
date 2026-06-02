import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";
import { desafios } from "@/constants/challenges";
import { evolucao, textoParaCompartilhar } from "./share";
import { dataDeBrasilia, faltaParaVirar, relogio } from "./date";
import { desafioDoDia } from "./daily-challenge";
import { avaliacao, criarDicionario, menorCaminho, montarLinha, normalizar, validar, type Desafio } from "./game";
import { palavraAtual, useJogo } from "@/stores/game-store";

const dicionario = criarDicionario(readFileSync("public/words.txt", "utf8"));
const desafio: Desafio = { numero: 1, data: "2026-12-27", origem: "LONGE", destino: "PERTO", minimo: 6 };

describe("regras", () => {
  it("aceita uma troca e devolve a grafia certa", () => {
    expect(validar("LONGE", "PERTO", [..."MONGE"], dicionario)).toEqual({ ok: true, palavra: "MONGE" });
    expect(validar("MANTA", "MANHÃ", ["H"], dicionario)).toEqual({ ok: true, palavra: "MANHÃ" });
  });
  it("explica cada recusa", () => {
    const motivo = (p: string) => validar("LONGE", "PERTO", [...p], dicionario);
    expect(motivo("LONGE")).toMatchObject({ motivo: "igual" });
    expect(motivo("MONTE")).toMatchObject({ motivo: "muitas" });
    expect(motivo("LONGX")).toMatchObject({ motivo: "inexistente" });
    expect(motivo("LON")).toMatchObject({ motivo: "incompleta" });
  });
  it("encaixa as letras verdes na linha", () => {
    expect(montarLinha("MONTE", "PERTO", ["P", "O"])).toEqual(["P", "O", "", "T", ""]);
  });
  it("dá a avaliação pelos turnos acima do mínimo", () => {
    expect([6, 8, 11, 16, 17].map((t) => avaliacao(t, 6))).toEqual(["Perfeito!", "Excelente!", "Muito bem!", "Boa!", "Conseguiu!"]);
  });
});

describe("desafios", () => {
  it("são 40, sem repetir", () => {
    expect(desafios).toHaveLength(40);
    expect(new Set(desafios.map((d) => d.join())).size).toBe(40);
  });
  it.each(desafios)("%s → %s tem mínimo %i", (origem, destino, minimo) => {
    expect(dicionario.get(normalizar(origem))).toBe(origem);
    expect(dicionario.get(normalizar(destino))).toBe(destino);
    expect(menorCaminho(origem, destino, dicionario)!.length - 1).toBe(minimo);
  });
});

describe("dia", () => {
  it("vira à meia-noite de Brasília", () => {
    expect(dataDeBrasilia(new Date("2026-12-28T02:59:59Z"))).toBe("2026-12-27");
    expect(desafioDoDia(new Date("2026-12-28T03:00:00Z"))).toMatchObject({ numero: 2, data: "2026-12-28", origem: "JOGO" });
    expect(relogio(faltaParaVirar("2026-12-27", Date.parse("2026-12-27T21:40:18Z")))).toBe("05:19:42");
  });
  it("recomeça a lista no 41º dia", () => {
    expect(desafioDoDia(new Date("2027-02-05T12:00:00Z"))).toMatchObject({ numero: 41, origem: "LONGE" });
  });
});

describe("partida", () => {
  const jogo = useJogo.getState;
  const inicial = jogo();
  const jogar = (letras: string) => {
    [...letras].forEach(jogo().digitar);
    jogo().confirmar(dicionario);
  };
  beforeEach(() => {
    useJogo.setState(inicial, true);
    jogo().iniciar(desafio);
  });

  it("chega ao destino no mínimo digitando só o que falta", () => {
    ["MONGE", "MONTE", "PONE", "ONO", "OR", "E"].forEach(jogar);
    // MONTE → PONTE → PONTO → PORTO → PERTO
    expect(jogo().partida!.concluida).toBe(true);
    expect(jogo().partida!.jogadas.map((j) => j.palavra)).toEqual(["MONGE", "MONTE", "PONTE", "PONTO", "PORTO", "PERTO"]);
    expect(jogo().numeros).toEqual({ iniciadas: 1, perfeitas: 1, erros: 0, turnos: [6] });
  });
  it("erro não gasta turno e a correção troca só a letra errada", () => {
    ["MONGE", "MONTE"].forEach(jogar);
    jogar("BONE");
    expect(jogo().partida!.jogadas).toHaveLength(2);
    expect(jogo().numeros.erros).toBe(1);
    expect(jogo().cursor).toBe(0);
    jogar("F");
    expect(palavraAtual(jogo().partida!)).toBe("FONTE");
  });
  it("desfazer custa um turno, volta uma palavra e devolve as travas", () => {
    ["MONGE", "MONTE"].forEach(jogar);
    expect(jogo().digitadas).toHaveLength(4);
    jogo().desfazer();
    expect(palavraAtual(jogo().partida!)).toBe("MONGE");
    expect(jogo().digitadas).toHaveLength(5);
    jogo().desfazer();
    jogo().desfazer();
    expect(palavraAtual(jogo().partida!)).toBe("LONGE");
    expect(jogo().partida!.jogadas).toHaveLength(4);
  });
  it("apaga da direita para a esquerda", () => {
    [..."MON"].forEach(jogo().digitar);
    jogo().apagar();
    expect(jogo().digitadas).toEqual(["M", "O", "", "", ""]);
    expect(jogo().cursor).toBe(2);
  });
  it("mantém a partida do mesmo dia e troca no dia seguinte", () => {
    jogar("MONGE");
    jogo().iniciar(desafio);
    expect(jogo().partida!.jogadas).toHaveLength(1);
    jogo().iniciar({ ...desafio, data: "2026-12-28" });
    expect(jogo().partida!.jogadas).toHaveLength(0);
  });
});

describe("compartilhar", () => {
  it("não revela as palavras do caminho", () => {
    const texto = textoParaCompartilhar(desafio, [{ palavra: "MONGE" }, { palavra: "MONTE" }], "https://exemplo");
    expect(texto).toContain("LONGE → PERTO");
    expect(texto).not.toMatch(/MONGE|MONTE/);
    expect(texto).toContain("⬜⬜⬜🟩⬜");
  });
  it("junta repetições em partidas longas", () => {
    expect(evolucao(desafio, Array(20).fill({ palavra: "MONGE" }))).toHaveLength(1);
  });
});
