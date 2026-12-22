export interface SkyEvent {
  id: string
  /** Midnight UTC of the event's day, so it is read in UTC everywhere. */
  date: string
  time: string
  title: string
  description: string
  eventType: string
}

export const eventDay = (event: SkyEvent) => event.date.slice(0, 10)

export const dayKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`

/** The event's calendar day at local noon: safe to format, compare and draw a Moon for. */
export const eventDate = (event: SkyEvent) => new Date(`${eventDay(event)}T12:00:00`)

export const EVENT_TYPES: Record<string, string> = {
  METEOR: "Meteor shower",
  ECLIPSE: "Eclipse",
  PLANETARY: "Planets",
  LUNAR: "Moon",
  SOLAR: "Sun",
}
