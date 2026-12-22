import { useCallback, useState } from "react"
import { useSession } from "next-auth/react"
import { api } from "@/lib/api"
import type { PostData } from "@/lib/shared-types"

type VoteType = "UP" | "DOWN"

/** The vote a click leads to, and how far it moves the score. Clicking the same arrow again takes the vote back. */
export function nextVote(current: string | null, clicked: VoteType) {
  const step = clicked === "UP" ? 1 : -1
  if (current === clicked) return { vote: null, delta: -step }
  return { vote: clicked, delta: current === null ? step : 2 * step }
}

/** A list of posts from `url`, with optimistic voting and deletion. */
export function usePostFeed(url: string) {
  const { data: session } = useSession()
  const [posts, setPosts] = useState<PostData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      setPosts((await api.get<PostData[]>(url)) ?? [])
    } catch {
      setError("The posts did not load.")
    } finally {
      setLoading(false)
    }
  }, [url])

  const vote = async (postId: string, type: VoteType) => {
    const post = posts.find((p) => p.id === postId)
    if (!session || !post) return
    const { vote: userVote, delta } = nextVote(post.userVote, type)
    const apply = (change: number, newVote: string | null) =>
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, score: p.score + change, userVote: newVote } : p))
      )
    const undo = () => apply(-delta, post.userVote)

    apply(delta, userVote)
    try {
      const res = await fetch(`/api/posts/${postId}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type }),
      })
      if (res.status === 409) reload()
      else if (!res.ok) undo()
    } catch {
      undo()
    }
  }

  const remove = async (postId: string) => {
    try {
      await api.delete(`/api/posts/${postId}`)
      setPosts((prev) => prev.filter((p) => p.id !== postId))
      return true
    } catch {
      return false
    }
  }

  return { posts, loading, error, reload, vote, remove }
}
