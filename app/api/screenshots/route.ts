import type { NextRequest } from "next/server"
import { getScreenshots } from "@/lib/app-data"

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const deviceId = searchParams.get("deviceId") || undefined
  const start = searchParams.get("start") ? Number(searchParams.get("start")) : undefined
  const end = searchParams.get("end") ? Number(searchParams.get("end")) : undefined
  const page = Number(searchParams.get("page") || "1")
  const pageSize = Number(searchParams.get("pageSize") || "24")
  const data = getScreenshots({ deviceId, start, end, page, pageSize })
  return Response.json(data)
}
