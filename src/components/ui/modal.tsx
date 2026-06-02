"use client";
import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { BotaoIcone } from "./icon-button";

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
