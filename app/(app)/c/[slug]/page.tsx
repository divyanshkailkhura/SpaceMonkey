"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { PenSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyNote, LoadingRows } from "@/components/Notes";
import { StarField } from "@/components/StarMark";
import { CreatePostDialog } from "@/components/community/CreatePostDialog";
import { PostList } from "@/components/community/PostList";
import { usePostFeed } from "@/hooks/usePostFeed";
import { api } from "@/lib/api";
import { usePageTitle } from "@/lib/page-title";

interface CommunityData {
  id: string;
  slug: string;
  displayName: string;
  description: string | null;
  bannerUrl: string | null;
  creatorId: string;
  createdAt: string;
  memberCount: number;
  postCount: number;
  userMembership: { role: "MEMBER" | "MODERATOR"; joinedAt: string } | null;
}

export default function CommunityPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: session } = useSession();
  const router = useRouter();

  const [community, setCommunity] = useState<CommunityData | null>(null);
  const [loadingComm, setLoadingComm] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [joining, setJoining] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const hasLoadedRef = useRef(false);
  usePageTitle(`${community?.displayName ?? slug} - SpaceMonkey`);

  const feed = usePostFeed(`/api/posts?communityId=${encodeURIComponent(slug)}`);
  const { reload } = feed;

  const fetchCommunity = useCallback(async () => {
    try {
      setCommunity(await api.get<CommunityData>(`/api/communities/${encodeURIComponent(slug)}`));
      setError(null);
      hasLoadedRef.current = true;
    } catch (e) {
      // A failed refresh keeps the community already on screen.
      if (!hasLoadedRef.current) setError(e instanceof Error ? e.message : "Community not found");
      console.error("Failed to fetch community:", e);
    } finally {
      setLoadingComm(false);
    }
  }, [slug]);

  useEffect(() => {
    fetchCommunity();
    reload();
  }, [fetchCommunity, reload]);

  const handleJoinToggle = async () => {
    if (!session) {
      router.push("/auth");
      return;
    }
    setJoining(true);
    try {
      const result = await api.post<{ joined: boolean }>(`/api/communities/${encodeURIComponent(slug)}/join`);
      setCommunity((prev) =>
        prev
          ? {
              ...prev,
              memberCount: prev.memberCount + (result.joined ? 1 : -1),
              userMembership: result.joined ? { role: "MEMBER", joinedAt: new Date().toISOString() } : null,
            }
          : prev
      );
    } catch (e) {
      console.error("Failed to join/leave community:", e);
    } finally {
      setJoining(false);
    }
  };

  if (loadingComm) return <div className="page"><LoadingRows /></div>;

  if (error || !community) {
    return (
      <div className="page">
        <EmptyNote action={<Button asChild variant="outline"><Link href="/search">Find another community</Link></Button>}>
          {error || "This community does not exist."}
        </EmptyNote>
      </div>
    );
  }

  const membership = community.userMembership;

  return (
    <div className="page">
      <div className="h-32 overflow-hidden rounded-lg sm:h-52">
        <StarField seed={community.slug} />
      </div>

      <div className="mt-8 mb-14 flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1>{community.displayName}</h1>
          {community.description && <p className="mt-4 max-w-[60ch] text-lg">{community.description}</p>}
          <p className="meta mt-3">
            {community.memberCount} members, {community.postCount} posts
            {membership?.role === "MODERATOR" && ". You moderate this community."}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {!session ? (
            <Button asChild size="lg"><Link href="/auth">Sign in to join</Link></Button>
          ) : membership ? (
            <>
              <Button variant="outline" size="lg" onClick={handleJoinToggle} disabled={joining}>Leave community</Button>
              <Button size="lg" onClick={() => setIsCreateOpen(true)}><PenSquare /> Write a post</Button>
            </>
          ) : (
            <Button size="lg" onClick={handleJoinToggle} disabled={joining}>Join community</Button>
          )}
        </div>
      </div>

      <div className="max-w-[920px]">
        {membership ? (
          <PostList
            feed={feed}
            canDeleteAll={membership.role === "MODERATOR"}
            onDeleted={fetchCommunity}
            empty={<EmptyNote>No posts here yet. Write the first one.</EmptyNote>}
          />
        ) : (
          <EmptyNote>Members can read and write posts here. Join to see them.</EmptyNote>
        )}
      </div>

      {membership && (
        <CreatePostDialog
          open={isCreateOpen}
          onOpenChange={setIsCreateOpen}
          onPostCreated={() => { reload(); fetchCommunity(); }}
          communityId={community.id}
          communityName={community.displayName}
        />
      )}
    </div>
  );
}
