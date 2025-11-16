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
type Screenshot = {
  id: string
  deviceId: string
  ts: number
  url: string
}
type Role = "Admin" | "Analyst" | "Viewer"
type User = { id: string; name: string; email: string; role: Role; lastActive: number; status: "active" | "invited" }
type Incident = {
  id: string
  status: "open" | "in_progress" | "resolved"
  severity: "low" | "medium" | "high" | "critical"
  firstSeen: number
  lastSeen: number
  affectedDevices: string[]
  title: string
}
type Audit = { id: string; actor: string; action: string; target: string; ts: number; meta?: Record<string, string> }
type Settings = {
  screenshotIntervalDefault: number
  logsRetentionDays: number
  screenshotsRetentionDays: number
  redactInViewer: boolean
}

let settings: Settings = {
  screenshotIntervalDefault: 60,
  logsRetentionDays: 30,
  screenshotsRetentionDays: 14,
  redactInViewer: false,
}

const devices: Device[] = [
  {
    id: "dev_office",
    name: "Office PC",
    lastSeen: Date.now() - 45_000,
    status: "online",
    agentVersion: "1.2.3",
    screenshotInterval: 60,
    monitoredDirs: 6,
    alerts24h: 1,
  },
  {
    id: "dev_lab",
    name: "Lab PC",
    lastSeen: Date.now() - 5 * 60_000,
    status: "online",
    agentVersion: "1.2.3",
    screenshotInterval: 120,
    monitoredDirs: 4,
    alerts24h: 3,
  },
  {
    id: "dev_rig",
    name: "Test Rig",
    lastSeen: Date.now() - 60 * 60_000,
    status: "offline",
    agentVersion: "1.1.8",
    screenshotInterval: 300,
    monitoredDirs: 2,
    alerts24h: 0,
  },
]

const users: User[] = [
  {
    id: "u1",
    name: "Alex Rivera",
    email: "alex@company.local",
    role: "Admin",
    lastActive: Date.now() - 120_000,
    status: "active",
  },
  {
    id: "u2",
    name: "Sam Lee",
    email: "sam@company.local",
    role: "Analyst",
    lastActive: Date.now() - 3_600_000,
    status: "active",
  },
  {
    id: "u3",
    name: "Priya Shah",
    email: "priya@company.local",
    role: "Viewer",
    lastActive: Date.now() - 86_400_000,
    status: "invited",
  },
]

const rolePermissions: Record<
  Role,
  { canView: boolean; canExport: boolean; canAssign: boolean; canEditDevices: boolean }
> = {
  Admin: { canView: true, canExport: true, canAssign: true, canEditDevices: true },
  Analyst: { canView: true, canExport: true, canAssign: false, canEditDevices: false },
  Viewer: { canView: true, canExport: false, canAssign: false, canEditDevices: false },
}

// role -> device access level
type AccessLevel = "none" | "viewer" | "operator" | "owner"
const roleDeviceAccess: Record<Role, Record<string, AccessLevel>> = {
  Admin: Object.fromEntries(devices.map((d) => [d.id, "owner"])),
  Analyst: Object.fromEntries(devices.map((d) => [d.id, "viewer"])),
  Viewer: Object.fromEntries(devices.map((d) => [d.id, "viewer"])),
}

const screenshots: Screenshot[] = (() => {
  const now = Date.now()
  const list: Screenshot[] = []
  for (const d of devices) {
    for (let i = 0; i < 8; i++) {
      list.push({
        id: `${d.id}_shot_${i}`,
        deviceId: d.id,
        ts: now - i * 60 * 60_000,
        // note: use a fixed placeholder query (no string concatenation) per guidelines
        url: "/workstation-screenshot.jpg",
      })
    }
  }
  return list.sort((a, b) => b.ts - a.ts)
})()

const incidents: Incident[] = [
  {
    id: "inc_001",
    status: "open",
    severity: "high",
    firstSeen: Date.now() - 2 * 60 * 60_000,
    lastSeen: Date.now() - 5 * 60_000,
    affectedDevices: ["dev_lab"],
    title: "Unauthorized tool launched repeatedly",
  },
  {
    id: "inc_002",
    status: "in_progress",
    severity: "medium",
    firstSeen: Date.now() - 12 * 60 * 60_000,
    lastSeen: Date.now() - 2 * 60 * 60_000,
    affectedDevices: ["dev_office", "dev_lab"],
    title: "Suspicious network scan pattern",
  },
]

const audit: Audit[] = [
  {
    id: "a1",
    actor: "alex@company.local",
    action: "updated_settings",
    target: "retention",
    ts: Date.now() - 10 * 60_000,
    meta: { logsDays: "30" },
  },
  { id: "a2", actor: "sam@company.local", action: "viewed_device", target: "dev_lab", ts: Date.now() - 60 * 60_000 },
]

export function getDevices() {
  return devices
}
export function updateDevice(id: string, patch: Partial<Device>) {
  const d = devices.find((x) => x.id === id)
  if (!d) return null
  Object.assign(d, patch)
  audit.unshift({ id: `a_${Date.now()}`, actor: "system", action: "update_device", target: id, ts: Date.now() })
  return d
}

export function getScreenshots(params: {
  deviceId?: string
  start?: number
  end?: number
  page: number
  pageSize: number
}) {
  let list = screenshots
  if (params.deviceId) list = list.filter((s) => s.deviceId === params.deviceId)
  if (params.start) list = list.filter((s) => s.ts >= params.start!)
  if (params.end) list = list.filter((s) => s.ts <= params.end!)
  const total = list.length
  const startIdx = (params.page - 1) * params.pageSize
  return { items: list.slice(startIdx, startIdx + params.pageSize), total }
}

export function getUsers() {
  return users
}
export function getRoles() {
  return Object.keys(rolePermissions) as Role[]
}
export function getRolePermissions() {
  return rolePermissions
}
export function getRoleAccess() {
  return roleDeviceAccess
}

export function setRoleAccess(role: Role, deviceId: string, level: AccessLevel) {
  roleDeviceAccess[role][deviceId] = level
  audit.unshift({
    id: `a_${Date.now()}`,
    actor: "system",
    action: "set_role_access",
    target: `${role}:${deviceId}`,
    ts: Date.now(),
    meta: { level },
  })
  return { role, deviceId, level }
}

export function getIncidents() {
  return incidents
}
export function getAudit(page: number, pageSize: number) {
  const total = audit.length
  const start = (page - 1) * pageSize
  return { items: audit.slice(start, start + pageSize), total }
}
export function getAuditAll() {
  return audit
}

export function getSettings() {
  return settings
}
export function updateSettings(patch: Partial<Settings>) {
  settings = { ...settings, ...patch }
  audit.unshift({
    id: `a_${Date.now()}`,
    actor: "system",
    action: "update_settings",
    target: "settings",
    ts: Date.now(),
  })
  return settings
}

export type { Device, Screenshot, Role, User, Incident }
// end
