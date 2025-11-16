"use client"

import useSWR from "swr"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"

const fetcher = (u: string) => fetch(u).then((r) => r.json())

export default function AuditTable() {
  const { data } = useSWR<{
    items: Array<{ id: string; actor: string; action: string; target: string; ts: number }>
    total: number
  }>("/api/audit?page=1&pageSize=100", fetcher)
  return (
    <Card>
      <CardHeader className="flex items-center justify-between gap-3">
        <CardTitle className="text-balance">Audit Trail</CardTitle>
        <Button asChild>
          <a href="/api/audit/export" download>
            Export CSV
          </a>
        </Button>
      </CardHeader>
      <CardContent className="overflow-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Actor</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Target</TableHead>
              <TableHead>Time</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.items?.map((a) => (
              <TableRow key={a.id}>
                <TableCell className="font-mono text-xs">{a.id}</TableCell>
                <TableCell>{a.actor}</TableCell>
                <TableCell>{a.action}</TableCell>
                <TableCell>{a.target}</TableCell>
                <TableCell>{new Date(a.ts).toLocaleString()}</TableCell>
              </TableRow>
            ))}
            {!data?.items?.length && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  No audit entries
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
