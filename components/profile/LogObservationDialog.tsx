"use client"

import type React from "react"
import { useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { api } from "@/lib/api"
import { cn } from "@/lib/utils"

const BLANK = { objectName: "", objectType: "", constellation: "", description: "", rating: 3 }

export function LogObservationDialog({ onLogged }: { onLogged: () => void }) {
  const [open, setOpen] = useState(false)
  const [entry, setEntry] = useState(BLANK)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const edit = (change: Partial<typeof BLANK>) => setEntry((prev) => ({ ...prev, ...change }))

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!entry.objectName.trim()) return
    setSaving(true)
    setError(null)
    try {
      await api.post("/api/observations", {
        objectName: entry.objectName,
        objectType: entry.objectType || null,
        constellation: entry.constellation || null,
        description: entry.description || null,
        rating: entry.rating,
      })
      setOpen(false)
      setEntry(BLANK)
      onLogged()
    } catch {
      setError("The observation was not saved. Try again.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg"><Plus /> Log an observation</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Log an observation</DialogTitle>
          <DialogDescription>Dated now. Only the object&apos;s name is needed.</DialogDescription>
        </DialogHeader>
        <form onSubmit={save} className="grid gap-5">
          <div className="space-y-2">
            <Label htmlFor="log-name">Object</Label>
            <Input id="log-name" placeholder="Orion Nebula" value={entry.objectName} onChange={(e) => edit({ objectName: e.target.value })} required />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="log-type">Type</Label>
              <Input id="log-type" placeholder="Nebula" value={entry.objectType} onChange={(e) => edit({ objectType: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="log-constellation">Constellation</Label>
              <Input id="log-constellation" placeholder="Orion" value={entry.constellation} onChange={(e) => edit({ constellation: e.target.value })} />
            </div>
          </div>
          <div role="group" aria-labelledby="log-rating" className="space-y-1">
            <span id="log-rating" className="text-sm font-medium">How well did you see it?</span>
            <div className="-ml-3 flex">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-label={`${n} out of 5`}
                  aria-pressed={n === entry.rating}
                  onClick={() => edit({ rating: n })}
                  className="group grid size-11 place-items-center rounded-md hover:bg-accent"
                >
                  <span
                    className={cn("rounded-full transition-colors", n <= entry.rating ? "bg-mark" : "bg-input")}
                    style={{ width: 6 + n * 4, height: 6 + n * 4 }}
                  />
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="log-description">Notes</Label>
            <Textarea id="log-description" placeholder="Seeing, equipment, what stood out" value={entry.description} onChange={(e) => edit({ description: e.target.value })} rows={3} />
          </div>
          {error && <p role="alert" className="text-destructive">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={saving || !entry.objectName.trim()}>{saving ? "Saving…" : "Save observation"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
