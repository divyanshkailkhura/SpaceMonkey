"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { api } from "@/lib/api"

interface Editable {
  name: string | null
  bio: string | null
  location: string | null
}

export function EditProfileDialog<T extends Editable>({ profile, onSaved }: { profile: T; onSaved: (saved: T) => void }) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState({ name: "", bio: "", location: "" })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleOpenChange = (next: boolean) => {
    if (next) setDraft({ name: profile.name ?? "", bio: profile.bio ?? "", location: profile.location ?? "" })
    setError(null)
    setOpen(next)
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      onSaved(await api.patch<T>("/api/users/me", draft))
      setOpen(false)
    } catch {
      setError("Your profile was not saved. Try again.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="lg">Edit profile</Button>
      </DialogTrigger>
      <DialogContent aria-describedby={undefined}>
        <DialogHeader><DialogTitle>Edit profile</DialogTitle></DialogHeader>
        <form onSubmit={save} className="grid gap-5">
          <div className="space-y-2">
            <Label htmlFor="edit-name">Name</Label>
            <Input id="edit-name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-bio">About you</Label>
            <Textarea id="edit-bio" value={draft.bio} onChange={(e) => setDraft({ ...draft, bio: e.target.value })} rows={3} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-location">Where you observe</Label>
            <Input id="edit-location" value={draft.location} onChange={(e) => setDraft({ ...draft, location: e.target.value })} />
          </div>
          {error && <p role="alert" className="text-destructive">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save profile"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
