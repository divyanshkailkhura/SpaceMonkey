"use client"

import { useState, useEffect } from "react"
import { CommunitySidebar } from "@/components/community/CommunitySidebar"
import { FollowButton } from "@/components/community/FollowButton"
import { PersonRow } from "@/components/community/PersonRow"
import { api } from "@/lib/api"
import type { TagData, TopUser } from "@/lib/shared-types"

interface FeedSidebarProps {
  onTagClick?: (tagName: string) => void
  onCreateCommunity: () => void
}

export function FeedSidebar({ onTagClick, onCreateCommunity }: FeedSidebarProps) {
  const [popTags, setPopTags] = useState<TagData[]>([])
  const [topUsers, setTopUsers] = useState<TopUser[]>([])

  useEffect(() => {
    api.get<TagData[]>("/api/tags").then(setPopTags).catch(() => {})
    api.get<TopUser[]>("/api/users/top").then(setTopUsers).catch(() => {})
  }, [])

  return (
    <aside className="space-y-12">
      {popTags.length > 0 && onTagClick && (
        <section aria-labelledby="tags-h">
          <h2 id="tags-h" className="mb-3 text-2xl">Tags in use</h2>
          <div className="flex flex-wrap gap-2 border-t pt-4">
            {popTags.map((tag) => (
              <button
                key={tag.name}
                type="button"
                onClick={() => onTagClick(tag.name)}
                className="h-11 rounded-md bg-muted px-3.5 transition-colors hover:bg-accent"
              >
                {tag.name}
              </button>
            ))}
          </div>
        </section>
      )}

      <CommunitySidebar onCreateClick={onCreateCommunity} />

      {topUsers.length > 0 && (
        <section aria-labelledby="people-h">
          <h2 id="people-h" className="mb-3 text-2xl">Most active observers</h2>
          {topUsers.map((user) => (
            <PersonRow
              key={user.id}
              person={user}
              meta={`${user._count.posts} posts`}
              action={<FollowButton userId={user.id} initialFollowing={false} />}
            />
          ))}
        </section>
      )}
    </aside>
  )
}
