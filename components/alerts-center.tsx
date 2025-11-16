"use client"

import useSWR from "swr"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

const fetcher = (u: string) => fetch(u).then((r) => r.json())

export default function AlertsCenter() {
  const { data } = useSWR<{
    incidents: Array<{
      id: string
      status: string
      severity: string
      firstSeen: number
      lastSeen: number
      affectedDevices: string[]
      title: string
    }>
  }>("/api/alerts", fetcher)
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-balance">Incidents</CardTitle>
      </CardHeader>
      <CardContent className="overflow-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Severity</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>First seen</TableHead>
              <TableHead>Last seen</TableHead>
              <TableHead>Affected</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.incidents?.map((i) => (
              <TableRow key={i.id}>
                <TableCell className="font-mono text-xs">{i.id}</TableCell>
                <TableCell className="text-pretty">{i.title}</TableCell>
                <TableCell>
                  <Badge
                    variant={i.severity === "critical" || i.severity === "high" ? "destructive" : "secondary"}
                    className="capitalize"
                  >
                    {i.severity}
                  </Badge>
                </TableCell>
                <TableCell className="capitalize">{i.status.replace("_", " ")}</TableCell>
                <TableCell>{new Date(i.firstSeen).toLocaleString()}</TableCell>
                <TableCell>{new Date(i.lastSeen).toLocaleString()}</TableCell>
                <TableCell>{i.affectedDevices.join(", ")}</TableCell>
              </TableRow>
            ))}
            {!data?.incidents?.length && (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground">
                  No incidents
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
