"use client";
import { CornerDownLeft, Delete } from "lucide-react";
import type { ComponentProps } from "react";

function Key({ className = "", ready, ...rest }: ComponentProps<"button"> & { ready?: boolean }) {
  return (
    <button
      type="button"
      tabIndex={-1}
      // Keep focus off virtual keys so pressing Enter cannot repeat a letter.
      onMouseDown={(e) => e.preventDefault()}
      {...rest}
      className={`virtual-key grid h-[58px] place-items-center rounded-lg border text-[min(1.25rem,6.25vw)] font-semibold transition-transform duration-75 select-none active:scale-95 disabled:opacity-40 compact:h-[48px] ${ready ? "border-focus bg-focus text-on-focus" : "border-tile bg-tile hover:border-secondary active:bg-divider"} ${className}`}
    />
  );
}

export function Keyboard({ empty, ready, typeLetter, erase, submit }: {
  empty: boolean; ready: boolean; typeLetter: (l: string) => void; erase: () => void; submit: () => void;
}) {
  const letter = (l: string) => <Key key={l} onClick={() => typeLetter(l)}>{l}</Key>;
  return (
    <div role="group" aria-label="Teclado virtual" className="grid w-full grid-cols-10 gap-x-[4px] gap-y-[6px] px-[6px] sm:px-0">
      {[..."QWERTYUIOPASDFGHJKL"].map(letter)}
      <Key aria-label="Apagar" disabled={empty} onClick={erase}><Delete size={24} aria-hidden /></Key>
      {[..."ZXCVBNM"].map(letter)}
      <Key aria-label="Enter" className="col-span-3" ready={ready} disabled={!ready} onClick={submit}>
        <CornerDownLeft size={24} aria-hidden />
      </Key>
    </div>
  );
}
