"use client";

import { useState, useEffect } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LoadingRows } from "@/components/Notes";
import { CommunityRow } from "@/components/community/CommunityRow";
import { api } from "@/lib/api";

interface CommunitySummary {
  id: string;
  slug: string;
  displayName: string;
  description: string | null;
  memberCount: number;
  postCount: number;
}

interface CommunitySidebarProps {
  onCreateClick: () => void;
}

const SHOWN = 6;

export function CommunitySidebar({ onCreateClick }: CommunitySidebarProps) {
  const [communities, setCommunities] = useState<CommunitySummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<CommunitySummary[]>("/api/communities")
      .then(setCommunities)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <section aria-labelledby="communities-h">
      <div className="mb-2 flex items-center justify-between gap-3">
        <h2 id="communities-h" className="text-2xl">Communities</h2>
        <Button variant="ghost" size="sm" onClick={onCreateClick}>
          <Plus /> Start one
        </Button>
      </div>
      {loading ? (
        <LoadingRows rows={3} />
      ) : communities.length === 0 ? (
        <p className="border-t py-5 text-muted-foreground">No communities yet. Start the first one.</p>
      ) : (
        communities.slice(0, SHOWN).map((c) => <CommunityRow key={c.id} community={c} />)
      )}
    </section>
  );
}
