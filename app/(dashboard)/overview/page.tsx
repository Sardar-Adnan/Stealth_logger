import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getSummary } from "@/lib/mock-data"

export default async function OverviewPage() {
  const summary = await getSummary()
  const midnight = new Date()
  midnight.setHours(0, 0, 0, 0)
  const shotsRes = await fetch(`/api/screenshots?start=${midnight.getTime()}&page=1&pageSize=1`, { cache: "no-store" })
  const shots = await shotsRes.json().catch(() => ({ total: 0 }))
  const screenshotsToday = shots?.total ?? 0

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
      {/* existing 3 cards */}
      <Card>
        <CardHeader>
          <CardTitle className="text-balance">Devices Online</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-semibold">{summary.devicesOnline}</p>
          <p className="text-sm text-muted-foreground">of {summary.devicesTotal} total</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-balance">Alerts (24h)</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-semibold">{summary.alerts24h}</p>
          <p className="text-sm text-muted-foreground">since last day</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-balance">Logs Today</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-semibold">{summary.logsToday}</p>
          <p className="text-sm text-muted-foreground">ingested so far</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-balance">Screenshots Today</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-semibold">{screenshotsToday}</p>
          <p className="text-sm text-muted-foreground">captured since midnight</p>
        </CardContent>
      </Card>
    </div>
  )
}
