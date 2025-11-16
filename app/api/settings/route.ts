import type { NextRequest } from "next/server"
import { getSettings, updateSettings } from "@/lib/app-data"

export async function GET() {
  return Response.json(getSettings())
}
export async function PATCH(req: NextRequest) {
  const patch = await req.json()
  return Response.json(updateSettings(patch))
}
