"use client"

import { useState } from "react"
import Link from "next/link"
import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { PersonAvatar } from "@/components/PersonAvatar"
import { VoteControl } from "@/components/community/VoteControl"
import type { PostData } from "@/lib/shared-types"
import { CATEGORY_OPTIONS, timeAgo } from "@/lib/post-utils"

interface PostCardProps {
  post: PostData
  onVote: (postId: string, type: "UP" | "DOWN") => void
  onDelete?: (postId: string) => void
  onTagClick?: (tagName: string) => void
  disabled?: boolean
}

/** One ruled entry in the log: the votes in the margin, the words beside them. */
export function PostCard({ post, onVote, onDelete, onTagClick, disabled }: PostCardProps) {
  const [confirming, setConfirming] = useState(false)
  const category = CATEGORY_OPTIONS.find((c) => c.value === post.category && c.value !== "OTHER")
  const href = `/community/${post.id}`

  return (
    <article className="grid gap-x-6 border-t py-7 sm:grid-cols-[44px_minmax(0,1fr)]">
      <VoteControl
        score={post.score}
        userVote={post.userVote}
        onVote={(type) => onVote(post.id, type)}
        disabled={disabled}
        className="order-last -ml-3 sm:order-none sm:ml-0 sm:flex-col sm:self-start"
      />

      <div className="min-w-0">
        <div className="meta flex flex-wrap items-center gap-x-3 gap-y-1">
          <Link href={`/profile/${post.author.id}`} className="flex min-h-11 items-center gap-2.5 text-foreground">
            <PersonAvatar person={post.author} className="size-7 rounded-sm" />
            <span className="ink-link">{post.author.name ?? "Unnamed observer"}</span>
          </Link>
          <time dateTime={post.createdAt}>{timeAgo(post.createdAt)}</time>
          {post.community && (
            <Link href={`/c/${post.community.slug}`} className="flex min-h-11 items-center">
              <span className="ink-link">in {post.community.displayName}</span>
            </Link>
          )}
          {category && <span>{category.label}</span>}
        </div>

        <h2 className="mt-1 text-2xl leading-tight sm:text-3xl">
          <Link href={href} className="transition-colors hover:text-mark">{post.title}</Link>
        </h2>
        <p className="mt-3 line-clamp-5 max-w-[68ch] whitespace-pre-wrap">{post.content}</p>

        <div className="mt-3 flex flex-wrap items-center gap-x-5">
          <Link href={href} className="flex min-h-11 items-center">
            <span className="ink-link">
              {post.commentCount} {post.commentCount === 1 ? "comment" : "comments"}
            </span>
          </Link>
          {post.tags.map(({ tag }) =>
            onTagClick ? (
              <button
                key={tag.id}
                type="button"
                onClick={() => onTagClick(tag.name)}
                className="min-h-11 text-muted-foreground transition-colors hover:text-mark"
              >
                {tag.name}
              </button>
            ) : (
              <span key={tag.id} className="text-muted-foreground">{tag.name}</span>
            )
          )}
          {onDelete && (
            <div className="ml-auto flex items-center gap-2">
              {confirming ? (
                <>
                  <Button variant="ghost" size="sm" onClick={() => setConfirming(false)}>Keep post</Button>
                  <Button variant="outline" size="sm" className="text-destructive" onClick={() => onDelete(post.id)}>
                    Delete for good
                  </Button>
                </>
              ) : (
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Delete “${post.title}”`}
                  className="text-muted-foreground"
                  onClick={() => setConfirming(true)}
                >
                  <Trash2 />
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  )
}
