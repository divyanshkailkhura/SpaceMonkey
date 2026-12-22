import { moonPath, moonPhase } from "@/lib/sky"

/** The Moon's disc as it is lit on `date`, seen from the northern hemisphere. */
export function MoonGlyph({ date, size = 20, className }: { date: Date; size?: number; className?: string }) {
  const { lit, name } = moonPhase(date)
  return (
    <svg
      viewBox="-11 -11 22 22"
      width={size}
      height={size}
      role="img"
      aria-label={`${name}, ${Math.round(lit * 100)}% lit`}
      className={className}
    >
      {/* The lit part is always the light one: white on ink by day, ink-coloured text on shadow by night. */}
      <circle r={10} className="fill-foreground dark:opacity-20" />
      <path d={moonPath(date)} className="fill-white" />
      <circle r={10} className="fill-none stroke-foreground dark:opacity-50" strokeWidth={0.8} />
    </svg>
  )
}
