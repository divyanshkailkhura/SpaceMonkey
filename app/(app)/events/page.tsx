"use client"

import { Suspense, useEffect, useMemo, useState } from "react"
import { useSearchParams } from "next/navigation"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { EmptyNote, LoadingRows } from "@/components/Notes"
import { MoonGlyph } from "@/components/MoonGlyph"
import { api } from "@/lib/api"
import { dayKey, eventDate, eventDay, EVENT_TYPES, type SkyEvent } from "@/lib/events"
import { usePageTitle } from "@/lib/page-title"
import { cn } from "@/lib/utils"

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

/** Every day of the month at noon, with the blanks before the first so weeks start on Monday. */
function monthDays(month: Date) {
  const year = month.getFullYear()
  const index = month.getMonth()
  const blanks = (new Date(year, index, 1).getDay() + 6) % 7
  const count = new Date(year, index + 1, 0).getDate()
  return { blanks, days: Array.from({ length: count }, (_, i) => new Date(year, index, i + 1, 12)) }
}

function EventEntry({ event }: { event: SkyEvent }) {
  const date = eventDate(event)
  const type = EVENT_TYPES[event.eventType]
  return (
    <article className="grid gap-x-8 gap-y-2 border-t py-6 sm:grid-cols-[132px_minmax(0,1fr)]">
      <div>
        <time dateTime={eventDay(event)} className="font-display text-2xl tracking-tight">
          {date.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
        </time>
        <p className="meta">{date.toLocaleDateString("en-US", { weekday: "long" })}, {event.time}</p>
      </div>
      <div>
        <h3 className="text-2xl leading-tight">{event.title}</h3>
        {event.description && <p className="mt-2 max-w-[60ch] whitespace-pre-wrap">{event.description}</p>}
        {type && <p className="meta mt-2">{type}</p>}
      </div>
    </article>
  )
}

function Events() {
  usePageTitle("Events - SpaceMonkey")
  const linkedDay = useSearchParams().get("day")
  const validDay = linkedDay && /^\d{4}-\d{2}-\d{2}$/.test(linkedDay) ? linkedDay : null
  const [events, setEvents] = useState<SkyEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)
  const [selectedDay, setSelectedDay] = useState<string | null>(validDay)
  const [month, setMonth] = useState<Date>(() => {
    const day = validDay ? new Date(`${validDay}T12:00:00`) : new Date()
    return new Date(day.getFullYear(), day.getMonth(), 1)
  })

  useEffect(() => {
    api.get<SkyEvent[]>("/api/events").then(setEvents).catch(() => setFailed(true)).finally(() => setLoading(false))
  }, [])

  const byDay = useMemo(() => {
    const map = new Map<string, SkyEvent[]>()
    for (const event of events) map.set(eventDay(event), [...(map.get(eventDay(event)) ?? []), event])
    return map
  }, [events])

  const { blanks, days } = useMemo(() => monthDays(month), [month])
  const today = dayKey(new Date())
  const shown = selectedDay ? byDay.get(selectedDay) ?? [] : days.flatMap((day) => byDay.get(dayKey(day)) ?? [])

  const turn = (by: number) => {
    setMonth((m) => new Date(m.getFullYear(), m.getMonth() + by, 1))
    setSelectedDay(null)
  }

  return (
    <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,520px)_minmax(0,1fr)]">
      <section aria-label="Calendar" className="lg:sticky lg:top-24 lg:self-start">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-3xl" aria-live="polite">
            {month.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
          </h2>
          <div className="flex">
            <Button variant="ghost" size="icon" aria-label="Previous month" onClick={() => turn(-1)}><ChevronLeft className="size-5" /></Button>
            <Button variant="ghost" size="icon" aria-label="Next month" onClick={() => turn(1)}><ChevronRight className="size-5" /></Button>
          </div>
        </div>
        <div className="grid grid-cols-7 border-t pt-3">
          {WEEKDAYS.map((name) => <span key={name} className="meta pb-2 text-center">{name}</span>)}
          {Array.from({ length: blanks }, (_, i) => <span key={`blank-${i}`} />)}
          {days.map((day) => {
            const key = dayKey(day)
            const count = byDay.get(key)?.length ?? 0
            const selected = selectedDay === key
            return (
              <button
                key={key}
                type="button"
                aria-pressed={selected}
                aria-label={`${day.toLocaleDateString("en-US", { month: "long", day: "numeric" })}, ${count} ${count === 1 ? "event" : "events"}`}
                onClick={() => setSelectedDay(selected ? null : key)}
                className={cn(
                  "flex h-[74px] flex-col items-center justify-center gap-1.5 rounded-md transition-colors hover:bg-muted sm:h-[84px]",
                  selected && "bg-accent inset-ring-2 inset-ring-mark hover:bg-accent"
                )}
              >
                <MoonGlyph date={day} size={26} />
                <span className={cn("flex items-center gap-1 text-sm tabular-nums", key === today && "font-medium text-mark")}>
                  {day.getDate()}
                  {count > 0 && <span className="size-1.5 rounded-full bg-mark" />}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      <section aria-labelledby="events-list-h">
        <div className="mb-4 flex min-h-11 flex-wrap items-center justify-between gap-3">
          <h2 id="events-list-h" className="text-3xl">
            {selectedDay
              ? new Date(`${selectedDay}T12:00:00`).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })
              : "Events this month"}
          </h2>
          {selectedDay && <Button variant="ghost" size="sm" onClick={() => setSelectedDay(null)}>Show the whole month</Button>}
        </div>
        {loading ? (
          <LoadingRows />
        ) : failed ? (
          <EmptyNote>The events did not load. Reload the page to try again.</EmptyNote>
        ) : shown.length === 0 ? (
          <EmptyNote>{selectedDay ? "Nothing is listed for this day." : "Nothing is listed for this month."}</EmptyNote>
        ) : (
          shown.map((event) => <EventEntry key={event.id} event={event} />)
        )}
      </section>
    </div>
  )
}

export default function EventsPage() {
  // The calendar depends on the visitor's date and time zone, which the prerendered page cannot know.
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  return (
    <div className="page">
      <h1>Sky events by the Moon</h1>
      <p className="mt-4 mb-12 max-w-[60ch] text-lg text-muted-foreground">
        A bright Moon hides faint things. Each day shows its Moon, and a dot marks a day with an event.
      </p>
      {mounted ? (
        <Suspense>
          <Events />
        </Suspense>
      ) : (
        <LoadingRows />
      )}
    </div>
  )
}
