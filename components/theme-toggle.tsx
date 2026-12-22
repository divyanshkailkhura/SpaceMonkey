"use client"

import { useEffect, useState } from "react"
import { Flashlight, Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { cn } from "@/lib/utils"

const THEMES = [
  { value: "light", label: "Day", icon: Sun },
  { value: "dark", label: "Night", icon: Moon },
  { value: "red", label: "Red light", icon: Flashlight },
] as const

/** Day, night, or red light, which keeps eyes adapted to the dark at the telescope. */
export function ThemeToggle({ showLabels = false }: { showLabels?: boolean }) {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  return (
    <div role="group" aria-label="Screen light" className="flex rounded-md bg-muted p-0.5">
      {THEMES.map(({ value, label, icon: Icon }) => {
        const active = mounted && theme === value
        return (
          <button
            key={value}
            type="button"
            title={label}
            aria-label={label}
            aria-pressed={active}
            onClick={() => setTheme(value)}
            className={cn(
              "flex h-10 min-w-10 flex-1 items-center justify-center gap-2 rounded-sm px-2.5 text-sm text-muted-foreground transition-colors hover:text-foreground",
              active && "bg-background text-foreground"
            )}
          >
            <Icon className="size-4" aria-hidden />
            {showLabels && label}
          </button>
        )
      })}
    </div>
  )
}
