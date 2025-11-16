"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

const titles: Record<string, string> = {
  "/overview": "Overview",
  "/live": "Live Feed",
  "/logs": "Logs",
  "/devices": "Devices",
  "/alerts": "Alerts",
  "/users": "Users & Roles",
  "/settings": "Settings",
  "/audit": "Audit Trail",
  "/help": "Help",
}

export function TopNav() {
  const pathname = usePathname()
  const title =
    titles[pathname ?? ""] ?? (pathname?.split("/")[1] ? titles[`/${pathname?.split("/")[1]}`] : "Dashboard")
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex items-center justify-between gap-3 px-4 py-3 md:px-6">
        <h1 className="text-lg md:text-xl font-semibold text-pretty">{title}</h1>
        <div className="flex items-center gap-2">
          <div className={cn("hidden sm:block")}>
            <Input placeholder="Quick search…" className="w-56 md:w-72" aria-label="Search" />
          </div>
          <Button variant="default" size="sm">
            New
          </Button>
        </div>
      </div>
    </header>
  )
}
