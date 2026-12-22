"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { useRouter } from "next/navigation"
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "@/components/ui/command"
import { PersonAvatar } from "@/components/PersonAvatar"
import { StarMark } from "@/components/StarMark"

interface CommunityResult {
  id: string
  slug: string
  displayName: string
  description: string | null
  memberCount: number
  postCount: number
  joined: boolean
}

interface UserResult {
  id: string
  name: string | null
  avatarUrl: string | null
  bio: string | null
  postCount: number
  followerCount: number
  isFollowing: boolean
}

export function CommandSearch() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [communities, setCommunities] = useState<CommunityResult[]>([])
  const [users, setUsers] = useState<UserResult[]>([])
  const [loading, setLoading] = useState(false)
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  const search = useCallback(async (q: string) => {
    if (!q.trim()) {
      setCommunities([])
      setUsers([])
      return
    }
    setLoading(true)
    try {
      const [commRes, userRes] = await Promise.all([
        fetch(`/api/communities?search=${encodeURIComponent(q.trim())}`),
        fetch(`/api/users/search?q=${encodeURIComponent(q.trim())}&limit=8`),
      ])
      const [commJson, userJson] = await Promise.all([
        commRes.ok ? commRes.json() : { data: [] },
        userRes.ok ? userRes.json() : { data: [] },
      ])
      setCommunities(commJson.data ?? [])
      setUsers(userJson.data ?? [])
    } catch {
      setCommunities([])
      setUsers([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => search(query), 300)
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [query, search])

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault()
        setOpen((prev) => !prev)
      }
    }
    document.addEventListener("keydown", down)
    return () => document.removeEventListener("keydown", down)
  }, [])

  const hasCommunities = communities.length > 0
  const hasUsers = users.length > 0
  const isEmpty = !loading && query.trim() && !hasCommunities && !hasUsers

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput
        placeholder="Search communities and people"
        value={query}
        onValueChange={setQuery}
      />
      <CommandList>
        {isEmpty && <CommandEmpty>Nothing matches “{query}”.</CommandEmpty>}
        {!query.trim() && (
          <CommandEmpty>Type a name to find communities and people.</CommandEmpty>
        )}
        {loading && !hasCommunities && !hasUsers && (
          <CommandEmpty>Searching…</CommandEmpty>
        )}

        {hasCommunities && (
          <CommandGroup heading="Communities">
            {communities.map((c) => (
              <CommandItem
                key={c.id}
                value={`community-${c.slug}`}
                onSelect={() => {
                  setOpen(false)
                  router.push(`/c/${c.slug}`)
                }}
              >
                <span className="size-9 shrink-0 overflow-hidden rounded-sm"><StarMark seed={c.slug} /></span>
                <div className="flex flex-col min-w-0">
                  <span className="text-base">{c.displayName}</span>
                  <span className="text-sm text-muted-foreground">
                    {c.memberCount} members, {c.postCount} posts
                    {c.joined && ", joined"}
                  </span>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        {hasUsers && (
          <CommandGroup heading="People">
            {users.map((u) => (
              <CommandItem
                key={u.id}
                value={`user-${u.name ?? u.id}`}
                onSelect={() => {
                  setOpen(false)
                  router.push(`/profile/${u.id}`)
                }}
              >
                <PersonAvatar person={u} className="size-9 rounded-sm" />
                <div className="flex flex-col min-w-0">
                  <span className="text-base">{u.name}</span>
                  <span className="text-sm text-muted-foreground">
                    {u.postCount} posts, {u.followerCount} followers
                    {u.isFollowing && ", following"}
                  </span>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </CommandDialog>
  )
}
