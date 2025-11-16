import { NextResponse } from "next/server"
import { queryLogs } from "@/lib/mock-data"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const q = searchParams.get("q") ?? undefined
  const levelParam = searchParams.get("level")
  const level = levelParam === "info" || levelParam === "warn" || levelParam === "error" ? levelParam : undefined
  const page = Math.max(1, Number(searchParams.get("page") ?? "1"))
  const pageSize = Math.min(100, Math.max(1, Number(searchParams.get("pageSize") ?? "25")))
  const result = await queryLogs({ q, level, page, pageSize })
  return NextResponse.json(result)
}
