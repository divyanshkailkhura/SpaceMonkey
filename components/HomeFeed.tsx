"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { PenSquare } from "lucide-react"
import { Button } from "@/components/ui/button"
import { EmptyNote } from "@/components/Notes"
import { MoonGlyph } from "@/components/MoonGlyph"
import { ObservationRow, type Observation } from "@/components/ObservationRow"
import { TonightStrip } from "@/components/TonightStrip"
import { CreatePostDialog } from "@/components/community/CreatePostDialog"
import { PostList } from "@/components/community/PostList"
import { usePostFeed } from "@/hooks/usePostFeed"
import { api } from "@/lib/api"
import { dayKey, eventDate, eventDay, type SkyEvent } from "@/lib/events"
import { usePageTitle } from "@/lib/page-title"

export function HomeFeed() {
  usePageTitle("Tonight - SpaceMonkey")
  const router = useRouter()
  const feed = usePostFeed("/api/posts/following")
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [observations, setObservations] = useState<Observation[] | null>(null)
  const [events, setEvents] = useState<SkyEvent[] | null>(null)

  const { reload } = feed
  useEffect(() => {
    reload()
  }, [reload])

  useEffect(() => {
    api.get<Observation[]>("/api/observations?limit=3").then(setObservations).catch(() => setObservations([]))
    api.get<SkyEvent[]>("/api/events")
      .then((all) => setEvents(all.filter((e) => eventDay(e) >= dayKey(new Date())).slice(0, 4)))
      .catch(() => setEvents([]))
  }, [])

  return (
    <div className="page">
      <TonightStrip />

      <div className="mt-20 grid gap-x-16 gap-y-16 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section aria-labelledby="following-h">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h2 id="following-h" className="text-4xl">From people you follow</h2>
            <Button onClick={() => setIsCreateOpen(true)}>
              <PenSquare /> Write a post
            </Button>
          </div>
          <PostList
            feed={feed}
            onTagClick={(tag) => router.push(`/community?search=${encodeURIComponent(tag)}`)}
            empty={
              <EmptyNote action={<Button asChild variant="outline"><Link href="/search">Find people to follow</Link></Button>}>
                Nothing here yet. Posts by the people you follow will appear on this page.
              </EmptyNote>
            }
          />
        </section>

        <aside className="space-y-14">
          <section aria-labelledby="next-h">
            <h2 id="next-h" className="mb-4 text-2xl">Next events</h2>
            {events?.map((event) => {
              const date = eventDate(event)
              return (
                <Link
                  key={event.id}
                  href={`/events?day=${eventDay(event)}`}
                  className="group flex items-center gap-4 border-t py-4"
                >
                  <MoonGlyph date={date} size={28} className="shrink-0" />
                  <span className="min-w-0">
                    <span className="block text-lg leading-snug transition-colors group-hover:text-mark">{event.title}</span>
                    <span className="meta block">
                      {date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}, {event.time}
                    </span>
                  </span>
                </Link>
              )
            })}
            {events?.length === 0 && <p className="border-t py-5 text-muted-foreground">No events are scheduled.</p>}
          </section>

          <section aria-labelledby="logs-h">
            <div className="mb-2 flex items-center justify-between gap-3">
              <h2 id="logs-h" className="text-2xl">Your last logs</h2>
              <Link href="/profile" className="flex min-h-11 items-center"><span className="ink-link">Open your log</span></Link>
            </div>
            {observations?.map((o) => <ObservationRow key={o.id} observation={{ ...o, description: null }} />)}
            {observations?.length === 0 && (
              <p className="border-t py-5 text-muted-foreground">You have not logged an observation yet.</p>
            )}
          </section>
        </aside>
      </div>

      <CreatePostDialog open={isCreateOpen} onOpenChange={setIsCreateOpen} onPostCreated={reload} />
    </div>
  )
}
