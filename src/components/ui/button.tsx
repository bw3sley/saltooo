"use client";
import type { LucideIcon } from "lucide-react";
import type { ComponentProps } from "react";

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
