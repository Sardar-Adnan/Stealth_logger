"use client"

import useSWR from "swr"
import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"

const fetcher = (u: string) => fetch(u).then((r) => r.json())

export default function SettingsForm() {
  const { data, mutate } = useSWR<{
    screenshotIntervalDefault: number
    logsRetentionDays: number
    screenshotsRetentionDays: number
    redactInViewer: boolean
  }>("/api/settings", fetcher)
  const [saving, setSaving] = useState(false)

  async function save(patch: Partial<typeof data>) {
    setSaving(true)
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    })
    await mutate()
    setSaving(false)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-balance">Settings</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="text-sm">Default screenshot interval (sec)</label>
          <Input
            type="number"
            min={10}
            defaultValue={data?.screenshotIntervalDefault ?? 60}
            onChange={(e) => save({ screenshotIntervalDefault: Number(e.target.value) })}
          />
        </div>
        <div>
          <label className="text-sm">Logs retention (days)</label>
          <Input
            type="number"
            min={1}
            defaultValue={data?.logsRetentionDays ?? 30}
            onChange={(e) => save({ logsRetentionDays: Number(e.target.value) })}
          />
        </div>
        <div>
          <label className="text-sm">Screenshots retention (days)</label>
          <Input
            type="number"
            min={1}
            defaultValue={data?.screenshotsRetentionDays ?? 14}
            onChange={(e) => save({ screenshotsRetentionDays: Number(e.target.value) })}
          />
        </div>
        <div className="flex items-center gap-3">
          <Switch checked={!!data?.redactInViewer} onCheckedChange={(v) => save({ redactInViewer: v })} />
          <span className="text-sm">Redact sensitive info in viewer</span>
        </div>
        <div className="sm:col-span-2">
          <Button disabled={saving} onClick={() => mutate()}>
            Refresh
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
