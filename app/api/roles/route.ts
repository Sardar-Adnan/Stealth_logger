import { getRoles, getRolePermissions, getRoleAccess, setRoleAccess } from "@/lib/app-data"
import type { NextRequest } from "next/server"

export async function GET() {
  return Response.json({ roles: getRoles(), permissions: getRolePermissions(), access: getRoleAccess() })
}

export async function POST(req: NextRequest) {
  const { role, deviceId, level } = await req.json()
  const updated = setRoleAccess(role, deviceId, level)
  return Response.json(updated)
}
