import Link from "next/link"
import { StarMark } from "@/components/StarMark"

interface CommunityRowProps {
  community: {
    slug: string
    displayName: string
    description?: string | null
    memberCount?: number
    postCount?: number
  }
  /** "Joined", "Moderator" and the like. */
  note?: string
  showDescription?: boolean
}

export function CommunityRow({ community: c, note, showDescription }: CommunityRowProps) {
  return (
    <Link href={`/c/${c.slug}`} className="group flex items-center gap-4 border-t py-4">
      <span className="size-12 shrink-0 overflow-hidden rounded-md">
        <StarMark seed={c.slug} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-lg leading-snug transition-colors group-hover:text-mark">{c.displayName}</span>
        {showDescription && c.description && (
          <span className="block truncate text-muted-foreground">{c.description}</span>
        )}
        {c.memberCount !== undefined && (
          <span className="meta block">{c.memberCount} members, {c.postCount} posts</span>
        )}
      </span>
      {note && <span className="meta shrink-0">{note}</span>}
    </Link>
  )
}
