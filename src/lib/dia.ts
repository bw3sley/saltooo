const DIA = 86_400_000;

/** Data de Brasília no formato AAAA-MM-DD. */
export const dataDeBrasilia = (agora: Date) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(agora);

export const diasEntre = (de: string, ate: string) =>
  Math.round((Date.parse(`${ate}T00:00:00Z`) - Date.parse(`${de}T00:00:00Z`)) / DIA);

/** Quanto falta para a meia-noite de Brasília que encerra o dia `data`. */
export const faltaParaVirar = (data: string, agora: number) =>
  // shortcut: UTC-3 fixo, trocar se o Brasil voltar a ter horário de verão
  Math.max(0, Date.parse(`${data}T00:00:00-03:00`) + DIA - agora);

const dois = (n: number) => String(n).padStart(2, "0");
export const relogio = (ms: number) => {
  const s = Math.ceil(ms / 1000);
  return `${dois(Math.floor(s / 3600))}:${dois(Math.floor(s / 60) % 60)}:${dois(s % 60)}`;
};
export const tempoCurto = (ms: number) => {
  const min = Math.ceil(ms / 60_000);
  return min >= 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min} min`;
};
