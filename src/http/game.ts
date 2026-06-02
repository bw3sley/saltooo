import type { Desafio } from "@/utils/game";

async function buscar(url: string) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return r;
}

export async function buscarPalavras(): Promise<string> {
  return (await buscar("/words.txt")).text();
}

export async function buscarDesafio(): Promise<Desafio> {
  return (await buscar("/api/challenge")).json();
}
