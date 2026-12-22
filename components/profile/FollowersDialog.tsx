"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { LoadingRows } from "@/components/Notes";
import { PersonRow } from "@/components/community/PersonRow";

interface FollowUser {
  id: string;
  name: string | null;
  avatarUrl: string | null;
}

interface FollowersDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userId: string;
  mode: "followers" | "following";
}

export function FollowersDialog({ open, onOpenChange, userId, mode }: FollowersDialogProps) {
  const [users, setUsers] = useState<FollowUser[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    fetch(`/api/users/${userId}/${mode}`)
      .then((r) => r.json())
      .then((d) => setUsers(d.data ?? []))
      .catch(() => setUsers([]))
      .finally(() => setLoading(false));
  }, [open, userId, mode]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{mode === "followers" ? "Followers" : "Following"}</DialogTitle>
        </DialogHeader>
        <div className="max-h-[60vh] overflow-y-auto">
          {loading ? (
            <LoadingRows rows={3} />
          ) : users.length === 0 ? (
            <p className="border-t py-8 text-muted-foreground">
              {mode === "followers" ? "No followers yet." : "Not following anyone yet."}
            </p>
          ) : (
            users.map((u) => <PersonRow key={u.id} person={u} onNavigate={() => onOpenChange(false)} />)
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
