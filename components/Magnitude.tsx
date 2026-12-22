import { cn } from "@/lib/utils"

/** A rating out of five, drawn as a chart draws star brightness: brighter is larger. */
export function Magnitude({ rating, className }: { rating: number; className?: string }) {
  return (
    <span role="img" aria-label={`Rated ${rating} out of 5`} className={cn("flex items-center gap-1.5", className)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className={cn("rounded-full", n <= rating ? "bg-foreground" : "bg-border")}
          style={{ width: 3 + n * 2, height: 3 + n * 2 }}
        />
      ))}
    </span>
  )
}
