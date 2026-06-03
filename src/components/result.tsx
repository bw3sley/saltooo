"use client";
import { Share2 } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { progressRows } from "@/utils/share";
import { timeUntilMidnight, formatClock, formatDuration } from "@/utils/date";
import { rating, type Challenge, type Move } from "@/utils/game";
import { Word } from "./board";
import { Button } from "@/components/ui/button";

type Props = { challenge: Challenge; moves: Move[]; share: () => void; onDayChange: () => void };

function useCountdown(date: string, onDayChange: () => void) {
  const [remaining, setRemaining] = useState(() => timeUntilMidnight(date, Date.now()));
  useEffect(() => {
    const id = setInterval(() => setRemaining(timeUntilMidnight(date, Date.now())), 1000);
    return () => clearInterval(id);
  }, [date]);
  const dayChanged = remaining === 0;
  useEffect(() => {
    if (dayChanged) onDayChange();
  }, [dayChanged, onDayChange]);
  return remaining;
}

const column = "m-auto flex w-full max-w-98 flex-col items-center px-4 text-center py-3 sm:px-0";
const turnSummary = (n: number) => `Você chegou em ${n.toLocaleString("pt-BR")} ${n === 1 ? "turno" : "turnos"}`;

function PerformanceSummary({ turns, minimum }: { turns: number; minimum: number }) {
  const perfect = turns <= minimum;
  return (
    <p className="flex flex-wrap justify-center gap-x-1 text-secondary">
      <span className="max-w-full">{turnSummary(turns)}{perfect ? "," : "."}</span>
      <span className="max-w-full">{perfect ? "o mínimo possível." : `O mínimo era ${minimum}.`}</span>
    </p>
  );
}

export function Victory({ challenge, moves, share, onDayChange, showStats, reduced }: Props & { reduced: boolean; showStats: () => void }) {
  const remaining = useCountdown(challenge.date, onDayChange);
  const perfect = moves.length <= challenge.minimum;
  const letters = [...challenge.target];
  const middle = (letters.length - 1) / 2;
  return (
    <section className={`${column} ${challenge.source.length === 6 ? "six-letters" : ""} gap-2`}>
      <div className="flex w-full flex-col items-center gap-6 compact:gap-4">
        <div role="img" aria-label={challenge.target} className="flex gap-[6px] compact:[--tile-size:40px]" style={{ paddingTop: perfect ? 20 : 0 }}>
          {letters.map((l, i) => (
            <motion.span
              key={i}
              className="grid size-(--tile-size) place-items-center rounded-lg bg-correct text-[calc(var(--tile-size)*0.5)] leading-none font-semibold text-on-correct"
              style={perfect ? { marginTop: -20 * (1 - (Math.abs(i - middle) / middle) ** 2), marginBottom: 20 * (1 - (Math.abs(i - middle) / middle) ** 2) } : undefined}
              initial={reduced ? false : { y: 0, opacity: 0 }}
              animate={{ y: reduced ? 0 : [0, perfect ? -28 : -14, 0], opacity: 1 }}
              transition={{ delay: reduced ? 0 : i * 0.07, duration: reduced ? 0 : 0.5, ease: "easeOut", opacity: { duration: 0.15, delay: reduced ? 0 : i * 0.07 } }}
            >
              {l}
            </motion.span>
          ))}
        </div>
        <div className="flex w-full flex-col items-center gap-1">
          <h1 className={`title text-[min(3rem,14vw)] leading-tight font-semibold ${perfect ? "text-focus" : ""}`}>{rating(moves.length, challenge.minimum)}</h1>
          <PerformanceSummary turns={moves.length} minimum={challenge.minimum} />
        </div>
        <div role="img" aria-label="Evolução das letras certas" className="flex flex-col gap-1 compact:gap-[3px]">
          {progressRows(challenge, moves).map((row, i) => (
            <motion.div key={i} className="flex gap-1 compact:gap-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.15, delay: reduced ? 0 : 0.2 + Math.min(i, 5) * 0.04 }}>
              {row.map((t, j) => <span key={j} className={`size-5 rounded compact:size-3.5 compact:rounded-[3px] ${t ? "bg-correct" : "bg-tile"}`} />)}
            </motion.div>
          ))}
        </div>
        <Button icon={Share2} className="w-full" onClick={share}>Compartilhar</Button>
      </div>
      <Button variant="plain" className="w-full" onClick={showStats}>Ver estatísticas</Button>
      <p className="text-secondary">Próximo desafio em {formatDuration(remaining)}</p>
    </section>
  );
}

export function Completed({ challenge, moves, share, onDayChange, showPath }: Props & { showPath: () => void }) {
  const remaining = useCountdown(challenge.date, onDayChange);
  return (
    <section className={`${column} ${challenge.source.length === 6 ? "six-letters" : ""} gap-4 compact:gap-2`}>
      <div className="flex flex-col items-center gap-1 pb-6 compact:gap-0 compact:pb-2">
        <p className="text-secondary">Próximo desafio em</p>
        <p role="timer" className="title text-[min(3rem,14vw)] leading-tight font-semibold tabular-nums">{formatClock(remaining)}</p>
      </div>
      <div className="flex flex-col items-center gap-1.5 compact:[--tile-size:40px]">
        <Word word={challenge.source} target={challenge.target} />
        <Word word={challenge.target} target={challenge.target} />
      </div>
      <div className="flex w-full flex-col items-center gap-1 pb-6 compact:pb-3">
        <h1 className="text-xl leading-7 font-semibold">Desafio de hoje concluído</h1>
        <PerformanceSummary turns={moves.length} minimum={challenge.minimum} />
      </div>
      <Button icon={Share2} className="w-full" onClick={share}>Compartilhar</Button>
      <Button variant="secondary" className="w-full" onClick={showPath}>Rever meu caminho</Button>
    </section>
  );
}
