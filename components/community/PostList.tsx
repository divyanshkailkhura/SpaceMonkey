"use client"

import type React from "react"
import { useSession } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { EmptyNote, LoadingRows } from "@/components/Notes"
import { PostCard } from "@/components/community/PostCard"
import type { usePostFeed } from "@/hooks/usePostFeed"

interface PostListProps {
  feed: ReturnType<typeof usePostFeed>
  empty: React.ReactNode
  onTagClick?: (tagName: string) => void
  /** Moderators may delete any post in their community; authors always their own. */
  canDeleteAll?: boolean
  onDeleted?: () => void
}

export function PostList({ feed, empty, onTagClick, canDeleteAll, onDeleted }: PostListProps) {
  const { data: session } = useSession()

  if (feed.loading && feed.posts.length === 0) return <LoadingRows />
  if (feed.error) {
    return (
      <EmptyNote action={<Button variant="outline" onClick={feed.reload}>Load posts again</Button>}>
        {feed.error}
      </EmptyNote>
    )
  }
  if (feed.posts.length === 0) return <>{empty}</>

  const handleDelete = async (postId: string) => {
    if (await feed.remove(postId)) onDeleted?.()
  }

  return (
    <div aria-busy={feed.loading} className={feed.loading ? "opacity-60 transition-opacity" : undefined}>
      {feed.posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          onVote={feed.vote}
          onDelete={session?.user && (canDeleteAll || session.user.id === post.author.id) ? handleDelete : undefined}
          onTagClick={onTagClick}
          disabled={!session}
        />
      ))}
    </div>
  )
}
