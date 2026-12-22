import React from "react";
import { ChevronDown, LocateFixed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ObserverLocation } from "../types";

interface LocationDrawerProps {
  location: ObserverLocation;
  cityQuery: string;
  citySearching: boolean;
  onCityQueryChange: (value: string) => void;
  onCitySearch: () => void;
  onFieldChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onUseGeolocation: () => void;
  geolocating?: boolean;
}

function clampLat(val: number) {
  if (val > 90) return 90;
  if (val < -90) return -90;
  return val;
}

function clampLng(val: number) {
  if (val > 180) return 180;
  if (val < -180) return -180;
  return val;
}

export const LocationDrawer: React.FC<LocationDrawerProps> = ({
  location,
  cityQuery,
  citySearching,
  onCityQueryChange,
  onCitySearch,
  onFieldChange,
  onUseGeolocation,
  geolocating,
}) => {
  const handleLatBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    if (!isNaN(val)) {
      onFieldChange({
        target: { name: "latitude", value: String(clampLat(val)) },
      } as React.ChangeEvent<HTMLInputElement>);
    }
  };

  const handleLngBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    if (!isNaN(val)) {
      onFieldChange({
        target: { name: "longitude", value: String(clampLng(val)) },
      } as React.ChangeEvent<HTMLInputElement>);
    }
  };

  return (
    <aside
      id="location-drawer"
      aria-label="Observing place"
      className="sky-panel absolute top-20 left-3 z-40 w-[calc(100%-1.5rem)] space-y-5 p-5 sm:left-6 sm:w-[340px]"
    >
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          onCitySearch();
        }}
      >
        <Input
          value={cityQuery}
          onChange={(e) => onCityQueryChange(e.target.value)}
          placeholder="Find a city"
          aria-label="Find a city"
          autoComplete="off"
        />
        <Button type="submit" disabled={citySearching || !cityQuery.trim()}>
          {citySearching ? "Finding…" : "Find"}
        </Button>
      </form>

      <Button type="button" variant="outline" className="w-full" onClick={onUseGeolocation} disabled={geolocating}>
        <LocateFixed /> {geolocating ? "Finding you…" : "Use my position"}
      </Button>

      <details className="group border-t pt-2">
        <summary className="flex min-h-11 list-none items-center justify-between">
          Enter coordinates
          <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
        </summary>
        <div className="mt-2 grid grid-cols-2 gap-4">
          <div className="col-span-2 space-y-2">
            <Label htmlFor="location-name">Name of the place</Label>
            <Input id="location-name" name="name" value={location.name} onChange={onFieldChange} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="location-latitude">Latitude</Label>
            <Input
              id="location-latitude"
              type="number"
              step="0.0001"
              min={-90}
              max={90}
              name="latitude"
              value={location.latitude}
              onChange={onFieldChange}
              onBlur={handleLatBlur}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="location-longitude">Longitude</Label>
            <Input
              id="location-longitude"
              type="number"
              step="0.0001"
              min={-180}
              max={180}
              name="longitude"
              value={location.longitude}
              onChange={onFieldChange}
              onBlur={handleLngBlur}
            />
          </div>
          <div className="col-span-2 space-y-2">
            <Label htmlFor="location-altitude">Altitude in metres</Label>
            <Input
              id="location-altitude"
              type="number"
              step="1"
              min={-500}
              max={10000}
              name="altitude"
              value={location.altitude}
              onChange={onFieldChange}
            />
          </div>
        </div>
      </details>
    </aside>
  );
};
