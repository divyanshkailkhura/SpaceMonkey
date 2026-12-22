"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { EmptyNote, LoadingRows } from "@/components/Notes";
import { PersonAvatar } from "@/components/PersonAvatar";
import { VoteControl } from "@/components/community/VoteControl";
import { nextVote } from "@/hooks/usePostFeed";
import { usePageTitle } from "@/lib/page-title";
import { timeAgo } from "@/lib/post-utils";
import type { PostAuthor, PostData } from "@/lib/shared-types";

interface CommentData {
  id: string;
  content: string;
  author: PostAuthor;
  createdAt: string;
}

interface PostDetail extends PostData {
  comments: CommentData[];
}

export default function PostDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: session } = useSession();

  const [post, setPost] = useState<PostDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [commentText, setCommentText] = useState("");
  const [posting, setPosting] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);
  usePageTitle(post ? `${post.title} - SpaceMonkey` : "Post - SpaceMonkey");

  useEffect(() => {
    fetch(`/api/posts/${id}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.error) setError(d.error);
        else setPost(d.data);
      })
      .catch(() => setError("The post did not load."))
      .finally(() => setLoading(false));
  }, [id]);

  const handleVote = async (type: "UP" | "DOWN") => {
    if (!session || !post) return;
    const { score, userVote } = post;
    const { vote, delta } = nextVote(userVote, type);
    const undo = () => setPost((prev) => prev && { ...prev, score, userVote });

    setPost({ ...post, score: score + delta, userVote: vote });
    try {
      const res = await fetch(`/api/posts/${post.id}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type }),
      });
      if (res.status === 409) {
        const refresh = await fetch(`/api/posts/${post.id}`).then((r) => r.json());
        setPost(refresh.data);
      } else if (!res.ok) {
        undo();
      }
    } catch {
      undo();
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !post) return;
    setPosting(true);
    setCommentError(null);
    try {
      const res = await fetch(`/api/posts/${post.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: commentText }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setPost((prev) => prev && { ...prev, comments: [...prev.comments, json.data], commentCount: prev.commentCount + 1 });
      setCommentText("");
    } catch {
      setCommentError("The comment was not published. Try again.");
    } finally {
      setPosting(false);
    }
  };

  if (loading) return <div className="page max-w-[920px]"><LoadingRows /></div>;

  if (error || !post) {
    return (
      <div className="page max-w-[920px]">
        <EmptyNote action={<Button asChild variant="outline"><Link href="/community">Back to all posts</Link></Button>}>
          {error ?? "This post does not exist."}
        </EmptyNote>
      </div>
    );
  }

  return (
    <div className="page max-w-[920px]">
      <Link href={post.community ? `/c/${post.community.slug}` : "/community"} className="mb-8 inline-flex min-h-11 items-center">
        <span className="ink-link">{post.community ? post.community.displayName : "All posts"}</span>
      </Link>

      <article>
        <h1>{post.title}</h1>
        <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link href={`/profile/${post.author.id}`} className="flex min-h-11 items-center gap-3">
            <PersonAvatar person={post.author} />
            <span className="ink-link">{post.author.name ?? "Unnamed observer"}</span>
          </Link>
          <time dateTime={post.createdAt} className="meta">{timeAgo(post.createdAt)}</time>
        </div>
        <p className="mt-8 max-w-[68ch] text-lg leading-relaxed whitespace-pre-wrap">{post.content}</p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2">
          <VoteControl score={post.score} userVote={post.userVote} onVote={handleVote} disabled={!session} className="-ml-3" />
          {post.tags.map(({ tag }) => (
            <Link
              key={tag.id}
              href={`/community?search=${encodeURIComponent(tag.name)}`}
              className="flex min-h-11 items-center text-muted-foreground transition-colors hover:text-mark"
            >
              {tag.name}
            </Link>
          ))}
        </div>
      </article>

      <section aria-labelledby="comments-h" className="mt-16">
        <h2 id="comments-h" className="mb-6 text-3xl">
          {post.commentCount} {post.commentCount === 1 ? "comment" : "comments"}
        </h2>
        {post.comments.map((comment) => (
          <div key={comment.id} className="grid grid-cols-[40px_minmax(0,1fr)] gap-x-4 border-t py-6">
            <PersonAvatar person={comment.author} />
            <div>
              <p className="flex flex-wrap items-baseline gap-x-3">
                <Link href={`/profile/${comment.author.id}`} className="ink-link">{comment.author.name ?? "Unnamed observer"}</Link>
                <time dateTime={comment.createdAt} className="meta">{timeAgo(comment.createdAt)}</time>
              </p>
              <p className="mt-1 max-w-[68ch] whitespace-pre-wrap">{comment.content}</p>
            </div>
          </div>
        ))}

        {session ? (
          <form onSubmit={handleComment} className="space-y-3 border-t pt-6">
            <Label htmlFor="comment">Your comment</Label>
            <Textarea
              id="comment"
              rows={3}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleComment(e);
              }}
            />
            {commentError && <p role="alert" className="text-destructive">{commentError}</p>}
            <Button type="submit" disabled={posting || !commentText.trim()}>
              {posting ? "Publishing…" : "Publish comment"}
            </Button>
          </form>
        ) : (
          <EmptyNote action={<Button asChild variant="outline"><Link href="/auth">Sign in to comment</Link></Button>}>
            Comments are written by signed-in observers.
          </EmptyNote>
        )}
      </section>
    </div>
  );
}
