"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Leaf, UtensilsCrossed, ScanBarcode, NotebookText, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

const NAV = [
  { label: "Meals & Recipes", href: "/home", icon: UtensilsCrossed, match: ["/home", "/meal"] },
  { label: "Product Scanner", href: "/products", icon: ScanBarcode, match: ["/products"] },
  { label: "Food Log", href: "/foodlog", icon: NotebookText, match: ["/foodlog"] },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex w-56 flex-col border-r border-sidebar-border bg-sidebar">
      <div className="flex items-center gap-2 px-4 py-4">
        <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Leaf className="size-5" />
        </div>
        <div className="leading-tight">
          <p className="text-sm font-bold text-sidebar-foreground">NutriPlan</p>
          <p className="text-[10px] text-muted-foreground">Your Wellness Journey</p>
        </div>
      </div>

      <p className="px-4 pb-2 pt-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        Main Menu
      </p>

      <nav className="flex flex-1 flex-col gap-1 px-3">
        {NAV.map((item) => {
          const active = item.match.some((m) => pathname === m || pathname.startsWith(m + "/"))
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground hover:bg-sidebar-accent/60",
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <button className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-sidebar-accent/60">
          <div className="flex size-8 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
            YA
          </div>
          <div className="flex-1 leading-tight">
            <p className="text-xs font-semibold text-sidebar-foreground">Youssef Amir</p>
            <p className="text-[10px] text-muted-foreground">Premium Member</p>
          </div>
          <ChevronDown className="size-4 text-muted-foreground" />
        </button>
      </div>
    </aside>
  )
}
