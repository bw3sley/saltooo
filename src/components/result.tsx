"use client";
import { Share2 } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { evolucao } from "@/utils/share";
import { faltaParaVirar, relogio, tempoCurto } from "@/utils/date";
import { avaliacao, type Desafio, type Jogada } from "@/utils/game";
import { Palavra } from "./board";
import { Botao } from "@/components/ui/button";

type Props = { desafio: Desafio; jogadas: Jogada[]; compartilhar: () => void; aoVirar: () => void };

function useFalta(data: string, aoVirar: () => void) {
  const [falta, setFalta] = useState(() => faltaParaVirar(data, Date.now()));
  useEffect(() => {
    const id = setInterval(() => setFalta(faltaParaVirar(data, Date.now())), 1000);
    return () => clearInterval(id);
  }, [data]);
  const virou = falta === 0;
  useEffect(() => {
    if (virou) aoVirar();
  }, [virou, aoVirar]);
  return falta;
}

const coluna = "m-auto flex w-full max-w-98 flex-col items-center px-4 py-3 sm:px-0";
const turnosTexto = (n: number) => `Você chegou em ${n} ${n === 1 ? "turno" : "turnos"}`;

function Desempenho({ turnos, minimo }: { turnos: number; minimo: number }) {
  const perfeito = turnos <= minimo;
  return (
    <p className="flex flex-wrap justify-center gap-x-1 text-secundario">
      <span className="whitespace-nowrap">{turnosTexto(turnos)}{perfeito ? "," : "."}</span>
      <span className="whitespace-nowrap">{perfeito ? "o mínimo possível." : `O mínimo era ${minimo}.`}</span>
    </p>
  );
}

export function Vitoria({ desafio, jogadas, compartilhar, aoVirar, verEstatisticas }: Props & { verEstatisticas: () => void }) {
  const falta = useFalta(desafio.data, aoVirar);
  const perfeita = jogadas.length <= desafio.minimo;
  const letras = [...desafio.destino];
  const meio = (letras.length - 1) / 2;
  return (
    <section className={`${coluna} gap-2`}>
      <div className="flex w-full flex-col items-center gap-6 baixa:gap-4">
        <div role="img" aria-label={desafio.destino} className="flex gap-1.5 baixa:[--lado:40px]" style={{ paddingTop: perfeita ? 20 : 0 }}>
          {letras.map((l, i) => (
            <motion.span
              key={i}
              className="grid size-(--lado) place-items-center rounded-lg bg-certa text-[calc(var(--lado)*0.5)] leading-none font-semibold text-sobre-certa"
              style={perfeita ? { marginTop: -20 * (1 - (Math.abs(i - meio) / meio) ** 2), marginBottom: 20 * (1 - (Math.abs(i - meio) / meio) ** 2) } : undefined}
              initial={{ y: 0, opacity: 0 }}
              animate={{ y: [0, perfeita ? -28 : -14, 0], opacity: 1 }}
              transition={{ delay: i * 0.07, duration: 0.5, ease: "easeOut", opacity: { duration: 0.15, delay: i * 0.07 } }}
            >
              {l}
            </motion.span>
          ))}
        </div>
        <div className="flex w-full flex-col items-center gap-1">
          <h1 className={`titulo text-5xl leading-[58px] font-semibold ${perfeita ? "text-foco" : ""}`}>{avaliacao(jogadas.length, desafio.minimo)}</h1>
          <Desempenho turnos={jogadas.length} minimo={desafio.minimo} />
        </div>
        <div role="img" aria-label="Evolução das letras certas" className="flex flex-col gap-1 baixa:gap-[3px]">
          {evolucao(desafio, jogadas).map((linha, i) => (
            <motion.div key={i} className="flex gap-1 baixa:gap-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 + i * 0.04 }}>
              {linha.map((t, j) => <span key={j} className={`size-5 rounded baixa:size-3.5 baixa:rounded-[3px] ${t ? "bg-certa" : "bg-peca"}`} />)}
            </motion.div>
          ))}
        </div>
        <Botao icone={Share2} className="w-full" onClick={compartilhar}>Compartilhar</Botao>
      </div>
      <Botao tipo="textual" className="w-full" onClick={verEstatisticas}>Ver estatísticas</Botao>
      <p className="text-secundario">Próximo desafio em {tempoCurto(falta)}</p>
    </section>
  );
}

export function Concluido({ desafio, jogadas, compartilhar, aoVirar, verCaminho }: Props & { verCaminho: () => void }) {
  const falta = useFalta(desafio.data, aoVirar);
  return (
    <section className={`${coluna} gap-4 baixa:gap-2`}>
      <div className="flex flex-col items-center gap-1 pb-6 baixa:gap-0 baixa:pb-2">
        <p className="text-secundario">Próximo desafio em</p>
        <p role="timer" className="titulo text-5xl leading-[58px] font-semibold tabular-nums">{relogio(falta)}</p>
      </div>
      <div className="flex flex-col items-center gap-1.5 baixa:[--lado:40px]">
        <Palavra palavra={desafio.origem} destino={desafio.destino} />
        <Palavra palavra={desafio.destino} destino={desafio.destino} />
      </div>
      <div className="flex w-full flex-col items-center gap-1 pb-6 baixa:pb-3">
        <h1 className="text-xl leading-7 font-semibold">Desafio de hoje concluído</h1>
        <Desempenho turnos={jogadas.length} minimo={desafio.minimo} />
      </div>
      <Botao icone={Share2} className="w-full" onClick={compartilhar}>Compartilhar</Botao>
      <Botao tipo="secundario" className="w-full" onClick={verCaminho}>Rever meu caminho</Botao>
    </section>
  );
}
