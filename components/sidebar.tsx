"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Activity, Bell, FileText, HelpCircle, Home, Monitor, Settings, Shield, Users, ImageIcon } from "lucide-react"

const navItems = [
  { href: "/overview", label: "Overview", icon: Home },
  { href: "/live", label: "Live Feed", icon: Activity },
  { href: "/logs", label: "Logs", icon: FileText },
  { href: "/screenshots", label: "Screenshots", icon: ImageIcon },
  { href: "/devices", label: "Devices", icon: Monitor },
  { href: "/alerts", label: "Alerts", icon: Bell },
  { href: "/users", label: "Users & Roles", icon: Users },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/audit", label: "Audit Trail", icon: Shield },
  { href: "/help", label: "Help", icon: HelpCircle },
]

export function Sidebar() {
  const pathname = usePathname()
  return (
    <aside
      className="hidden md:flex w-64 shrink-0 border-r border-border bg-(--color-sidebar) text-(--color-sidebar-foreground)"
      aria-label="Primary"
    >
      <nav className="flex flex-col w-full p-4 gap-1">
        <div className="px-2 py-3 text-sm font-medium tracking-wide text-muted-foreground">StealthLogger Admin</div>
        <ul className="flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href || (item.href !== "/overview" && pathname?.startsWith(item.href))
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                    isActive
                      ? "bg-(--color-sidebar-accent) text-(--color-sidebar-accent-foreground)"
                      : "text-muted-foreground hover:bg-(--color-sidebar-accent) hover:text-(--color-sidebar-accent-foreground)",
                  )}
                  aria-current={isActive ? "page" : undefined}
                >
                  <Icon className="h-4 w-4" aria-hidden />
                  <span className="text-pretty">{item.label}</span>
                </Link>
              </li>
            )
          })}
        </ul>
        <div className="mt-auto px-3 py-2 text-xs text-muted-foreground">v0 Preview</div>
      </nav>
    </aside>
  )
}
