"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { DEFAULT_LOCATION } from "@/constants"
import { MoonGlyph } from "@/components/MoonGlyph"
import { readSavedLocation } from "@/lib/observer"
import { moonPhase, nightAt, type Night } from "@/lib/sky"
import type { ObserverLocation } from "@/types"

const W = 1200
const H = 260
/** Room above the highest curve, in degrees of altitude. */
const TOP_ALTITUDE = 95

const clock = (date: Date | null) =>
  date ? date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : null

/** The colour of the sky at the horizon for a Sun this many degrees up. */
function skyColour(sun: number) {
  const stops: [number, number[]][] = [
    [-18, [10, 13, 20]], [-12, [18, 27, 46]], [-6, [52, 76, 110]], [-0.8, [226, 160, 120]], [6, [190, 212, 226]],
  ]
  if (sun <= stops[0][0]) return `rgb(${stops[0][1]})`
  for (let i = 1; i < stops.length; i++) {
    const [a, from] = stops[i - 1]
    const [b, to] = stops[i]
    if (sun <= b) {
      const t = (sun - a) / (b - a)
      return `rgb(${from.map((c, j) => Math.round(c + (to[j] - c) * t))})`
    }
  }
  return `rgb(${stops[stops.length - 1][1]})`
}

function darkSentence({ darkFrom, darkUntil, sunset, sunrise }: Night) {
  if (darkFrom && darkUntil) return `Fully dark from ${clock(darkFrom)} to ${clock(darkUntil)}.`
  if (sunset && sunrise) return `Twilight lasts all night, from ${clock(sunset)} to ${clock(sunrise)}.`
  const sunUp = (sunset === null || sunrise === null) && !darkFrom && !darkUntil
  return sunUp ? "The Sun does not set tonight." : "Dark around the clock today."
}

/** Tonight at the observer's place: the sky's colour hour by hour, with the Moon's path across it. */
export function TonightStrip() {
  const [now, setNow] = useState<Date | null>(null)
  const [place, setPlace] = useState<ObserverLocation>(DEFAULT_LOCATION)

  useEffect(() => {
    setPlace(readSavedLocation() ?? DEFAULT_LOCATION)
    setNow(new Date())
    const timer = setInterval(() => setNow(new Date()), 60_000)
    return () => clearInterval(timer)
  }, [])

  const night = useMemo(() => (now ? nightAt(now, place.latitude, place.longitude) : null), [now, place])
  // Solar time at the place against this device's clock; summer time can add an hour.
  const farFromHere = now ? Math.abs(place.longitude / 15 + now.getTimezoneOffset() / 60) > 2.5 : false
  const placeName = place.name.split(",")[0] || "your place"

  if (!now || !night) {
    return (
      <div aria-hidden className="space-y-8">
        <h1 className="invisible">Tonight</h1>
        <div className="h-[260px] animate-pulse rounded-lg bg-muted" />
      </div>
    )
  }

  const { points } = night
  // From a little before sunset to a little after sunrise; the whole day when the Sun never crosses.
  const margin = 90 * 60_000
  const from = night.sunset ? night.sunset.getTime() - margin : points[0].time.getTime()
  const to = night.sunrise ? night.sunrise.getTime() + margin : points[points.length - 1].time.getTime()
  const shown = points.filter((p) => p.time.getTime() >= from - 600_000 && p.time.getTime() <= to + 600_000)
  const x = (t: number) => ((t - from) / (to - from)) * W
  const y = (altitude: number) => H - (altitude / TOP_ALTITUDE) * H

  const moonPath = shown.map((p, i) => `${i ? "L" : "M"}${x(p.time.getTime()).toFixed(1)} ${y(p.moon).toFixed(1)}`).join("")
  const highest = shown.reduce((best, p) => (p.moon > best.moon ? p : best), shown[0])
  const moonUp = highest.moon > 3
  const phase = moonPhase(highest.time)
  const nowShare = (now.getTime() - from) / (to - from)

  const hours: number[] = []
  const firstHour = new Date(from)
  firstHour.setMinutes(0, 0, 0)
  for (let t = firstHour.getTime() + 3_600_000; t < to; t += 3_600_000) hours.push(t)

  return (
    <section aria-labelledby="tonight-h">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div>
          <h1 id="tonight-h">Tonight over {placeName}</h1>
          <p className="mt-4 text-lg text-muted-foreground">
            {darkSentence(night)} {phase.name}, {Math.round(phase.lit * 100)}% lit
            {moonUp ? `, highest at ${clock(highest.time)}.` : ", below the horizon all night."}
            {farFromHere && " Times are on your own clock."}
          </p>
        </div>
        <Link href="/map" className="flex min-h-11 items-center">
          <span className="ink-link">Change the place on the map</span>
        </Link>
      </div>

      <div className="relative h-[200px] overflow-hidden rounded-lg text-white sm:h-[260px]">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
          <defs>
            <linearGradient id="night-sky">
              {shown.map((p) => (
                <stop key={p.time.getTime()} offset={Math.min(1, Math.max(0, x(p.time.getTime()) / W))} stopColor={skyColour(p.sun)} />
              ))}
            </linearGradient>
          </defs>
          <rect width={W} height={H} fill="url(#night-sky)" />
          {[30, 60].map((altitude) => (
            <line key={altitude} x1={0} x2={W} y1={y(altitude)} y2={y(altitude)} stroke="white" strokeOpacity={0.16} vectorEffect="non-scaling-stroke" />
          ))}
          <path d={moonPath} fill="none" stroke="white" strokeOpacity={0.75} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
        </svg>
        {moonUp && (
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0a0d14]"
            style={{ left: `${(x(highest.time.getTime()) / W) * 100}%`, top: `${(y(highest.moon) / H) * 100}%` }}
          >
            <MoonGlyph date={highest.time} size={36} />
          </div>
        )}
        {nowShare > 0 && nowShare < 1 && (
          <div className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-[#ff4fa0]" style={{ left: `${nowShare * 100}%` }}>
            <span className="absolute top-3 left-2 text-sm whitespace-nowrap">Now, {clock(now)}</span>
          </div>
        )}
      </div>
      <div aria-hidden className="meta relative mt-2 h-6">
        {hours.map((t, i) => {
          const share = x(t) / W
          if (share < 0.02 || share > 0.97) return null
          return (
            <span
              key={t}
              className={i % 3 === 0 ? "absolute -translate-x-1/2" : "absolute hidden -translate-x-1/2 lg:block"}
              style={{ left: `${share * 100}%` }}
            >
              {new Date(t).toLocaleTimeString([], { hour: "numeric" })}
            </span>
          )
        })}
      </div>
    </section>
  )
}
