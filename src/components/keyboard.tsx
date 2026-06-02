"use client";
import { CornerDownLeft, Delete } from "lucide-react";
import type { ComponentProps } from "react";

function Tecla({ className = "", pronta, ...resto }: ComponentProps<"button"> & { pronta?: boolean }) {
  return (
    <button
      type="button"
      // Sem isto, o foco iria para a tecla e o Enter físico repetiria a letra.
      onMouseDown={(e) => e.preventDefault()}
      {...resto}
      className={`grid h-14.5 place-items-center rounded-lg border text-xl font-semibold transition-transform duration-75 select-none active:scale-95 disabled:opacity-40 baixa:h-12 ${pronta ? "border-foco bg-foco text-sobre-foco" : "border-peca bg-peca hover:border-secundario active:bg-linha"} ${className}`}
    />
  );
}

export function Teclado({ vazia, pronta, digitar, apagar, confirmar }: {
  vazia: boolean; pronta: boolean; digitar: (l: string) => void; apagar: () => void; confirmar: () => void;
}) {
  const letra = (l: string) => <Tecla key={l} onClick={() => digitar(l)}>{l}</Tecla>;
  return (
    <div role="group" aria-label="Teclado" className="grid w-full grid-cols-10 gap-x-1 gap-y-1.5 px-1.5 sm:px-0">
      {[..."QWERTYUIOPASDFGHJKL"].map(letra)}
      <Tecla aria-label="Apagar" disabled={vazia} onClick={apagar}><Delete size={24} aria-hidden /></Tecla>
      {[..."ZXCVBNM"].map(letra)}
      <Tecla aria-label="Enter" className="col-span-3" pronta={pronta} disabled={!pronta} onClick={confirmar}>
        <CornerDownLeft size={24} aria-hidden />
      </Tecla>
    </div>
  );
}
