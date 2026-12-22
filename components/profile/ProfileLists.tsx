import type React from "react"
import Link from "next/link"
import { EmptyNote, LoadingRows } from "@/components/Notes"
import { ObservationRow, type Observation } from "@/components/ObservationRow"
import { CommunityRow } from "@/components/community/CommunityRow"
import { timeAgo } from "@/lib/post-utils"
import type { PostCommunity } from "@/lib/shared-types"

export interface ProfilePost {
  id: string
  title: string
  content: string
  createdAt: string
  community?: PostCommunity | null
}

export interface CommunityMembership {
  id: string
  slug: string
  displayName: string
  description: string | null
  role: string
}

interface ListProps<T> {
  items: T[]
  loading: boolean
  empty: React.ReactNode
}

export function ObservationList({ items, loading, empty }: ListProps<Observation>) {
  if (loading) return <LoadingRows />
  if (items.length === 0) return <EmptyNote>{empty}</EmptyNote>
  return items.map((o) => <ObservationRow key={o.id} observation={o} />)
}

export function ProfilePostList({ items, loading, empty }: ListProps<ProfilePost>) {
  if (loading) return <LoadingRows />
  if (items.length === 0) return <EmptyNote>{empty}</EmptyNote>
  return items.map((post) => (
    <article key={post.id} className="border-t py-6">
      <h3 className="text-2xl leading-tight">
        <Link href={`/community/${post.id}`} className="transition-colors hover:text-mark">{post.title}</Link>
      </h3>
      <p className="meta mt-1">
        {timeAgo(post.createdAt)}
        {post.community && <>, in <Link href={`/c/${post.community.slug}`} className="ink-link">{post.community.displayName}</Link></>}
      </p>
      <p className="mt-2 line-clamp-3 max-w-[68ch]">{post.content}</p>
    </article>
  ))
}

export function MembershipList({ items, loading, empty }: ListProps<CommunityMembership>) {
  if (loading) return <LoadingRows />
  if (items.length === 0) return <EmptyNote>{empty}</EmptyNote>
  return items.map((c) => (
    <CommunityRow key={c.id} community={c} note={c.role === "MODERATOR" ? "Moderator" : undefined} showDescription />
  ))
}
