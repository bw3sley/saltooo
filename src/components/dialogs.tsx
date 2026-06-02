"use client";
import { Check, Undo2 } from "lucide-react";
import type { Desafio, Jogada } from "@/utils/game";
import { useJogo, type Tema } from "@/stores/game-store";
import { Palavra } from "./board";
import { Botao } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

type Props = { aberto: boolean; aoFechar: () => void };

export function Ajuda({ aberto, aoFechar }: Props) {
  return (
    <Modal titulo="Como jogar" aberto={aberto} aoFechar={aoFechar}>
      <p>Digite uma palavra que exista, mudando só uma letra da anterior. Repita até chegar ao destino.</p>
      <div className="flex flex-col items-center gap-2 baixa:gap-1.5">
        {["PORTO", "PERTO"].map((p) => <div key={p} className="[--lado:52px] baixa:[--lado:40px]"><Palavra palavra={p} destino="PERTO" /></div>)}
      </div>
      <p>Letra certa fica verde e já vem pronta na próxima linha. Se travar, desfazer custa um turno.</p>
      <Botao className="w-full" onClick={aoFechar}>Jogar</Botao>
    </Modal>
  );
}

const faixas: [string, number, number][] = [["4–5", 0, 5], ["6–7", 6, 7], ["8–9", 8, 9], ["10–12", 10, 12], ["13+", 13, Infinity]];

export function Estatisticas({ aberto, aoFechar }: Props) {
  const { iniciadas, perfeitas, erros, turnos } = useJogo((s) => s.numeros);
  const vitorias = turnos.length;
  const media = turnos.reduce((a, b) => a + b, 0) / vitorias;
  const numeros = [
    ["Iniciadas", iniciadas],
    ["Concluídas", vitorias],
    ["Vitórias", iniciadas ? `${Math.round((vitorias / iniciadas) * 100)}%` : "–"],
    ["Média de turnos", vitorias ? media.toLocaleString("pt-BR", { maximumFractionDigits: 1 }) : "–"],
    ["Perfeitas", perfeitas],
    ["Erros", erros],
  ];
  const totais = faixas.map(([nome, de, ate]) => [nome, turnos.filter((t) => t >= de && t <= ate).length] as const);
  const maior = Math.max(...totais.map(([, n]) => n));
  return (
    <Modal titulo="Estatísticas" aberto={aberto} aoFechar={aoFechar}>
      <dl className="grid grid-cols-[39%_33%_28%] gap-y-4">
        {numeros.map(([nome, valor]) => (
          <div key={nome} className="flex flex-col-reverse">
            <dt className="text-sm text-secundario">{nome}</dt>
            <dd className="titulo text-[26px] leading-9 font-semibold">{valor}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-col gap-2">
        <h3 className="font-semibold">Turnos por vitória</h3>
        {vitorias === 0
          ? <p className="text-secundario">Conclua o desafio de hoje para ver seu primeiro resultado.</p>
          : totais.map(([nome, n]) => (
            <div key={nome} className="flex items-center gap-2 text-sm">
              <span className="w-11 shrink-0 text-secundario">{nome}</span>
              <span className="h-5 grow"><span className={`block h-full rounded ${n === maior ? "bg-certa" : "bg-peca"}`} style={{ width: `${(n / maior) * 100}%` }} /></span>
              <span className="w-6 shrink-0 text-right font-semibold">{n}</span>
            </div>
          ))}
      </div>
    </Modal>
  );
}

const temas: [Tema, string, string, string, string][] = [
  ["marfim", "Marfim", "#f8f5ec", "#e8e4d8", "#d6d2c7"],
  ["ardosia", "Ardósia", "#293548", "#404f64", "#526178"],
];

export function Configuracoes({ aberto, aoFechar }: Props) {
  const { tema, reduzir, mudarTema, mudarReduzir } = useJogo();
  return (
    <Modal titulo="Configurações" aberto={aberto} aoFechar={aoFechar}>
      <fieldset>
        <legend className="mb-3 font-semibold">Tema</legend>
        <div className="flex gap-3">
          {temas.map(([valor, nome, papel, peca, linha]) => (
            <label key={valor} className="flex grow basis-0 cursor-pointer flex-col gap-3 rounded-lg border border-linha p-3 hover:border-secundario has-checked:border-foco has-checked:ring-1 has-checked:ring-foco has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-foco">
              <input type="radio" name="tema" className="sr-only" checked={tema === valor} onChange={() => mudarTema(valor)} />
              <span aria-hidden className="flex h-16 items-center justify-center gap-[5px] rounded-md border" style={{ background: papel, borderColor: linha }}>
                {["var(--certa)", peca, peca].map((cor, i) => <span key={i} className="size-6 rounded" style={{ background: cor }} />)}
              </span>
              <span className="flex h-5.5 items-center justify-between font-medium">
                {nome}
                {tema === valor && <Check size={18} aria-hidden className="text-foco" />}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="flex min-h-12 cursor-pointer items-center justify-between gap-4">
        <span>
          <span className="block font-semibold">Reduzir animações</span>
          <span className="block text-sm text-secundario">As letras mudam de cor sem girar.</span>
        </span>
        <input type="checkbox" role="switch" className="peer sr-only" checked={reduzir} onChange={(e) => mudarReduzir(e.target.checked)} />
        <span aria-hidden className="h-8 w-13 shrink-0 rounded-full border-2 border-secundario p-1 peer-checked:border-foco peer-checked:bg-foco peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-foco peer-checked:[&>span]:translate-x-5 peer-checked:[&>span]:bg-papel">
          <span className="block size-5 rounded-full bg-secundario transition-transform" />
        </span>
      </label>
    </Modal>
  );
}

export function Caminho({ aberto, aoFechar, desafio, jogadas }: Props & { desafio: Desafio; jogadas: Jogada[] }) {
  return (
    <Modal titulo="Meu caminho" aberto={aberto} aoFechar={aoFechar}>
      <ol className="flex flex-col items-center gap-1.5">
        {[{ palavra: desafio.origem } as Jogada, ...jogadas].map((j, i) => (
          <li key={i} className="relative">
            {j.desfeita && <Undo2 size={18} aria-label="Desfeita" className="absolute top-1/2 -left-6 -translate-y-1/2 text-secundario" />}
            <Palavra palavra={j.palavra} destino={desafio.destino} lado="40px" />
          </li>
        ))}
      </ol>
    </Modal>
  );
}
