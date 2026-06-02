import { desafioDoDia } from "@/utils/daily-challenge";

export const dynamic = "force-dynamic";

/** Só o desafio de hoje. Os próximos nunca saem do servidor. */
export function GET() {
  return Response.json(desafioDoDia(new Date()), { headers: { "Cache-Control": "no-store" } });
}
