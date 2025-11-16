"use client"

import useSWR from "swr"
import { useEffect, useMemo, useRef, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"

type LiveEvent = {
  id: string
  ts: number
  level: "info" | "warn" | "error"
  category: "process" | "file" | "network" | "auth"
  message: string
  device: string
}

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function LiveFeed() {
  const [since, setSince] = useState<number>(Date.now() - 5000)
  const [level, setLevel] = useState<string>("all")
  const [category, setCategory] = useState<string>("all")
  const [query, setQuery] = useState<string>("")
  const [items, setItems] = useState<LiveEvent[]>([])
  const sinceRef = useRef(since)

  const { data } = useSWR<{ events: LiveEvent[]; now: number }>(`/api/live?since=${sinceRef.current}`, fetcher, {
    refreshInterval: 2000,
    revalidateOnFocus: true,
  })

  useEffect(() => {
    if (data?.events?.length) {
      setItems((prev) => {
        const next = [...data.events, ...prev]
        // dedupe by id
        const seen = new Set<string>()
        return next.filter((e) => {
          if (seen.has(e.id)) return false
          seen.add(e.id)
          return true
        })
      })
      setSince(data.now)
      sinceRef.current = data.now
    }
  }, [data])

  const filtered = useMemo(() => {
    return items.filter((e) => {
      if (level !== "all" && e.level !== level) return false
      if (category !== "all" && e.category !== category) return false
      if (query && !`${e.message} ${e.device}`.toLowerCase().includes(query.toLowerCase())) return false
      return true
    })
  }, [items, level, category, query])

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3">
        <CardTitle className="text-pretty">Live Events</CardTitle>
        <div className="flex flex-col gap-2 md:flex-row md:items-center">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <Select value={level} onValueChange={setLevel}>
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
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger aria-label="Category filter">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                <SelectItem value="process">Process</SelectItem>
                <SelectItem value="file">File</SelectItem>
                <SelectItem value="network">Network</SelectItem>
                <SelectItem value="auth">Auth</SelectItem>
              </SelectContent>
            </Select>
            <Input
              placeholder="Filter message or device…"
              aria-label="Search live events"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>
      </CardHeader>
      <CardContent className="overflow-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[160px]">Time</TableHead>
              <TableHead className="w-[100px]">Level</TableHead>
              <TableHead className="w-[120px]">Category</TableHead>
              <TableHead>Message</TableHead>
              <TableHead className="w-[160px]">Device</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.slice(0, 200).map((e) => (
              <TableRow key={e.id}>
                <TableCell>{new Date(e.ts).toLocaleTimeString()}</TableCell>
                <TableCell>
                  <Badge variant={e.level === "error" ? "destructive" : e.level === "warn" ? "secondary" : "outline"}>
                    {e.level.toUpperCase()}
                  </Badge>
                </TableCell>
                <TableCell className="capitalize">{e.category}</TableCell>
                <TableCell className="text-pretty">{e.message}</TableCell>
                <TableCell className="font-mono text-xs">{e.device}</TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  No events yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
