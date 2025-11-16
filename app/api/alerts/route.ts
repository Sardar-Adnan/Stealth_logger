import { getIncidents } from "@/lib/app-data"
export async function GET() {
  return Response.json({ incidents: getIncidents() })
}
