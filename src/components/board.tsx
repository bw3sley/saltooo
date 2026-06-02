"use client";
import { Undo2 } from "lucide-react";
import { motion } from "motion/react";
import { useLayoutEffect, useRef } from "react";
import { montarLinha, normalizar, travas, type Desafio, type Jogada } from "@/utils/game";
import { palavraAtual, useJogo, type Motivo } from "@/stores/game-store";

const PASSO = 0.1;
const GIRO = 0.36;
/** Segundos até a última peça de uma palavra terminar de girar. */
export const tempoDeRevelar = (letras: number) => (letras - 1) * PASSO + GIRO;

const mensagens: Record<Motivo, string> = {
  incompleta: "Complete a palavra.",
  igual: "Troque uma letra para seguir.",
  muitas: "Troque só uma letra por vez.",
  inexistente: "Essa palavra não vale. Tente outra.",
};

const caixa = "relative grid size-(--lado) shrink-0 place-items-center rounded-lg text-[calc(var(--lado)*0.5)] leading-none select-none";
const certa = "bg-certa text-sobre-certa font-semibold";

/** Palavra parada, usada também na ajuda, no caminho e no resultado. */
export function Palavra({ palavra, destino, lado }: { palavra: string; destino: string; lado?: string }) {
  const verdes = travas(palavra, destino);
  return (
    <div role="img" aria-label={palavra} className="flex gap-1.5" style={lado ? { ["--lado" as string]: lado } : undefined}>
      {[...palavra].map((l, i) => (
        <span key={i} className={`${caixa} ${verdes[i] ? certa : "bg-peca font-semibold"}`}>{l}</span>
      ))}
    </div>
  );
}

