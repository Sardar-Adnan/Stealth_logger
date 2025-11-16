import { NextResponse } from "next/server"
import { generateLiveEvents } from "@/lib/mock-data"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const since = Number(searchParams.get("since") ?? Date.now() - 5000)
  const now = Date.now()
  // generate a small burst per poll
  const events = await generateLiveEvents(now, 5)
  // Return all for simplicity; client handles dedupe and since updates
  return NextResponse.json({ events, now, since })
}
