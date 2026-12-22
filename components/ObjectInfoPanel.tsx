import React from "react";
import { Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ObjectDetail } from "../types";

interface ObjectInfoPanelProps {
  name: string;
  details: ObjectDetail[];
  wikipediaDescription: string | null;
  loadingWikipedia: boolean;
  onClose: () => void;
  onAddToFavorites?: (name: string, type: string) => void;
  favoriteToast?: string | null;
  favoriting?: boolean;
}

export const ObjectInfoPanel: React.FC<ObjectInfoPanelProps> = ({
  name,
  details,
  wikipediaDescription,
  loadingWikipedia,
  onClose,
  onAddToFavorites,
  favoriteToast,
  favoriting,
}) => {
  const objectType = details.find((d) => d.key === "Type")?.value ?? "";

  return (
    <section
      className="sky-panel absolute inset-x-3 bottom-24 z-40 flex max-h-[55%] flex-col sm:inset-x-auto sm:top-4 sm:right-6 sm:bottom-auto sm:max-h-[calc(100%-8rem)] sm:w-[380px]"
      aria-label={`Information about ${name}`}
    >
      <div className="flex items-start justify-between gap-4 p-5 pb-4">
        <h2 className="text-3xl leading-none">{name}</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close object information"
          className="-mt-3 -mr-3 grid size-11 shrink-0 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <X className="size-5" aria-hidden />
        </button>
      </div>

      <div className="space-y-5 overflow-y-auto px-5 pb-5">
        {loadingWikipedia && <p className="text-muted-foreground">Reading Wikipedia…</p>}
        {wikipediaDescription && <p>{wikipediaDescription}</p>}

        <dl>
          {details.map((detail) => (
            <div key={detail.key} className="flex justify-between gap-6 border-t py-2.5">
              <dt className="text-muted-foreground">{detail.key}</dt>
              <dd className="text-right tabular-nums">{detail.value}</dd>
            </div>
          ))}
        </dl>

        {onAddToFavorites && (
          <Button
            className="w-full"
            onClick={() => onAddToFavorites(name, objectType)}
            disabled={favoriting}
          >
            <Star /> <span aria-live="polite">{favoriteToast ?? "Keep as a favourite"}</span>
          </Button>
        )}
      </div>
    </section>
  );
};
