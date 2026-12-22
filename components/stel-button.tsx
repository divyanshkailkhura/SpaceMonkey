/* eslint-disable @next/next/no-img-element */
import React from "react";
import { cn } from "@/lib/utils";
import type { StelModule } from "../types";

interface StelButtonProps {
  label: string;
  img: string;
  obj: StelModule | undefined;
  attrs: string[];
}

export const StelButton: React.FC<StelButtonProps> = ({ label, img, obj, attrs }) => {
  const active = Boolean(obj?.[attrs[0]]);

  const handleClick = () => {
    if (!obj) return;
    attrs.forEach((attr) => {
      obj[attr] = !active;
    });
  };

  return (
    <button
      type="button"
      aria-pressed={active}
      title={label}
      onClick={handleClick}
      className={cn(
        "flex h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1.5 rounded-md text-sm whitespace-nowrap sm:h-16 sm:px-2 text-muted-foreground transition-colors hover:text-foreground sm:min-w-24",
        active && "bg-accent text-foreground"
      )}
    >
      {/* The symbols are white line art; on the day theme they are printed in black. */}
      <img
        src={img}
        alt=""
        decoding="async"
        className={cn("size-6 object-contain invert dark:invert-0", !active && "opacity-60")}
      />
      <span className="sr-only sm:not-sr-only">{label}</span>
    </button>
  );
};
