import { isBusId } from "@/lib/bus-data";
import { isCapacityStatus } from "@/lib/capacity-reports";
import { addCapacityReport, getCapacityReports } from "@/lib/server/capacity-reports";

type CapacityContext = { params: Promise<{ busId: string }> };
const headers = { "Cache-Control": "no-store" };

export async function GET(_request: Request, { params }: CapacityContext) {
  const { busId } = await params;
  if (!isBusId(busId)) return Response.json({ error: "Bus not found." }, { status: 404, headers });

  return Response.json({ reports: getCapacityReports(busId) }, { headers });
}

export async function POST(request: Request, { params }: CapacityContext) {
  const { busId } = await params;
  if (!isBusId(busId)) return Response.json({ error: "Bus not found." }, { status: 404, headers });

  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || !("status" in body) || !isCapacityStatus(body.status)) {
    return Response.json({ error: "Choose a valid capacity status." }, { status: 400, headers });
  }

  return Response.json({ reports: addCapacityReport(busId, body.status) }, { status: 201, headers });
}
