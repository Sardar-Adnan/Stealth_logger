"use client"

import useSWR from "swr"
import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const fetcher = (u: string) => fetch(u).then((r) => r.json())

export default function UsersRoles() {
  const { data: users } = useSWR<{
    items: Array<{ id: string; name: string; email: string; role: string; lastActive: number; status: string }>
  }>("/api/users", fetcher)
  const { data: roles, mutate } = useSWR<{
    roles: string[]
    permissions: Record<string, any>
    access: Record<string, Record<string, string>>
  }>("/api/roles", fetcher)
  const [edit, setEdit] = useState<{ role: string; deviceId: string; level: string } | null>(null)

  async function saveAccess(r: string, deviceId: string, level: string) {
    await fetch("/api/roles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: r, deviceId, level }),
    })
    await mutate()
    setEdit(null)
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="text-balance">Users</CardTitle>
        </CardHeader>
        <CardContent className="overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Last active</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users?.items?.map((u) => (
                <TableRow key={u.id}>
                  <TableCell>{u.name}</TableCell>
                  <TableCell className="font-mono text-xs">{u.email}</TableCell>
                  <TableCell>{u.role}</TableCell>
                  <TableCell className="capitalize">{u.status}</TableCell>
                  <TableCell>{new Date(u.lastActive).toLocaleString()}</TableCell>
                </TableRow>
              ))}
              {!users?.items?.length && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    No users
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-balance">Roles & Device Access</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {roles?.roles?.map((r) => (
            <div key={r} className="rounded border p-3">
              <div className="mb-2 font-medium">{r}</div>
              <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
                {Object.entries(roles.access[r] || {}).map(([deviceId, level]) => (
                  <div key={deviceId} className="flex items-center justify-between gap-2 rounded bg-secondary p-2">
                    <div className="text-sm">
                      <div className="font-mono text-xs">{deviceId}</div>
                      <div className="text-muted-foreground text-xs">Access: {level}</div>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => setEdit({ role: r, deviceId, level })}>
                      Change
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          ))}
          {!roles?.roles?.length && <div className="text-sm text-muted-foreground">No roles</div>}
        </CardContent>
      </Card>

      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change access</DialogTitle>
          </DialogHeader>
          {edit && (
            <div className="grid gap-3">
              <div className="text-sm text-muted-foreground">
                Role <span className="font-medium">{edit.role}</span> for device{" "}
                <span className="font-mono">{edit.deviceId}</span>
              </div>
              <Select defaultValue={edit.level} onValueChange={(v) => setEdit({ ...edit, level: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="viewer">Viewer</SelectItem>
                  <SelectItem value="operator">Operator</SelectItem>
                  <SelectItem value="owner">Owner</SelectItem>
                  <SelectItem value="none">None</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setEdit(null)}>
                  Cancel
                </Button>
                <Button onClick={() => saveAccess(edit.role, edit.deviceId, edit.level)}>Save</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