function PalavraJogada({ jogada, anterior, destino, animar, vitoria }: {
  jogada: Jogada; anterior: string; destino: string; animar: boolean; vitoria: boolean;
}) {
  const verdes = travas(jogada.palavra, destino);
  const antes = travas(anterior, destino);
  const fim = tempoDeRevelar(verdes.length);
  return (
    <motion.div
      role="img"
      aria-label={jogada.desfeita ? `Voltou para ${jogada.palavra}` : jogada.palavra}
      className="relative flex shrink-0 gap-1.5"
      initial={animar && jogada.desfeita ? { opacity: 0, y: -12 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      {jogada.desfeita && <Undo2 size={18} aria-hidden className="absolute top-1/2 -left-5.5 -translate-y-1/2 text-secundario" />}
      {[...jogada.palavra].map((l, i) => {
        const gira = animar && !jogada.desfeita && !antes[i];
        return (
          <motion.span
            key={i}
            className="shrink-0"
            initial={false}
            animate={vitoria && animar ? { y: [0, -14, 0] } : undefined}
            transition={{ delay: fim + i * 0.07, duration: 0.34, ease: "easeOut" }}
          >
            <motion.span
              className={`${caixa} ${verdes[i] && !gira ? certa : "bg-peca font-semibold"}`}
              initial={gira ? { scaleY: 1 } : false}
              animate={gira ? { scaleY: [1, 0, 1] } : undefined}
              transition={{ delay: i * PASSO, duration: GIRO, ease: "easeInOut" }}
            >
              {l}
              {gira && verdes[i] && (
                <motion.span
                  aria-hidden
                  className={`absolute inset-0 grid place-items-center rounded-lg ${certa}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * PASSO + GIRO / 2, duration: 0.01 }}
                >
                  {l}
                </motion.span>
              )}
            </motion.span>
          </motion.span>
        );
      })}
    </motion.div>
  );
}

function LinhaAtiva({ anterior, desafio, atraso }: { anterior: string; desafio: Desafio; atraso: number }) {
  const { digitadas, cursor, atual, erro } = useJogo();
  const verdes = travas(anterior, desafio.destino);
  const linha = montarLinha(anterior, desafio.destino, digitadas);
  const base = normalizar(anterior);
  const errou = erro && erro.motivo !== "incompleta";
  let livre = -1;
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: atraso, duration: 0.15 }} className="shrink-0">
      <motion.div
        role="img"
        aria-label={`Sua palavra: ${linha.map((l) => l || "vazio").join(" ")}`}
        className="flex gap-1.5"
        // O nome da variante muda a cada erro, senão o tremor não repete.
        variants={{ parada: { x: 0 }, erro0: { x: [0, -7, 6, -4, 3, 0] }, erro1: { x: [0, -7, 6, -4, 3, 0] } }}
        initial={false}
        animate={erro ? `erro${erro.vez % 2}` : "parada"}
        transition={{ duration: 0.32 }}
      >
        {linha.map((l, i) => {
          if (verdes[i]) return <span key={i} className={`${caixa} ${certa}`}>{l}</span>;
          livre++;
          const aqui = livre === cursor;
          const trocada = errou && l !== base[i];
          const estilo = trocada ? "border-erro"
            : aqui && !l ? "border-foco bg-foco/10"
            : !l ? "border-linha"
            : livre === atual ? "border-tinta" : "border-secundario";
          return (
            <span key={i} className={`${caixa} border-2 ${estilo}`}>
              {l && (
                <motion.span
                  key={l}
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.12 }}
                  className={livre === atual || (errou && aqui) ? "font-extrabold" : "font-semibold"}
                >
                  {l}
                </motion.span>
              )}
              {aqui && !l && <span className="piscar h-3/5 w-[3px] rounded-full bg-foco" />}
              {aqui && l && errou && <span className="piscar absolute bottom-1 h-[3px] w-5 rounded-full bg-erro" />}
            </span>
          );
        })}
      </motion.div>
    </motion.div>
  );
}

export function Tabuleiro() {
  const partida = useJogo((s) => s.partida)!;
  const erro = useJogo((s) => s.erro);
  const aoVivo = useJogo((s) => s.aoVivo);
  const { desafio, jogadas, concluida } = partida;
  const historico: Jogada[] = [{ palavra: desafio.origem }, ...jogadas];
  const atual = palavraAtual(partida);
  const verdes = travas(atual, desafio.destino);
  const ultima = historico.length - 1;
  const revelando = aoVivo && !historico[ultima].desfeita;
  const atraso = revelando ? tempoDeRevelar(desafio.origem.length) : 0;

  const rolagem = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const lista = rolagem.current!;
    const descer = () => { lista.scrollTop = lista.scrollHeight; };
    descer();
    // Girar o celular ou abrir a barra do navegador muda a altura e esconderia a última palavra.
    const observador = new ResizeObserver(descer);
    observador.observe(lista);
    return () => observador.disconnect();
  }, [ultima]);

  return (
    <div className={`flex min-h-0 flex-1 flex-col items-center justify-center gap-3 baixa:gap-2 ${desafio.origem.length === 6 ? "seis-letras" : ""}`}>
      <h1 className="shrink-0 text-xl leading-7 font-semibold max-sm:baixa:text-lg max-sm:baixa:leading-6">
        Transforme {desafio.origem} em {desafio.destino}
      </h1>
      <div className="flex min-h-0 flex-col items-center gap-1.5">
        <div
          ref={rolagem}
          tabIndex={0}
          role="group"
          aria-label="Palavras do caminho"
          className="flex flex-col gap-1.5 overflow-y-auto px-6 [scrollbar-width:none]"
          style={{ minHeight: ultima ? "calc(var(--lado) * 2 + 6px)" : "var(--lado)" }}
        >
          {historico.map((j, i) => (
            <PalavraJogada
              key={i}
              jogada={j}
              anterior={historico[Math.max(0, i - 1)].palavra}
              destino={desafio.destino}
              animar={aoVivo && i === ultima && i > 0}
              vitoria={concluida && i === ultima}
            />
          ))}
        </div>
        {!concluida && <LinhaAtiva key={ultima} anterior={atual} desafio={desafio} atraso={atraso} />}
        <div className="relative shrink-0 pt-5.5">
          <p role="alert" className="absolute inset-x-[-40px] -top-0.5 text-center text-sm font-semibold whitespace-nowrap text-erro">
            {erro && mensagens[erro.motivo]}
          </p>
          <div role="img" aria-label={`Destino: ${desafio.destino}`} className="flex gap-1.5">
            {[...desafio.destino].map((l, i) => (
              <span
                key={i}
                className={`${caixa} border font-semibold transition-colors duration-200 ${verdes[i] ? "border-certa bg-certa text-sobre-certa" : "border-linha"}`}
                style={{ transitionDelay: `${atraso}s` }}
              >
                {l}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
