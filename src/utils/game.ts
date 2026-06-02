export type Dicionario = ReadonlyMap<string, string>;
export type Desafio = { numero: number; data: string; origem: string; destino: string; minimo: number };
export type Jogada = { palavra: string; desfeita?: boolean };

export const normalizar = (texto: string) =>
  texto.normalize("NFD").replace(/\p{M}/gu, "").toUpperCase();

/** Chave sem acento, valor com a grafia correta, tudo em maiúsculas. */
export const criarDicionario = (texto: string): Dicionario =>
  new Map(
    texto.split(/\r?\n/).filter(Boolean).map((p) => [normalizar(p), p.toUpperCase()]),
  );

/** Posições já certas. Elas não mudam mais. */
export const travas = (palavra: string, destino: string) =>
  [...normalizar(palavra)].map((letra, i) => letra === normalizar(destino)[i]);

/** Junta as letras digitadas com as travadas. Posições ainda vazias viram "". */
export const montarLinha = (anterior: string, destino: string, digitadas: readonly string[]) => {
  let proxima = 0;
  const base = normalizar(anterior);
  return travas(anterior, destino).map((travada, i) =>
    travada ? base[i] : (digitadas[proxima++] ?? ""),
  );
};

export const letrasLivres = (anterior: string, destino: string) =>
  travas(anterior, destino).filter((t) => !t).length;

export type Resultado =
  | { ok: true; palavra: string }
  | { ok: false; motivo: "incompleta" | "igual" | "muitas" | "inexistente" };

export const validar = (anterior: string, destino: string, digitadas: readonly string[], dicionario: Dicionario): Resultado => {
  const linha = montarLinha(anterior, destino, digitadas);
  if (linha.some((l) => !l)) return { ok: false, motivo: "incompleta" };
  const base = normalizar(anterior);
  const trocas = linha.filter((l, i) => l !== base[i]).length;
  if (trocas === 0) return { ok: false, motivo: "igual" };
  if (trocas > 1) return { ok: false, motivo: "muitas" };
  const palavra = dicionario.get(linha.join(""));
  return palavra ? { ok: true, palavra } : { ok: false, motivo: "inexistente" };
};

/** Índices, entre as letras digitadas, das que mudaram em relação à palavra anterior. */
export const letrasTrocadas = (anterior: string, destino: string, digitadas: readonly string[]) => {
  const livres = [...normalizar(anterior)].filter((_, i) => !travas(anterior, destino)[i]);
  return digitadas.flatMap((l, i) => (l && l !== livres[i] ? [i] : []));
};

/**
 * Pilha do caminho atual, sem as jogadas que o Desfazer cancelou.
 * O histórico guarda tudo, e a volta entra como uma jogada desfeita.
 */
export const caminhoAtual = (origem: string, jogadas: readonly Jogada[]) => {
  const caminho = [origem];
  for (const j of jogadas) {
    if (j.desfeita) caminho.pop();
    else caminho.push(j.palavra);
  }
  return caminho;
};

/** Menor caminho por busca em largura, sem mexer em letra já certa. */
export const menorCaminho = (origem: string, destino: string, palavras: { has(p: string): boolean }): string[] | null => {
  const inicio = normalizar(origem);
  const fim = normalizar(destino);
  const veioDe = new Map<string, string | null>([[inicio, null]]);
  const fila = [inicio];
  for (const atual of fila) {
    if (atual === fim) {
      const caminho: string[] = [];
      for (let p: string | null = fim; p; p = veioDe.get(p) ?? null) caminho.unshift(p);
      return caminho;
    }
    for (let i = 0; i < atual.length; i++) {
      if (atual[i] === fim[i]) continue;
      for (let c = 65; c <= 90; c++) {
        const p = atual.slice(0, i) + String.fromCharCode(c) + atual.slice(i + 1);
        if (!veioDe.has(p) && palavras.has(p)) {
          veioDe.set(p, atual);
          fila.push(p);
        }
      }
    }
  }
  return null;
};

export const avaliacao = (turnos: number, minimo: number) => {
  const extra = turnos - minimo;
  if (extra <= 0) return "Perfeito!";
  if (extra <= 2) return "Excelente!";
  if (extra <= 5) return "Muito bem!";
  if (extra <= 10) return "Boa!";
  return "Conseguiu!";
};
