"use client"

import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { useSession } from "next-auth/react"
import { PenSquare, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { EmptyNote } from "@/components/Notes"
import { CreateCommunityDialog } from "@/components/community/CreateCommunityDialog"
import { CreatePostDialog } from "@/components/community/CreatePostDialog"
import { FeedSidebar } from "@/components/community/FeedSidebar"
import { PostList } from "@/components/community/PostList"
import { usePostFeed } from "@/hooks/usePostFeed"
import { usePageTitle } from "@/lib/page-title"

function feedUrl(tab: string, search: string) {
  if (tab === "following") return "/api/posts/following"
  const params = new URLSearchParams({ sort: tab })
  if (search) params.set("search", search)
  return `/api/posts?${params}`
}

function Community() {
  usePageTitle("Community - SpaceMonkey")
  const { data: session } = useSession()
  const linkedSearch = useSearchParams().get("search") ?? ""
  const [tab, setTab] = useState("popular")
  const [query, setQuery] = useState(linkedSearch)
  const [search, setSearch] = useState(linkedSearch)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [createCommOpen, setCreateCommOpen] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setSearch(query.trim()), 300)
    return () => clearTimeout(timer)
  }, [query])

  const feed = usePostFeed(feedUrl(tab, search))
  const { reload } = feed
  useEffect(() => {
    reload()
  }, [reload])

  const searchFor = (text: string) => {
    setQuery(text)
    setSearch(text)
    if (tab === "following") setTab("popular")
    window.scrollTo({ top: 0 })
  }

  return (
    <div className="page">
      <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
        <h1>Notes from other observers</h1>
        <Button size="lg" disabled={!session} onClick={() => setIsCreateOpen(true)}>
          <PenSquare /> Write a post
        </Button>
      </div>

      <div className="grid gap-x-16 gap-y-16 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div>
          <div className="flex flex-col-reverse gap-x-8 gap-y-4 border-b sm:flex-row sm:items-end">
            <Tabs value={tab} onValueChange={setTab} className="flex-1">
              <TabsList className="border-b-0">
                <TabsTrigger value="popular">Popular</TabsTrigger>
                <TabsTrigger value="recent">Recent</TabsTrigger>
                <TabsTrigger value="following">Following</TabsTrigger>
              </TabsList>
            </Tabs>
            {tab !== "following" && (
              <div className="relative sm:mb-2 sm:w-64">
                <Search className="absolute top-3 left-3 size-5 text-muted-foreground" aria-hidden />
                <Input
                  type="search"
                  aria-label="Search posts"
                  placeholder="Search posts"
                  className="pl-10"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
            )}
          </div>

          <div className="[&_article:first-child]:border-t-0">
            <PostList
              feed={feed}
              onTagClick={searchFor}
              empty={
                <EmptyNote
                  action={search && tab !== "following" ? (
                    <Button variant="outline" onClick={() => searchFor("")}>Clear the search</Button>
                  ) : undefined}
                >
                  {tab === "following"
                    ? "Posts by the people you follow will appear here."
                    : search ? `No post mentions “${search}”.` : "No posts yet. Write the first one."}
                </EmptyNote>
              }
            />
          </div>
        </div>

        <FeedSidebar onTagClick={searchFor} onCreateCommunity={() => setCreateCommOpen(true)} />
      </div>

      <CreatePostDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} onPostCreated={reload} />
      <CreateCommunityDialog open={createCommOpen} onOpenChange={setCreateCommOpen} onCreated={() => {}} />
    </div>
  )
}

export default function CommunityPage() {
  return (
    <Suspense>
      <Community />
    </Suspense>
  )
}
