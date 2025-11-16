import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function HelpPage() {
  return (
    <div className="p-2">
      <Card>
        <CardHeader>
          <CardTitle className="text-balance">Help & Documentation</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-pretty text-muted-foreground">
          <p>
            StealthLogger Admin helps you monitor Windows devices, review logs and screenshots, and respond to alerts.
          </p>
          <ul className="list-disc pl-5">
            <li>Live Feed: real-time events with filters</li>
            <li>Logs: searchable history with paging</li>
            <li>Screenshots: gallery and viewer</li>
            <li>Devices: inventory and per-device settings</li>
            <li>Alerts: incidents overview</li>
            <li>Users & Roles: assign device access by role</li>
            <li>Settings: retention and default intervals</li>
            <li>Audit Trail: exportable admin actions</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
