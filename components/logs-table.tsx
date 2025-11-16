"use client"

import useSWR from "swr"
import { useMemo, useState } from "react"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

type LogRow = {
  id: string
  ts: number
  level: "info" | "warn" | "error"
  message: string
  device: string
}

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function LogsTable() {
  const [q, setQ] = useState("")
  const [level, setLevel] = useState("all")
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(25)

  const params = useMemo(() => {
    const p = new URLSearchParams()
    if (q) p.set("q", q)
    if (level !== "all") p.set("level", level)
    p.set("page", String(page))
    p.set("pageSize", String(pageSize))
    return p.toString()
  }, [q, level, page, pageSize])

  const { data, isLoading } = useSWR<{ rows: LogRow[]; total: number }>(`/api/logs?${params}`, fetcher, {
    revalidateOnFocus: true,
  })

  const totalPages = data ? Math.max(1, Math.ceil(data.total / pageSize)) : 1

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3">
        <CardTitle className="text-pretty">Logs</CardTitle>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Input
            placeholder="Search logs…"
            aria-label="Search logs"
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setPage(1)
            }}
          />
          <Select
            value={level}
            onValueChange={(v) => {
              setLevel(v)
              setPage(1)
            }}
          >
            <SelectTrigger aria-label="Level filter">
              <SelectValue placeholder="Level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All levels</SelectItem>
              <SelectItem value="info">Info</SelectItem>
              <SelectItem value="warn">Warning</SelectItem>
              <SelectItem value="error">Error</SelectItem>
            </SelectContent>
          </Select>
          <Select value={String(pageSize)} onValueChange={(v) => setPageSize(Number(v))}>
            <SelectTrigger aria-label="Rows per page">
              <SelectValue placeholder="Rows" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="25">25</SelectItem>
              <SelectItem value="50">50</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[200px]">Timestamp</TableHead>
                <TableHead className="w-[100px]">Level</TableHead>
                <TableHead>Message</TableHead>
                <TableHead className="w-[180px]">Device</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!isLoading && data?.rows?.length ? (
                data.rows.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>{new Date(row.ts).toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge
                        variant={row.level === "error" ? "destructive" : row.level === "warn" ? "secondary" : "outline"}
                      >
                        {row.level.toUpperCase()}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-pretty">{row.message}</TableCell>
                    <TableCell className="font-mono text-xs">{row.device}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground">
                    {isLoading ? "Loading…" : "No results"}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <div className="flex items-center justify-between gap-3">
          <div className="text-sm text-muted-foreground">
            Page {page} of {totalPages} • {data?.total ?? 0} total
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setPage(1)} disabled={page <= 1}>
              First
            </Button>
            <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1}>
              Prev
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
            >
              Next
            </Button>
            <Button variant="outline" size="sm" onClick={() => setPage(totalPages)} disabled={page >= totalPages}>
              Last
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
