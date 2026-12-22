import { cn } from "@/lib/utils"

type Random = () => number

interface Star {
  x: number
  y: number
  r: number
}

function randomFrom(seed: string): Random {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619)
  return () => {
    h = (h + 0x6d2b79f5) | 0
    let t = Math.imul(h ^ (h >>> 15), 1 | h)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * A constellation inside a `size` square at (x, y): stars kept apart, each joined to the nearest one
 * already placed, so figures branch and turn back the way real ones do.
 */
function figure(random: Random, count: number, x: number, y: number, size: number) {
  const stars: Star[] = []
  const links: [Star, Star][] = []
  for (let tries = 0; stars.length < count && tries < 200; tries++) {
    const star = {
      x: x + size * (0.12 + random() * 0.76),
      y: y + size * (0.12 + random() * 0.76),
      r: size * (0.022 + random() ** 2 * 0.032),
    }
    const near = [...stars].sort((a, b) => Math.hypot(a.x - star.x, a.y - star.y) - Math.hypot(b.x - star.x, b.y - star.y))[0]
    if (near && Math.hypot(near.x - star.x, near.y - star.y) < size * 0.2) continue
    if (near) links.push([near, star])
    stars.push(star)
  }
  return { stars, links }
}

function Figure({ stars, links, stroke }: ReturnType<typeof figure> & { stroke: number }) {
  const brightest = stars.reduce((best, s) => (s.r > best.r ? s : best), stars[0])
  return (
    <>
      <path
        d={links.map(([a, b]) => `M${a.x.toFixed(1)} ${a.y.toFixed(1)}L${b.x.toFixed(1)} ${b.y.toFixed(1)}`).join("")}
        stroke="currentColor"
        strokeWidth={stroke}
        opacity={0.45}
      />
      {stars.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s === brightest ? s.r * 1.3 : s.r} className={s === brightest ? "fill-mark" : "fill-current"} />
      ))}
    </>
  )
}

/** A small constellation of its own for every person and community without a picture. The same seed always draws the same one. */
export function StarMark({ seed, className }: { seed: string; className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden className={cn("size-full bg-card text-foreground", className)}>
      <Figure {...figure(randomFrom(seed), 5, 0, 0, 40)} stroke={0.7} />
    </svg>
  )
}

const FIELD_HEIGHT = 40

/** The same idea as a page of an atlas: a wide field with its grid, faint stars and several figures. */
export function StarField({ seed, width = 250, className }: { seed: string; width?: number; className?: string }) {
  const random = randomFrom(seed)
  const faint = Array.from({ length: width }, () => ({
    x: random() * width,
    y: random() * FIELD_HEIGHT,
    r: 0.1 + random() ** 3 * 0.35,
  }))
  const pitch = 42
  const figures = Array.from({ length: Math.floor(width / pitch) }, (_, i) =>
    figure(random, 5 + Math.floor(random() * 4), i * pitch + random() * 6, 3 + random() * 4, 32)
  )
  // Declination circles around a pole below the picture, and the hour lines that meet there.
  const pole = { x: width * (0.25 + random() * 0.5), y: 130 }
  return (
    <svg
      viewBox={`0 0 ${width} ${FIELD_HEIGHT}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      className={cn("size-full bg-card text-foreground", className)}
    >
      <g fill="none" stroke="currentColor" strokeWidth={0.15} opacity={0.35}>
        {[100, 116, 132, 148, 164].map((r) => <circle key={r} cx={pole.x} cy={pole.y} r={r} />)}
        {Array.from({ length: 13 }, (_, i) => {
          const angle = ((i - 6) * 9 * Math.PI) / 180
          return <line key={i} x1={pole.x} y1={pole.y} x2={pole.x + Math.sin(angle) * 260} y2={pole.y - Math.cos(angle) * 260} />
        })}
      </g>
      {faint.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} className="fill-current" opacity={0.7} />)}
      {figures.map((f, i) => <Figure key={i} {...f} stroke={0.25} />)}
    </svg>
  )
}
