"use client";
import { X, type LucideIcon } from "lucide-react";
import { useEffect, useRef, type ComponentProps, type ReactNode } from "react";

const tipos = {
  primario: "border-foco bg-foco text-sobre-foco hover:opacity-90 active:opacity-75",
  secundario: "border-linha hover:border-secundario active:bg-linha",
  textual: "border-transparent hover:bg-peca active:bg-linha",
};

export function Botao({ tipo = "primario", icone: Icone, className = "", children, ...resto }:
  ComponentProps<"button"> & { tipo?: keyof typeof tipos; icone?: LucideIcon }) {
  return (
    <button type="button" {...resto} className={`flex h-12 shrink-0 items-center justify-center gap-2 rounded-lg border px-5 font-semibold whitespace-nowrap disabled:pointer-events-none disabled:opacity-40 ${tipos[tipo]} ${className}`}>
      {Icone && <Icone size={18} aria-hidden />}
      {children}
    </button>
  );
}

export function BotaoIcone({ icone: Icone, rotulo, ...resto }: ComponentProps<"button"> & { icone: LucideIcon; rotulo: string }) {
  return (
    <button type="button" aria-label={rotulo} title={rotulo} {...resto} className="grid size-11 place-items-center rounded-lg hover:bg-peca active:bg-linha">
      <Icone size={22} aria-hidden />
    </button>
  );
}

export function Modal({ titulo, aberto, aoFechar, children }: { titulo: string; aberto: boolean; aoFechar: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    if (aberto && !d.open) d.showModal();
    if (!aberto && d.open) d.close();
  }, [aberto]);
  return (
    <dialog
      ref={ref}
      aria-label={titulo}
      onClose={aoFechar}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      className="mx-auto mt-auto mb-0 max-h-[calc(100dvh-24px)] w-full max-w-none overflow-y-auto rounded-t-2xl border border-linha bg-papel text-tinta sm:mb-auto sm:w-110 sm:rounded-2xl"
    >
      <div className="flex flex-col gap-5 px-4 pt-3 pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-6 sm:pt-5 sm:pb-6">
        <div className="h-1 w-10 shrink-0 self-center rounded-full bg-linha sm:hidden" />
        <div className="flex items-center justify-between">
          <h2 className="titulo text-[26px] leading-9 font-semibold">{titulo}</h2>
          <BotaoIcone icone={X} rotulo="Fechar" onClick={() => ref.current!.close()} />
        </div>
        {children}
      </div>
    </dialog>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <svg width="28" height="28" viewBox="0 0 64 64" fill="none" aria-hidden>
        <path d="M8 34H22A5 5 0 0 1 27 39V53A5 5 0 0 1 22 58H8A5 5 0 0 1 3 53V39A5 5 0 0 1 8 34Z" fill="var(--tinta)" />
        <path d="M42 34H56A5 5 0 0 1 61 39V53A5 5 0 0 1 56 58H42A5 5 0 0 1 37 53V39A5 5 0 0 1 42 34Z" fill="var(--certa)" />
        <path d="M15 24C20 5 44 5 49 24" stroke="var(--tinta)" strokeWidth="7" strokeLinecap="round" />
      </svg>
      <span className="titulo text-[26px] leading-tight font-bold">SALTO</span>
    </span>
  );
}
