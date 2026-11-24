import { connection } from "next/server";
import { getCurrentCapacityStatuses } from "@/lib/server/capacity-reports";

export async function GET() {
  await connection();
  return Response.json({ statuses: getCurrentCapacityStatuses() }, {
    headers: { "Cache-Control": "no-store" },
  });
}
