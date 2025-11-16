import { getUsers } from "@/lib/app-data"
export async function GET() {
  return Response.json({ items: getUsers() })
}
