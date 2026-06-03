const DAY_MS = 86_400_000;

export const brasiliaDate = (now: Date) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(now);

export const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS);

export const timeUntilMidnight = (date: string, now: number) =>
  // shortcut: fixed UTC-3, revisit if Brazil restores daylight saving time
  Math.max(0, Date.parse(`${date}T00:00:00-03:00`) + DAY_MS - now);

const pad = (n: number) => String(n).padStart(2, "0");
export const formatClock = (ms: number) => {
  const s = Math.ceil(ms / 1000);
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
};
export const formatDuration = (ms: number) => {
  const min = Math.ceil(ms / 60_000);
  return min >= 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min} min`;
};
