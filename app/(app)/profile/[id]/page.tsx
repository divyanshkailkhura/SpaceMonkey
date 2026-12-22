"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyNote, LoadingRows } from "@/components/Notes";
import type { Observation } from "@/components/ObservationRow";
import { ProfileHeader } from "@/components/profile/ProfileHeader";
import {
  MembershipList,
  ObservationList,
  ProfilePostList,
  type CommunityMembership,
  type ProfilePost,
} from "@/components/profile/ProfileLists";
import { api } from "@/lib/api";
import { usePageTitle } from "@/lib/page-title";

interface UserProfile {
  id: string;
  name: string | null;
  avatarUrl: string | null;
  bio: string | null;
  location: string | null;
  createdAt: string;
  postCount: number;
  observationCount: number;
  followerCount: number;
  followingCount: number;
  isFollowing: boolean;
}

type TabName = "posts" | "observations" | "communities";

export default function PublicProfilePage() {
  const { id: userId } = useParams<{ id: string }>();
  const { data: session } = useSession();
  const router = useRouter();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [followLoading, setFollowLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<TabName>("posts");
  const [posts, setPosts] = useState<ProfilePost[] | null>(null);
  const [observations, setObservations] = useState<Observation[] | null>(null);
  const [communities, setCommunities] = useState<CommunityMembership[] | null>(null);
  usePageTitle(`${profile?.name ?? "Profile"} - SpaceMonkey`);

  useEffect(() => {
    api.get<UserProfile>(`/api/users/${userId}`)
      .then(setProfile)
      .catch((e) => setError(e instanceof Error ? e.message : "User not found"));
  }, [userId]);

  useEffect(() => {
    const load = <T,>(set: (items: T[]) => void) =>
      api.get<T[]>(`/api/users/${userId}/${activeTab}`).then((d) => set(d ?? [])).catch(() => set([]));
    if (activeTab === "posts") load<ProfilePost>(setPosts);
    if (activeTab === "observations") load<Observation>(setObservations);
    if (activeTab === "communities") load<CommunityMembership>(setCommunities);
  }, [activeTab, userId]);

  const handleFollowToggle = async () => {
    if (!session) {
      router.push("/auth");
      return;
    }
    setFollowLoading(true);
    try {
      const { following } = await api.post<{ following: boolean }>(`/api/users/${userId}/follow`);
      setProfile((prev) =>
        prev && { ...prev, isFollowing: following, followerCount: prev.followerCount + (following ? 1 : -1) }
      );
    } catch {
    } finally {
      setFollowLoading(false);
    }
  };

  if (error) {
    return (
      <div className="page">
        <EmptyNote action={<Button asChild variant="outline"><Link href="/search">Find someone else</Link></Button>}>{error}</EmptyNote>
      </div>
    );
  }
  if (!profile) return <div className="page"><LoadingRows /></div>;

  const isOwn = session?.user?.id === profile.id;
  const name = profile.name ?? "This observer";

  return (
    <div className="page">
      <ProfileHeader
        profile={profile}
        actions={!isOwn && (
          <Button
            size="lg"
            variant={profile.isFollowing ? "outline" : "default"}
            onClick={handleFollowToggle}
            disabled={followLoading}
            aria-pressed={profile.isFollowing}
          >
            {profile.isFollowing ? "Unfollow" : "Follow"}
          </Button>
        )}
      />

      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as TabName)} className="max-w-[920px] gap-0 [&_[role=tabpanel]>*:first-child]:border-t-0">
        <TabsList>
          <TabsTrigger value="posts">Posts</TabsTrigger>
          <TabsTrigger value="observations">Observations</TabsTrigger>
          <TabsTrigger value="communities">Communities</TabsTrigger>
        </TabsList>
        <TabsContent value="posts">
          <ProfilePostList items={posts ?? []} loading={!posts} empty={`${name} has not written a post yet.`} />
        </TabsContent>
        <TabsContent value="observations">
          <ObservationList items={observations ?? []} loading={!observations} empty={`${name} has not logged an observation yet.`} />
        </TabsContent>
        <TabsContent value="communities">
          <MembershipList items={communities ?? []} loading={!communities} empty={`${name} has not joined a community yet.`} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
