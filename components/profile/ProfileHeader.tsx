"use client"

import type React from "react"
import { useState } from "react"
import { PersonAvatar } from "@/components/PersonAvatar"
import { StarField } from "@/components/StarMark"
import { FollowersDialog } from "@/components/profile/FollowersDialog"

interface ProfileHeaderProps {
  profile: {
    id: string
    name: string | null
    avatarUrl: string | null
    bio: string | null
    location: string | null
    createdAt: string
    followerCount: number
    followingCount: number
    postCount: number
    observationCount: number
  }
  /** Shown only on one's own profile. */
  email?: string
  actions?: React.ReactNode
}

const figure = "flex min-h-11 items-baseline gap-2"

export function ProfileHeader({ profile, email, actions }: ProfileHeaderProps) {
  const [dialog, setDialog] = useState<"followers" | "following" | null>(null)
  const since = new Date(profile.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })

  return (
    <header className="mb-14">
      <div className="h-32 overflow-hidden rounded-lg sm:h-52">
        <StarField seed={profile.id} />
      </div>
      <PersonAvatar person={profile} className="-mt-14 ml-5 size-28 rounded-lg border-4 border-background sm:ml-8" />

      <div className="mt-6 flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1>{profile.name ?? "Unnamed observer"}</h1>
          {profile.bio && <p className="mt-4 max-w-[60ch] text-lg whitespace-pre-wrap">{profile.bio}</p>}
          <p className="meta mt-3">
            {[profile.location, `${profile.location ? "observing" : "Observing"} here since ${since}`, email].filter(Boolean).join(", ")}
          </p>
        </div>
        {actions}
      </div>

      <div className="mt-8 flex flex-wrap gap-x-10 gap-y-2 border-t pt-5">
        {([
          ["followers", profile.followerCount, "followers"],
          ["following", profile.followingCount, "following"],
        ] as const).map(([mode, count, label]) => (
          <button key={mode} type="button" onClick={() => setDialog(mode)} className={`${figure} transition-colors hover:text-mark`}>
            <span className="font-display text-3xl tracking-tight">{count}</span>
            <span className="underline decoration-1 underline-offset-4">{label}</span>
          </button>
        ))}
        <p className={figure}><span className="font-display text-3xl tracking-tight">{profile.observationCount}</span> observations</p>
        <p className={figure}><span className="font-display text-3xl tracking-tight">{profile.postCount}</span> posts</p>
      </div>

      <FollowersDialog
        open={dialog !== null}
        onOpenChange={(open) => !open && setDialog(null)}
        userId={profile.id}
        mode={dialog ?? "followers"}
      />
    </header>
  )
}
