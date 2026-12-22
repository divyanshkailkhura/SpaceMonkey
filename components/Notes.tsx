import type React from "react"
import { cn } from "@/lib/utils"

/** Empty and error states: one plain sentence and, when there is one, the way out. */
export function EmptyNote({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-4 border-t py-10">
      <p className="max-w-[46ch] text-lg text-muted-foreground">{children}</p>
      {action}
    </div>
  )
}

export function LoadingRows({ rows = 4, className }: { rows?: number; className?: string }) {
  return (
    <div role="status" aria-label="Loading" className={cn("divide-y border-t", className)}>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex gap-4 py-5">
          <div className="size-10 animate-pulse rounded-md bg-muted" />
          <div className="flex-1 space-y-3">
            <div className="h-5 w-2/5 animate-pulse rounded-sm bg-muted" />
            <div className="h-4 w-4/5 animate-pulse rounded-sm bg-muted" />
          </div>
        </div>
      ))}
    </div>
  )
}
