"use client";
import { Check, Undo2, X } from "lucide-react";
import type { Challenge, Move } from "@/utils/game";
import { useGame, type Theme } from "@/stores/game-store";
import { Word } from "./board";
import { Button } from "@/components/ui/button";
import { Dialog } from "radix-ui";
import { useRef, type ReactNode } from "react";

type Props = { open: boolean; onClose: () => void };

function GameDialog({ title, open, onClose, children }: Props & { title: string; children: ReactNode }) {
  const opener = useRef<HTMLElement | null>(null);
  return (
    <Dialog.Root open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className="dialog-overlay fixed inset-0 z-20 bg-[rgb(18_20_22/0.56)]" />
        <Dialog.Content
          aria-describedby={undefined}
          onOpenAutoFocus={() => {
            opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            if (document.activeElement === document.body) opener.current?.focus({ preventScroll: true });
          }}
          className="dialog-panel fixed inset-x-0 bottom-0 z-20 mx-auto flex max-h-[calc(100dvh-24px)] flex-col gap-5 overflow-y-auto rounded-t-2xl border border-divider bg-paper px-[16px] pt-3 pb-[max(2rem,env(safe-area-inset-bottom))] text-ink sm:top-0 sm:my-auto sm:h-fit sm:w-110 sm:max-w-full sm:rounded-2xl sm:px-6 sm:pt-5 sm:pb-6"
        >
          <div className="h-1 w-10 shrink-0 self-center rounded-full bg-divider sm:hidden" />
          <div className="flex items-center justify-between">
            <Dialog.Title className="title text-[26px] leading-9 font-semibold">{title}</Dialog.Title>
            <Dialog.Close asChild>
              <Button size="icon" icon={X} aria-label="Fechar" />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function Help({ open, onClose }: Props) {
  const firstVisit = useGame((s) => !s.seenHelp);
  return (
    <GameDialog title="Como jogar" open={open} onClose={onClose}>
      <p>Escolha uma letra com um toque ou com as setas ← →. Digite outra e pressione Enter para confirmar uma palavra que exista.</p>
      <div className="flex flex-col items-center gap-2 compact:gap-1.5">
        {["PORTO", "PERTO"].map((p) => <div key={p} className="[--tile-size:52px] compact:[--tile-size:40px]"><Word word={p} target="PERTO" demonstrate={firstVisit && p === "PERTO"} /></div>)}
      </div>
      <p>As letras verdes ficam travadas. Use a seta ao lado de uma palavra para voltar. Cada passo de volta custa um turno.</p>
      <p className="text-sm text-secondary">Inspirado em <a className="underline" href="https://www.quickbreak.io/pt/from-to" target="_blank" rel="noreferrer">From To, do Quick Break</a>.</p>
      <Button asChild className="w-full"><Dialog.Close>Jogar</Dialog.Close></Button>
    </GameDialog>
  );
}

const ranges: [string, number, number][] = [["4–5", 0, 5], ["6–7", 6, 7], ["8–9", 8, 9], ["10–12", 10, 12], ["13+", 13, Infinity]];

export function Statistics({ open, onClose }: Props) {
  const { started, perfectWins, errors, turns } = useGame((s) => s.stats);
  const wins = turns.length;
  const average = turns.reduce((a, b) => a + b, 0) / wins;
  const stats = [
    ["Iniciadas", started],
    ["Concluídas", wins],
    ["Vitórias", started ? (wins / started).toLocaleString("pt-BR", { style: "percent", maximumFractionDigits: 1 }) : "–"],
    ["Média de turnos", wins ? average.toLocaleString("pt-BR", { maximumFractionDigits: 1 }) : "–"],
    ["Perfeitas", perfectWins],
    ["Erros", errors],
  ];
  const totals = ranges.map(([name, from, to]) => [name, turns.filter((t) => t >= from && t <= to).length] as const);
  const largest = Math.max(...totals.map(([, n]) => n));
  return (
    <GameDialog title="Estatísticas" open={open} onClose={onClose}>
      <dl className="grid grid-cols-[repeat(auto-fit,minmax(clamp(33%,5.9rem,100%),1fr))] gap-y-4">
        {stats.map(([name, value]) => (
          <div key={name} className="flex flex-col-reverse">
            <dt className="text-sm text-secondary">{name}</dt>
            <dd className="title text-[26px] leading-9 font-semibold">{value.toLocaleString("pt-BR")}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-col gap-2">
        <h3 className="font-semibold">Turnos por vitória</h3>
        {wins === 0
          ? <p className="text-secondary">Conclua o desafio de hoje para ver seu primeiro resultado.</p>
          : totals.map(([name, n]) => (
            <div key={name} className="flex items-center gap-2 text-sm">
              <span className="w-11 shrink-0 text-secondary">{name}</span>
              <span className="h-5 grow"><span className={`block h-full rounded ${n === largest ? "bg-correct" : "bg-tile"}`} style={{ width: `${(n / largest) * 100}%` }} /></span>
              <span className="shrink-0 text-right font-semibold tabular-nums" style={{ minWidth: `${largest.toLocaleString("pt-BR").length}ch` }}>{n.toLocaleString("pt-BR")}</span>
            </div>
          ))}
      </div>
    </GameDialog>
  );
}

const themes: [Theme, string, string, string, string][] = [
  ["ivory", "Marfim", "#f8f5ec", "#e8e4d8", "#d6d2c7"],
  ["slate", "Ardósia", "#293548", "#404f64", "#526178"],
];

export function SettingsDialog({ open, onClose }: Props) {
  const { theme, reduceMotion, setTheme, setReduceMotion } = useGame();
  return (
    <GameDialog title="Configurações" open={open} onClose={onClose}>
      <fieldset className="min-w-0">
        <legend className="mb-3 font-semibold">Tema</legend>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8rem),1fr))] gap-3">
          {themes.map(([value, name, paper, tile, row]) => (
            <label key={value} className="flex grow basis-0 cursor-pointer flex-col gap-3 rounded-lg border border-divider p-3 hover:border-secondary has-checked:border-focus has-checked:ring-1 has-checked:ring-focus has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus">
              <input type="radio" name="theme" className="sr-only" checked={theme === value} onChange={() => setTheme(value)} />
              <span aria-hidden className="flex h-16 items-center justify-center gap-[5px] rounded-md border" style={{ background: paper, borderColor: row }}>
                {["var(--correct)", tile, tile].map((color, i) => <span key={i} className="size-6 rounded" style={{ background: color }} />)}
              </span>
              <span className="flex h-5.5 items-center justify-between font-medium">
                {name}
                {theme === value && <Check size={18} aria-hidden className="text-focus" />}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="flex min-h-12 shrink-0 cursor-pointer items-center justify-between gap-4">
        <span className="min-w-0 [overflow-wrap:anywhere]">
          <span className="block font-semibold">Reduzir animações</span>
          <span className="block text-sm text-secondary">As letras mudam de cor sem girar.</span>
        </span>
        <input type="checkbox" role="switch" className="peer sr-only" checked={reduceMotion} onChange={(e) => setReduceMotion(e.target.checked)} />
        <span aria-hidden className="h-8 w-13 shrink-0 rounded-full border-2 border-secondary p-1 peer-checked:border-focus peer-checked:bg-focus peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus peer-checked:[&>span]:translate-x-5 peer-checked:[&>span]:bg-paper">
          <span className="motion-switch block size-5 rounded-full bg-secondary transition-transform" />
        </span>
      </label>
    </GameDialog>
  );
}

export function PathDialog({ open, onClose, challenge, moves }: Props & { challenge: Challenge; moves: Move[] }) {
  return (
    <GameDialog title="Meu caminho" open={open} onClose={onClose}>
      <ol className="flex flex-col items-center gap-1.5">
        {[{ word: challenge.source } as Move, ...moves].map((j, i) => (
          <li key={i} className="relative">
            {j.undo && <Undo2 size={18} aria-label="Desfeita" className="absolute top-1/2 -left-[22px] -translate-y-1/2 text-secondary" />}
            <Word word={j.word} target={challenge.target} tileSize="40px" />
          </li>
        ))}
      </ol>
    </GameDialog>
  );
}
