"use client";
import { Undo2 } from "lucide-react";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import { useLayoutEffect, useRef } from "react";
import { buildRow, currentPath, normalizeWord, lockedLetters, type Challenge } from "@/utils/game";
import { currentWord, useGame, type Reason } from "@/stores/game-store";
import { flipDuration, lockDuration, revealTiming } from "./reveal";

const messages: Record<Reason, string> = {
  incomplete: "Complete a palavra.",
  unchanged: "Troque uma letra para seguir.",
  tooManyChanges: "Troque só uma letra por vez.",
  unknownWord: "Essa palavra não vale. Tente outra.",
};

const tileClass = "relative grid size-(--tile-size) shrink-0 place-items-center rounded-lg text-[calc(var(--tile-size)*0.5)] leading-none select-none";
const correct = "bg-correct text-on-correct font-semibold";

export function LoadingWord() {
  return (
    <div role="status" aria-label="Carregando" className="loading-word m-auto flex gap-1.5">
      {[..."SALTO"].map((letter, i) => (
        <span key={letter} aria-hidden="true" className={`${tileClass} loading-tile bg-tile font-semibold`}
          style={{ animationDelay: `${150 + i * 70}ms` }}>
          {letter}
          <span className={`absolute inset-0 grid place-items-center rounded-lg ${correct}`}>{letter}</span>
        </span>
      ))}
    </div>
  );
}

// Only the first help example demonstrates the change from PORTO to PERTO.
export function Word({ word, target, tileSize, demonstrate }: { word: string; target: string; tileSize?: string; demonstrate?: boolean }) {
  const locked = lockedLetters(word, target);
  return (
    <div role="img" aria-label={word} className="flex gap-[6px]" style={tileSize ? { ["--tile-size" as string]: tileSize } : undefined}>
      {[...word].map((l, i) => (
        <span key={i} className={`${tileClass} ${locked[i] ? correct : "bg-tile font-semibold"} ${demonstrate && i === 1 ? "help-flip" : ""}`}>
          {l}
        </span>
      ))}
    </div>
  );
}

