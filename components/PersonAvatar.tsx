import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { StarMark } from "@/components/StarMark"
import { cn } from "@/lib/utils"

interface PersonAvatarProps {
  person: { id: string; name: string | null; avatarUrl: string | null }
  className?: string
}

export function PersonAvatar({ person, className }: PersonAvatarProps) {
  return (
    <Avatar className={cn("size-10 rounded-md", className)}>
      {person.avatarUrl && <AvatarImage src={person.avatarUrl} alt="" className="object-cover" />}
      <AvatarFallback className="rounded-md">
        <StarMark seed={person.id} />
      </AvatarFallback>
    </Avatar>
  )
}
