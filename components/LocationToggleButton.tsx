import React from "react";
import { ChevronDown, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

interface LocationToggleButtonProps {
  open: boolean;
  locationName: string;
  onToggle: () => void;
}

export const LocationToggleButton: React.FC<LocationToggleButtonProps> = ({
  open,
  locationName,
  onToggle,
}) => (
  <button
    type="button"
    onClick={onToggle}
    aria-expanded={open}
    aria-controls="location-drawer"
    className="sky-panel absolute top-3 left-3 z-40 flex h-13 max-w-[calc(100%-6rem)] items-center gap-3 px-4 transition-colors hover:bg-accent sm:top-4 sm:left-6"
  >
    <MapPin className="size-4 shrink-0 text-mark" aria-hidden />
    <span className="truncate">Sky over {locationName.split(",")[0] || "your place"}</span>
    <ChevronDown className={cn("size-4 shrink-0 transition-transform", open && "rotate-180")} aria-hidden />
  </button>
);
