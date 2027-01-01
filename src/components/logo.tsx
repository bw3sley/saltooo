export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <svg width="28" height="28" viewBox="0 0 64 64" fill="none" aria-hidden>
        <path d="M8 34H22A5 5 0 0 1 27 39V53A5 5 0 0 1 22 58H8A5 5 0 0 1 3 53V39A5 5 0 0 1 8 34Z" fill="var(--ink)" />
        <path d="M42 34H56A5 5 0 0 1 61 39V53A5 5 0 0 1 56 58H42A5 5 0 0 1 37 53V39A5 5 0 0 1 42 34Z" fill="var(--correct)" />
        <path d="M15 24C20 5 44 5 49 24" stroke="var(--ink)" strokeWidth="7" strokeLinecap="round" />
      </svg>
      <span className="title text-[26px] leading-tight font-bold">SALTOOO</span>
    </span>
  );
}
