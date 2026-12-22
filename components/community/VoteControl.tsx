import { ArrowDown, ArrowUp } from "lucide-react"
import { cn } from "@/lib/utils"

interface VoteControlProps {
  score: number
  userVote: string | null
  onVote: (type: "UP" | "DOWN") => void
  disabled?: boolean
  className?: string
}

const ARROWS = { UP: ArrowUp, DOWN: ArrowDown }

export function VoteControl({ score, userVote, onVote, disabled, className }: VoteControlProps) {
  const arrow = (type: "UP" | "DOWN") => {
    const Icon = ARROWS[type]
    return (
      <button
        type="button"
        onClick={() => onVote(type)}
        disabled={disabled}
        aria-label={type === "UP" ? "Vote up" : "Vote down"}
        aria-pressed={userVote === type}
        title={disabled ? "Sign in to vote" : undefined}
        className={cn(
          "grid size-11 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:cursor-default disabled:hover:bg-transparent disabled:hover:text-muted-foreground",
          userVote === type && "text-mark hover:text-mark"
        )}
      >
        <Icon className="size-5" strokeWidth={userVote === type ? 2.75 : 1.75} aria-hidden />
      </button>
    )
  }
  return (
    <div className={cn("flex items-center", className)}>
      {arrow("UP")}
      <span className="min-w-8 text-center font-display text-xl tabular-nums">{score}</span>
      {arrow("DOWN")}
    </div>
  )
}
