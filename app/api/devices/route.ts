import type { NextRequest } from "next/server"
import { getDevices, updateDevice } from "@/lib/app-data"

export async function GET() {
  return Response.json({ items: getDevices() })
}

export async function PATCH(req: NextRequest) {
  const body = await req.json()
  const { id, patch } = body as { id: string; patch: Record<string, unknown> }
  const updated = updateDevice(id, patch)
  if (!updated) return new Response("Not Found", { status: 404 })
  return Response.json({ item: updated })
}