function PlayedWord({ word, target, delays }: {
  word: string; target: string; delays?: (number | null)[];
}) {
  const locked = lockedLetters(word, target);
  return (
    <div role="img" aria-label={word} className="relative flex shrink-0 gap-[6px]">
      {[...word].map((l, i) => {
        const delay = delays?.[i];
        return (
          <span
            key={i}
            className={`${tileClass} ${locked[i] && delay == null ? correct : "bg-tile font-semibold"}`}
            style={delay == null ? undefined : { animation: `tile-flip ${flipDuration}s ease-in-out ${delay}s` }}
          >
            {l}
            {delay != null && locked[i] && (
              <span
                aria-hidden
                className={`absolute inset-0 grid place-items-center rounded-lg ${correct}`}
                style={{ animation: `tile-reveal 1ms steps(1) ${delay + flipDuration / 2}s backwards` }}
              >
                {l}
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}

function HistoryRow({ reduced, children }: { reduced: boolean; children: React.ReactNode }) {
  const present = useIsPresent();
  return (
    <motion.div
      inert={!present}
      className="shrink-0 overflow-clip px-(--undo-width) [&:not(:first-child)>div]:pt-[6px]"
      initial={false}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: reduced ? 0 : 0.2, ease: [0.4, 0, 0.2, 1] }}
    >
      {/* Include the gap in the collapsing height so removal leaves no final jump. */}
      <div><div className="relative">{children}</div></div>
    </motion.div>
  );
}

function ActiveRow({ previous, challenge, reduced }: { previous: string; challenge: Challenge; reduced: boolean }) {
  const { typed, cursor, current, error, select } = useGame();
  const locked = lockedLetters(previous, challenge.target);
  const row = buildRow(previous, challenge.target, typed);
  const base = normalizeWord(previous);
  const invalid = error && error.reason !== "incomplete";
  let editableIndex = -1;
  return (
    <motion.div
      role="group"
      aria-label={`Sua palavra: ${row.map((l) => l || "vazio").join(" ")}`}
      className="flex gap-[6px]"
      // Alternate variants to replay the shake on consecutive errors.
      variants={{ idle: { x: 0 }, error0: { x: [0, -7, 6, -4, 3, 0] }, error1: { x: [0, -7, 6, -4, 3, 0] } }}
      initial={false}
      animate={!reduced && error ? `error${error.attempt % 2}` : "idle"}
      transition={{ duration: reduced ? 0 : 0.24 }}
    >
      {row.map((l, i) => {
        if (locked[i]) return <span key={i} className={`${tileClass} ${correct}`}>{l}</span>;
        editableIndex++;
        const index = editableIndex;
        const atCursor = index === cursor;
        const changed = invalid && l !== base[i];
        const style = changed ? "border-error" : atCursor ? "border-focus bg-focus/10"
          : index === current ? "border-ink" : "border-divider";
        return (
          <button key={i} type="button" data-letter={index} tabIndex={atCursor ? 0 : -1}
            aria-label={`Letra ${i + 1} de ${row.length}: ${l}`}
            aria-pressed={atCursor}
            onClick={() => select(index)}
            className={`${tileClass} border-2 ${style}`}>
            {l && (
              <motion.span
                key={l}
                initial={!reduced && index === current ? { scale: 0.9 } : false}
                animate={{ scale: 1 }}
                transition={{ duration: 0.12 }}
                className={editableIndex === current || (invalid && atCursor) ? "font-extrabold" : "font-semibold"}
              >
                {l}
              </motion.span>
            )}
            {atCursor && <span className={`absolute bottom-[4px] h-[3px] w-[20px] rounded-full ${changed ? "bg-error" : "bg-focus"}`} />}
          </button>
        );
      })}
    </motion.div>
  );
}

export function Board({ reduced }: { reduced: boolean }) {
  const game = useGame((s) => s.game)!;
  const error = useGame((s) => s.error);
  const live = useGame((s) => s.live);
  const { challenge, moves, completed } = game;
  const history = currentPath(challenge.source, moves);
  const undo = useGame((s) => s.undo);
  const current = currentWord(game);
  const locked = lockedLetters(current, challenge.target);
  const last = history.length - 1;
  const revealing = live && !moves.at(-1)?.undo;
  const { delays } = revealTiming(history[Math.max(0, last - 1)], challenge.target, reduced || !revealing);

  const scrollRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const list = scrollRef.current!;
    const scrollToBottom = () => { list.scrollTop = list.scrollHeight; };
    scrollToBottom();
    // Keep the last word visible after rotation or browser toolbar changes.
    const observer = new ResizeObserver(scrollToBottom);
    observer.observe(list);
    return () => observer.disconnect();
  }, [last, moves]);

  return (
    <div className={`flex min-h-0 flex-1 flex-col items-center justify-center gap-[12px] compact:gap-[8px] ${challenge.source.length === 6 ? "six-letters" : ""}`}>
      <h1 aria-live="polite" className="flex shrink-0 items-center gap-[12px] text-center text-[min(1.25rem,7vw)] font-bold compact:text-[min(1.125rem,7vw)]">
        <span><span className="block text-[min(0.875rem,6vw)] font-medium text-secondary">Agora</span>{current}</span>
        <span aria-hidden className="text-secondary">→</span>
        <span className="text-focus"><span className="block text-[min(0.875rem,6vw)] font-medium">Destino</span>{challenge.target}</span>
      </h1>
      <div className="flex min-h-0 flex-col items-center gap-[6px]">
        <div
          ref={scrollRef}
          tabIndex={-1}
          role="group"
          aria-label="Palavras do caminho"
          className="flex flex-col overflow-y-auto [scrollbar-width:none]"
          style={{
            minHeight: "var(--tile-size)",
            ["--undo-width" as string]: `min(44px, (100vw - var(--tile-size) * ${current.length} - ${(current.length - 1) * 6}px) / 2)`,
          }}
        >
          <AnimatePresence initial={false} onExitComplete={() => {
            const list = scrollRef.current;
            if (list) list.scrollTop = list.scrollHeight;
          }}>
            {history.map((word, i) => (
              <HistoryRow key={`${i}-${word}`} reduced={reduced}>
                {!completed && i < last && (
                  <button type="button" aria-label={`Voltar para ${word}, ${last - i} ${last - i === 1 ? "turno" : "turnos"}`}
                    onClick={() => undo(i)}
                    className="absolute top-1/2 right-full grid h-full w-(--undo-width) -translate-y-1/2 place-items-center rounded-lg text-secondary hover:text-focus focus-visible:-outline-offset-2">
                    <Undo2 size={19} aria-hidden />
                  </button>
                )}
                <PlayedWord
                  word={word}
                  target={challenge.target}
                  delays={i === last && i > 0 ? delays : undefined}
                />
              </HistoryRow>
            ))}
          </AnimatePresence>
        </div>
        {!completed && <ActiveRow key={moves.length} previous={current} challenge={challenge} reduced={reduced} />}
        <div className="relative shrink-0 pt-[22px]">
          <p role="alert" className="absolute bottom-(--tile-size) left-1/2 w-screen -translate-x-1/2 text-center text-[min(0.875rem,4.8vw)] leading-[22px] font-semibold text-error">
            {error && messages[error.reason]}
          </p>
          <div role="img" aria-label={`Destino: ${challenge.target}`} className="flex gap-[6px]">
            {[...challenge.target].map((l, i) => {
              const delay = delays[i];
              const lockAt = locked[i] && delay != null ? delay + flipDuration / 2 : null;
              return (
                <span
                  key={i}
                  className={`${tileClass} border font-semibold transition-colors duration-120 ${locked[i] ? "border-correct bg-correct text-on-correct" : "border-divider"}`}
                  style={lockAt == null ? undefined : {
                    transitionDelay: `${lockAt}s`,
                    animation: `tile-lock ${lockDuration}s cubic-bezier(0.23, 1, 0.32, 1) ${lockAt}s`,
                  }}
                >
                  {l}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
