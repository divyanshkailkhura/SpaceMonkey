import type React from "react"
import Link from "next/link"
import { PersonAvatar } from "@/components/PersonAvatar"

interface PersonRowProps {
  person: { id: string; name: string | null; avatarUrl: string | null; bio?: string | null }
  meta?: string
  action?: React.ReactNode
  onNavigate?: () => void
}

export function PersonRow({ person, meta, action, onNavigate }: PersonRowProps) {
  return (
    <div className="flex items-center gap-4 border-t py-4">
      <Link href={`/profile/${person.id}`} onClick={onNavigate} className="group flex min-w-0 flex-1 items-center gap-4">
        <PersonAvatar person={person} className="size-12" />
        <span className="min-w-0">
          <span className="block truncate text-lg leading-snug transition-colors group-hover:text-mark">
            {person.name ?? "Unnamed observer"}
          </span>
          {person.bio && <span className="block truncate text-muted-foreground">{person.bio}</span>}
          {meta && <span className="meta block">{meta}</span>}
        </span>
      </Link>
      {action}
    </div>
  )
}
