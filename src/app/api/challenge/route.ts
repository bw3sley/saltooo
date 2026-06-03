import { encodeChallenge } from "@/utils/challenge-payload";
import { dailyChallenge } from "@/utils/daily-challenge";

export const dynamic = "force-dynamic";

export function GET() {
  return Response.json(encodeChallenge(dailyChallenge(new Date())), { headers: { "Cache-Control": "no-store" } });
}
