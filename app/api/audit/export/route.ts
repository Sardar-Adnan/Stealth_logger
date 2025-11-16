import { getAuditAll } from "@/lib/app-data"

export async function GET() {
  const rows = getAuditAll()
  const header = "id,actor,action,target,ts\n"
  const body = rows.map((r) => `${r.id},${r.actor},${r.action},${r.target},${new Date(r.ts).toISOString()}`).join("\n")
  return new Response(header + body, {
    headers: { "Content-Type": "text/csv", "Content-Disposition": "attachment; filename=audit.csv" },
  })
}
