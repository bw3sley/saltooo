"use client";
import type { LucideIcon } from "lucide-react";
import type { ComponentProps } from "react";

export function BotaoIcone({ icone: Icone, rotulo, ...resto }: ComponentProps<"button"> & { icone: LucideIcon; rotulo: string }) {
  return (
    <button type="button" aria-label={rotulo} title={rotulo} {...resto} className="grid size-11 place-items-center rounded-lg hover:bg-peca active:bg-linha">
      <Icone size={22} aria-hidden />
    </button>
  );
}
