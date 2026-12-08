import { connection } from "next/server";
import { isCapacityStatus } from "@/lib/capacity-reports";
import { getCapacityReports, saveCapacityReport } from "@/lib/server/capacity-reports";

type CapacityContext = { params: Promise<{ plate: string }> };
const headers = { "Cache-Control": "no-store" };

export async function GET(_request: Request, { params }: CapacityContext) {
  await connection();
  const { plate } = await params;
  return Response.json({ reports: getCapacityReports(plate) }, { headers });
}

export async function POST(request: Request, { params }: CapacityContext) {
  const { plate } = await params;

  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || !("status" in body) || !isCapacityStatus(body.status)) {
    return Response.json({ error: "Choose a valid capacity status." }, { status: 400, headers });
  }

  const result = await saveCapacityReport(plate, body.status);
  if (!result.ok) return Response.json({ error: result.error }, { status: result.status, headers });

  return Response.json({ reports: result.reports }, { status: 201, headers });
}
