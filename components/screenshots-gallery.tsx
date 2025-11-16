"use client"

import useSWR from "swr"
import { useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"

type Item = { id: string; deviceId: string; ts: number; url: string }
const fetcher = (u: string) => fetch(u).then((r) => r.json())

export default function ScreenshotsGallery() {
  const [deviceId, setDevice] = useState<string>("all")
  const [page, setPage] = useState(1)
  const [pageSize] = useState(24)
  const [redact, setRedact] = useState(false)
  const [viewer, setViewer] = useState<Item | null>(null)
  const [start, setStart] = useState<string>("")
  const [end, setEnd] = useState<string>("")

  const params = useMemo(() => {
    const sp = new URLSearchParams()
    if (deviceId !== "all") sp.set("deviceId", deviceId)
    if (start) sp.set("start", String(new Date(start).getTime()))
    if (end) sp.set("end", String(new Date(end).getTime()))
    sp.set("page", String(page))
    sp.set("pageSize", String(pageSize))
    return sp.toString()
  }, [deviceId, page, pageSize, start, end])

  const { data, isLoading } = useSWR<{ items: Item[]; total: number }>(`/api/screenshots?${params}`, fetcher, {
    revalidateOnFocus: true,
  })

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3">
        <CardTitle className="text-pretty">Screenshots</CardTitle>
        <div className="grid grid-cols-1 gap-2 md:grid-cols-5">
          <Select
            value={deviceId}
            onValueChange={(v) => {
              setDevice(v)
              setPage(1)
            }}
          >
            <SelectTrigger aria-label="Device filter">
              <SelectValue placeholder="Device" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All devices</SelectItem>
              <SelectItem value="dev_office">Office PC</SelectItem>
              <SelectItem value="dev_lab">Lab PC</SelectItem>
              <SelectItem value="dev_rig">Test Rig</SelectItem>
            </SelectContent>
          </Select>
          <Input
            type="datetime-local"
            value={start}
            onChange={(e) => {
              setStart(e.target.value)
              setPage(1)
            }}
            aria-label="Start time"
          />
          <Input
            type="datetime-local"
            value={end}
            onChange={(e) => {
              setEnd(e.target.value)
              setPage(1)
            }}
            aria-label="End time"
          />
          <Button variant={redact ? "default" : "outline"} onClick={() => setRedact((r) => !r)} aria-pressed={redact}>
            {redact ? "Redaction on" : "Redaction off"}
          </Button>
          <div className="text-sm text-muted-foreground self-center">{data ? `${data.total} results` : ""}</div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? <div className="text-sm text-muted-foreground">Loading…</div> : null}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
          {data?.items?.map((it) => (
            <button key={it.id} className="group rounded border bg-card p-1 text-left" onClick={() => setViewer(it)}>
              <img
                src={it.url || "/placeholder.svg"}
                alt={`Screenshot ${new Date(it.ts).toLocaleString()}`}
                className={`h-auto w-full rounded ${redact ? "blur-sm" : ""}`}
                crossOrigin="anonymous"
              />
              <div className="mt-1 text-xs text-muted-foreground">
                {new Date(it.ts).toLocaleString()} • <span className="font-mono">{it.deviceId}</span>
              </div>
            </button>
          ))}
          {!data?.items?.length && (
            <div className="col-span-full text-center text-muted-foreground">No screenshots found.</div>
          )}
        </div>
        <div className="mt-4 flex items-center justify-end gap-2">
          <Button variant="outline" size="sm" onClick={() => setPage(1)} disabled={page <= 1}>
            First
          </Button>
          <Button variant="outline" size="sm" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1}>
            Prev
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPage((p) => p + 1)}
            disabled={Boolean(data && data.items.length < pageSize)}
          >
            Next
          </Button>
        </div>
      </CardContent>

      <Dialog open={!!viewer} onOpenChange={(o) => !o && setViewer(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Screenshot viewer</DialogTitle>
          </DialogHeader>
          {viewer && (
            <div className="space-y-2">
              <img
                src={viewer.url || "/placeholder.svg"}
                alt={`Screenshot ${new Date(viewer.ts).toLocaleString()}`}
                className={`mx-auto w-full rounded ${redact ? "blur-sm" : ""}`}
                crossOrigin="anonymous"
              />
              <div className="text-sm text-muted-foreground">
                {new Date(viewer.ts).toLocaleString()} • <span className="font-mono">{viewer.deviceId}</span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  )
}
