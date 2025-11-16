"use client"

import useSWR from "swr"
import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

type Device = {
  id: string
  name: string
  lastSeen: number
  status: "online" | "offline"
  agentVersion: string
  screenshotInterval: number
  monitoredDirs: number
  alerts24h: number
}
const fetcher = (u: string) => fetch(u).then((r) => r.json())

export default function DevicesTable() {
  const { data, mutate } = useSWR<{ items: Device[] }>("/api/devices", fetcher)
  const [edit, setEdit] = useState<Device | null>(null)

  async function save(id: string, patch: Partial<Device>) {
    await fetch("/api/devices", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, patch }),
    })
    await mutate()
    setEdit(null)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-balance">Devices</CardTitle>
      </CardHeader>
      <CardContent className="overflow-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Device Id</TableHead>
              <TableHead>Last Seen</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Agent</TableHead>
              <TableHead>Screenshot interval</TableHead>
              <TableHead>Monitored dirs</TableHead>
              <TableHead>Alerts 24h</TableHead>
              <TableHead className="w-[1%]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.items?.map((d) => (
              <TableRow key={d.id}>
                <TableCell>{d.name}</TableCell>
                <TableCell className="font-mono text-xs">{d.id}</TableCell>
                <TableCell>{new Date(d.lastSeen).toLocaleString()}</TableCell>
                <TableCell className={d.status === "online" ? "text-green-600" : "text-red-600"}>{d.status}</TableCell>
                <TableCell>{d.agentVersion}</TableCell>
                <TableCell>{d.screenshotInterval}s</TableCell>
                <TableCell>{d.monitoredDirs}</TableCell>
                <TableCell>{d.alerts24h}</TableCell>
                <TableCell>
                  <Button variant="outline" size="sm" onClick={() => setEdit(d)}>
                    Edit
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {!data?.items?.length && (
              <TableRow>
                <TableCell colSpan={9} className="text-center text-muted-foreground">
                  No devices
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>

      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit device</DialogTitle>
          </DialogHeader>
          {edit && (
            <div className="grid gap-3">
              <div>
                <label className="text-sm">Name</label>
                <Input defaultValue={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
              </div>
              <div>
                <label className="text-sm">Screenshot interval (sec)</label>
                <Input
                  type="number"
                  min={10}
                  defaultValue={edit.screenshotInterval}
                  onChange={(e) => setEdit({ ...edit, screenshotInterval: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className="text-sm">Role access (example)</label>
                <Select
                  defaultValue="viewer"
                  onValueChange={() => {
                    /* demo: could call roles API if per-device-by-role needed here */
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Access level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="viewer">Viewer</SelectItem>
                    <SelectItem value="operator">Operator</SelectItem>
                    <SelectItem value="owner">Owner</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setEdit(null)}>
                  Cancel
                </Button>
                <Button onClick={() => save(edit.id, { name: edit.name, screenshotInterval: edit.screenshotInterval })}>
                  Save
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  )
}
