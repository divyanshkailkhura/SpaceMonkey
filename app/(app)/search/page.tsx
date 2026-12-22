"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { EmptyNote, LoadingRows } from "@/components/Notes"
import { StarField } from "@/components/StarMark"
import { CommunityRow } from "@/components/community/CommunityRow"
import { FollowButton } from "@/components/community/FollowButton"
import { PersonRow } from "@/components/community/PersonRow"
import { api } from "@/lib/api"
import { usePageTitle } from "@/lib/page-title"
import type { StatsData, TopUser } from "@/lib/shared-types"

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
  followingCount: number
  isFollowing: boolean
}

export default function DiscoverPage() {
  usePageTitle("Discover - SpaceMonkey")
  const [query, setQuery] = useState("")
  const [tab, setTab] = useState("communities")
  const [communities, setCommunities] = useState<CommunityResult[]>([])
  const [users, setUsers] = useState<UserResult[]>([])
  const [loading, setLoading] = useState(false)
  const [popular, setPopular] = useState<CommunityResult[] | null>(null)
  const [topUsers, setTopUsers] = useState<TopUser[]>([])
  const [stats, setStats] = useState<StatsData | null>(null)

  const term = query.trim()

  useEffect(() => {
    if (!term) return
    let stale = false
    setLoading(true)
    const timer = setTimeout(async () => {
      const q = encodeURIComponent(term)
      const [found, people] = await Promise.all([
        api.get<CommunityResult[]>(`/api/communities?search=${q}`).catch(() => []),
        api.get<UserResult[]>(`/api/users/search?q=${q}&limit=50`).catch(() => []),
      ])
      if (stale) return
      setCommunities(found)
      setUsers(people)
      setLoading(false)
    }, 300)
    return () => {
      stale = true
      clearTimeout(timer)
    }
  }, [term])

  useEffect(() => {
    api.get<CommunityResult[]>("/api/communities").then(setPopular).catch(() => setPopular([]))
    api.get<TopUser[]>("/api/users/top").then(setTopUsers).catch(() => {})
    api.get<StatsData>("/api/stats").then(setStats).catch(() => {})
  }, [])

  return (
    <div className="page">
      <h1>Find your people under the sky</h1>
      <div className="relative mt-10 mb-16">
        <Search className="absolute top-1/2 left-0 size-7 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          type="search"
          aria-label="Search communities and people"
          placeholder="Search communities and people"
          className="h-20 rounded-none border-0 border-b border-foreground pl-12 font-display text-2xl tracking-tight focus-visible:ring-0 focus-visible:border-mark sm:text-4xl"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {term ? (
        <div>
          <Tabs value={tab} onValueChange={setTab} className="mb-2">
            <TabsList>
              <TabsTrigger value="communities">Communities{!loading && ` ${communities.length}`}</TabsTrigger>
              <TabsTrigger value="users">People{!loading && ` ${users.length}`}</TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="[&>*:first-child]:border-t-0">
            {loading ? (
              <LoadingRows />
            ) : tab === "communities" ? (
              communities.length === 0
                ? <EmptyNote>No community matches “{term}”.</EmptyNote>
                : communities.map((c) => <CommunityRow key={c.id} community={c} note={c.joined ? "Joined" : undefined} showDescription />)
            ) : users.length === 0 ? (
              <EmptyNote>Nobody matches “{term}”.</EmptyNote>
            ) : (
              users.map((u) => (
                <PersonRow
                  key={u.id}
                  person={u}
                  meta={`${u.postCount} posts, ${u.followerCount} followers`}
                  action={<FollowButton userId={u.id} initialFollowing={u.isFollowing} />}
                />
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-20">
          <section aria-labelledby="popular-h">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <h2 id="popular-h" className="text-4xl">Communities</h2>
              {stats && <p className="meta">{stats.members.toLocaleString("en-US")} members, {stats.posts.toLocaleString("en-US")} posts</p>}
            </div>
            {popular === null ? (
              <LoadingRows />
            ) : (
              <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                {popular.slice(0, 9).map((c) => (
                  <Link key={c.id} href={`/c/${c.slug}`} className="group">
                    <span className="block h-44 overflow-hidden rounded-lg">
                      <StarField seed={c.slug} width={84} className="transition-transform duration-300 group-hover:scale-[1.03]" />
                    </span>
                    <span className="mt-4 block font-display text-2xl tracking-tight transition-colors group-hover:text-mark">{c.displayName}</span>
                    <span className="meta block">{c.memberCount} members, {c.postCount} posts{c.joined && ", joined"}</span>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {topUsers.length > 0 && (
            <section aria-labelledby="active-h">
              <h2 id="active-h" className="mb-6 text-4xl">Most active observers</h2>
              <div className="grid gap-x-16 md:grid-cols-2">
                {topUsers.map((u) => (
                  <PersonRow
                    key={u.id}
                    person={u}
                    meta={`${u._count.posts} posts`}
                    action={<FollowButton userId={u.id} initialFollowing={false} />}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  )
}
