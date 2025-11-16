const LEVELS = ["info", "warn", "error"] as const
const CATS = ["process", "file", "network", "auth"] as const
const DEVICES = Array.from({ length: 25 }).map((_, i) => `PC-${(i + 1).toString().padStart(3, "0")}`)

function seededRandom(seed: number) {
  // xorshift32-ish
  let x = seed || 123456789
  return () => {
    x ^= x << 13
    x ^= x >> 17
    x ^= x << 5
    return ((x >>> 0) % 1_000_000) / 1_000_000
  }
}

type Log = {
  id: string
  ts: number
  level: "info" | "warn" | "error"
  message: string
  device: string
}

let logsCache: Log[] | null = null

export async function getLogsDataset(): Promise<Log[]> {
  if (logsCache) return logsCache
  const rand = seededRandom(42)
  const now = Date.now()
  const rows: Log[] = []
  for (let i = 0; i < 500; i++) {
    const level = LEVELS[Math.floor(rand() * LEVELS.length)]
    const device = DEVICES[Math.floor(rand() * DEVICES.length)]
    const deltaMs = Math.floor(rand() * 1000 * 60 * 60 * 24) // within 24h
    const ts = now - deltaMs
    const cat = CATS[Math.floor(rand() * CATS.length)]
    const message = `[${cat}] ${level === "error" ? "Failure" : level === "warn" ? "Notice" : "Event"} ${i
      .toString()
      .padStart(3, "0")} on ${device}`
    rows.push({
      id: `log_${i}`,
      ts,
      level,
      message,
      device,
    })
  }
  logsCache = rows.sort((a, b) => b.ts - a.ts)
  return logsCache
}

export async function queryLogs(params: {
  q?: string
  level?: "info" | "warn" | "error"
  page: number
  pageSize: number
}) {
  const dataset = await getLogsDataset()
  let filtered = dataset
  if (params.q) {
    const q = params.q.toLowerCase()
    filtered = filtered.filter((r) => r.message.toLowerCase().includes(q) || r.device.toLowerCase().includes(q))
  }
  if (params.level) {
    filtered = filtered.filter((r) => r.level === params.level)
  }
  const total = filtered.length
  const start = (params.page - 1) * params.pageSize
  const rows = filtered.slice(start, start + params.pageSize)
  return { rows, total }
}

type LiveEvent = {
  id: string
  ts: number
  level: "info" | "warn" | "error"
  category: "process" | "file" | "network" | "auth"
  message: string
  device: string
}

export async function generateLiveEvents(now: number, count = 5): Promise<LiveEvent[]> {
  const r = seededRandom(now)
  const events: LiveEvent[] = []
  for (let i = 0; i < count; i++) {
    const level = LEVELS[Math.floor(r() * LEVELS.length)]
    const category = CATS[Math.floor(r() * CATS.length)]
    const device = DEVICES[Math.floor(r() * DEVICES.length)]
    const ts = now - Math.floor(r() * 3000)
    const message =
      level === "error"
        ? `Blocked suspicious ${category} action`
        : level === "warn"
          ? `Unusual ${category} pattern observed`
          : `Recorded ${category} activity`
    events.push({
      id: `evt_${now}_${i}_${Math.floor(r() * 1000)}`,
      ts,
      level,
      category,
      message,
      device,
    })
  }
  // newest first
  return events.sort((a, b) => b.ts - a.ts)
}

export async function getSummary() {
  const dataset = await getLogsDataset()
  const now = Date.now()
  const midnight = new Date()
  midnight.setHours(0, 0, 0, 0)
  const logsToday = dataset.filter((r) => r.ts >= midnight.getTime()).length
  const alerts24h = dataset.filter((r) => r.level === "error" && r.ts >= now - 24 * 60 * 60 * 1000).length
  // naive: assume 80% devices "online"
  const devicesTotal = 25
  const devicesOnline = Math.round(devicesTotal * 0.8)
  return { logsToday, alerts24h, devicesTotal, devicesOnline }
}
