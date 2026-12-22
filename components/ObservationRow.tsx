import { Magnitude } from "@/components/Magnitude"

export interface Observation {
  id: string
  objectName: string
  objectType: string | null
  constellation: string | null
  description?: string | null
  rating: number
  observedAt: string
}

export function ObservationRow({ observation: o }: { observation: Observation }) {
  const kind = [o.objectType, o.constellation && `in ${o.constellation}`].filter(Boolean).join(" ")
  return (
    <div className="flex items-start gap-6 border-t py-5">
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-xl leading-snug">{o.objectName}</h3>
        <p className="meta">
          <time dateTime={o.observedAt}>
            {new Date(o.observedAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
          </time>
          {kind && `, ${kind}`}
        </p>
        {o.description && <p className="mt-2 max-w-[68ch] whitespace-pre-wrap">{o.description}</p>}
      </div>
      <Magnitude rating={o.rating} className="mt-2 shrink-0" />
    </div>
  )
}
