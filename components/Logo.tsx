import { cn } from "@/lib/utils"

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5 font-display text-xl tracking-tight", className)}>
      <svg viewBox="0 0 24 24" className="size-[22px] fill-mark" aria-hidden>
        <circle cx="6.5" cy="6.5" r="4.5" />
        <circle cx="17.5" cy="6.5" r="4.5" />
        <circle cx="6.5" cy="17.5" r="4.5" />
        <rect x="13" y="13" width="9" height="9" rx="1.5" />
      </svg>
      SpaceMonkey
    </span>
  )
}
