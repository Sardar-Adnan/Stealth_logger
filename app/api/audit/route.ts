import type { NextRequest } from "next/server"
import { getAudit } from "@/lib/app-data"

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const page = Number(searchParams.get("page") || "1")
  const pageSize = Number(searchParams.get("pageSize") || "50")
  return Response.json(getAudit(page, pageSize))
}
