"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyNote, LoadingRows } from "@/components/Notes";
import type { Observation } from "@/components/ObservationRow";
import { EditProfileDialog } from "@/components/profile/EditProfileDialog";
import { LogObservationDialog } from "@/components/profile/LogObservationDialog";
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
  email: string;
  name: string | null;
  avatarUrl: string | null;
  bio: string | null;
  location: string | null;
  createdAt: string;
  followerCount: number;
  followingCount: number;
  postCount: number;
  observationCount: number;
}

interface FavoriteItem {
  id: string;
  objectName: string;
  objectType: string | null;
  createdAt: string;
}

export default function ProfilePage() {
  usePageTitle("Your log - SpaceMonkey");
  const { data: session } = useSession();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [failed, setFailed] = useState(false);
  const [activeTab, setActiveTab] = useState("observations");
  const [observations, setObservations] = useState<Observation[]>([]);
  const [obsLoading, setObsLoading] = useState(true);
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [favLoading, setFavLoading] = useState(true);
  const [posts, setPosts] = useState<ProfilePost[]>([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [communities, setCommunities] = useState<CommunityMembership[]>([]);
  const [communitiesLoading, setCommunitiesLoading] = useState(true);
  const profileId = profile?.id;

  const fetchProfile = useCallback(() => {
    api.get<UserProfile>("/api/users/me").then(setProfile).catch(() => setFailed(true));
  }, []);

  const fetchObservations = useCallback(() => {
    api.get<Observation[]>("/api/observations?limit=20")
      .then((d) => setObservations(d ?? []))
      .catch(() => {})
      .finally(() => setObsLoading(false));
  }, []);

  useEffect(() => {
    fetchProfile();
    fetchObservations();
    api.get<FavoriteItem[]>("/api/favorites")
      .then((d) => setFavorites(d ?? []))
      .catch(() => {})
      .finally(() => setFavLoading(false));
  }, [fetchProfile, fetchObservations]);

  useEffect(() => {
    if (activeTab === "posts") {
      api.get<ProfilePost[]>("/api/users/me/posts")
        .then((d) => setPosts(d ?? []))
        .catch(() => {})
        .finally(() => setPostsLoading(false));
    }
    if (activeTab === "communities" && profileId) {
      api.get<CommunityMembership[]>(`/api/users/${profileId}/communities`)
        .then((d) => setCommunities(d ?? []))
        .catch(() => {})
        .finally(() => setCommunitiesLoading(false));
    }
  }, [activeTab, profileId]);

  const removeFavorite = async (id: string) => {
    try {
      await api.delete(`/api/favorites/${id}`);
      setFavorites((prev) => prev.filter((f) => f.id !== id));
    } catch {}
  };

  if (!profile) {
    return (
      <div className="page">
        {failed ? <EmptyNote>Your profile did not load. Reload the page to try again.</EmptyNote> : <LoadingRows />}
      </div>
    );
  }

  return (
    <div className="page">
      <ProfileHeader
        profile={profile}
        email={profile.email}
        actions={
          <div className="flex flex-wrap gap-3">
            <EditProfileDialog
              profile={profile}
              onSaved={(saved) => {
                // The PATCH response has no counts, so keep the ones on screen.
                setProfile((prev) => prev && { ...prev, ...saved });
                if (session) session.user.name = saved.name;
              }}
            />
            <LogObservationDialog onLogged={() => { fetchObservations(); fetchProfile(); }} />
          </div>
        }
      />

      <Tabs value={activeTab} onValueChange={setActiveTab} className="max-w-[920px] gap-0 [&_[role=tabpanel]>*:first-child]:border-t-0">
        <TabsList>
          <TabsTrigger value="observations">Observations</TabsTrigger>
          <TabsTrigger value="favorites">Favourites</TabsTrigger>
          <TabsTrigger value="posts">Posts</TabsTrigger>
          <TabsTrigger value="communities">Communities</TabsTrigger>
        </TabsList>
        <TabsContent value="observations">
          <ObservationList items={observations} loading={obsLoading} empty="Your log is empty. Record the next thing you see, even if it is only the Moon." />
        </TabsContent>
        <TabsContent value="favorites">
          {favLoading ? (
            <LoadingRows />
          ) : favorites.length === 0 ? (
            <EmptyNote>No favourites yet. Select an object on the star map to keep it here.</EmptyNote>
          ) : (
            favorites.map((fav) => (
              <div key={fav.id} className="flex items-center gap-4 border-t py-4">
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-xl leading-snug">{fav.objectName}</h3>
                  {fav.objectType && <p className="meta">{fav.objectType}</p>}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-muted-foreground"
                  aria-label={`Remove ${fav.objectName} from favourites`}
                  onClick={() => removeFavorite(fav.id)}
                >
                  <Trash2 />
                </Button>
              </div>
            ))
          )}
        </TabsContent>
        <TabsContent value="posts">
          <ProfilePostList items={posts} loading={postsLoading} empty="You have not written a post yet." />
        </TabsContent>
        <TabsContent value="communities">
          <MembershipList items={communities} loading={communitiesLoading} empty="You have not joined a community yet." />
        </TabsContent>
      </Tabs>
    </div>
  );
}
