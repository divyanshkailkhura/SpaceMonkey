"use client";

import { useMemo, useRef, useState, useCallback, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Maximize2, Minimize2 } from "lucide-react";
import { MapLoading } from "@/components/MapLoading";
import { ControlsBar } from "@/components/ControlsBar";
import { ErrorToast } from "@/components/ErrorToast";
import { LocationDrawer } from "@/components/LocationDrawer";
import { LocationToggleButton } from "@/components/LocationToggleButton";
import { ObjectInfoPanel } from "@/components/ObjectInfoPanel";
import { useObserverLocation } from "@/hooks/useObserverLocation";
import { useStellariumEngine, useSyncObserverLocation } from "@/hooks/useStellariumEngine";
import { useWikipediaSummary } from "@/hooks/useWikipediaSummary";
import type { StelObject } from "@/types";
import { getObjectDetails, getObjectName } from "@/utils/objectInfo";

export default function Stellarium() {
  const { data: session } = useSession();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedObject, setSelectedObject] = useState<StelObject | null>(null);
  const [favoriteToast, setFavoriteToast] = useState<string | null>(null);
  const [favoriting, setFavoriting] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  const {
    location,
    cityQuery,
    setCityQuery,
    citySearching,
    geolocating,
    error: locationError,
    clearError: clearLocationError,
    handleFieldChange,
    handleGeolocation,
    handleCitySearch,
  } = useObserverLocation();

  const {
    stel,
    error: engineError,
    clearError: clearEngineError,
    loading: engineLoading,
  } = useStellariumEngine({
    canvasRef,
    initialLocation: location,
    onSelectionChange: setSelectedObject,
  });

  useSyncObserverLocation(stel, location);

  const selectedObjectName = useMemo(() => getObjectName(selectedObject), [selectedObject]);
  const { description: wikipediaDescription, loading: loadingWikipedia } = useWikipediaSummary(
    selectedObject ? selectedObjectName : null
  );
  const objectDetails = useMemo(
    () => getObjectDetails(selectedObject, stel),
    [selectedObject, stel]
  );

  const errors = useMemo(() => {
    const errs: string[] = [];
    if (engineError) errs.push(engineError);
    if (locationError) errs.push(locationError);
    return errs;
  }, [engineError, locationError]);

  const handleDismissEngineError = useCallback(() => clearEngineError(), [clearEngineError]);
  const handleDismissLocationError = useCallback(() => clearLocationError(), [clearLocationError]);

  useEffect(() => {
    const sync = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  }, []);

  const handleAddToFavorites = useCallback(async (name: string, type: string) => {
    if (!session) {
      setFavoriteToast("Sign in to keep favourites");
      setTimeout(() => setFavoriteToast(null), 2000);
      return;
    }
    setFavoriting(true);
    try {
      const res = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ objectName: name, objectType: type }),
      });
      const json = await res.json();
      if (res.ok && json.data) {
        setFavoriteToast("Kept in your favourites");
      } else {
        setFavoriteToast("Removed from your favourites");
      }
    } catch {
      setFavoriteToast("Not saved. Try again.");
    } finally {
      setFavoriting(false);
    }
    setTimeout(() => setFavoriteToast(null), 2000);
  }, [session]);

  return (
    <div className="absolute inset-0 overflow-hidden bg-black">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full"
        aria-label="Interactive star map"
        role="application"
      />

      {!selectedObject && (
        <button
          type="button"
          onClick={handleToggleFullscreen}
          aria-label={fullscreen ? "Exit full screen" : "Enter full screen"}
          title={fullscreen ? "Exit full screen (Esc)" : "Enter full screen"}
          className="sky-panel absolute top-3 right-3 z-40 grid size-13 place-items-center transition-colors hover:bg-accent sm:top-4 sm:right-6"
        >
          {fullscreen ? <Minimize2 className="size-5" aria-hidden /> : <Maximize2 className="size-5" aria-hidden />}
        </button>
      )}

      {engineLoading && !stel && <MapLoading />}

      {errors.map((msg, i) => (
        <ErrorToast
          key={`${msg}-${i}`}
          message={msg}
          onDismiss={i === 0 && engineError ? handleDismissEngineError : handleDismissLocationError}
        />
      ))}

      <LocationToggleButton
        open={drawerOpen}
        locationName={location.name}
        onToggle={() => setDrawerOpen((open) => !open)}
      />

      {drawerOpen && (
        <LocationDrawer
          location={location}
          cityQuery={cityQuery}
          citySearching={citySearching}
          geolocating={geolocating}
          onCityQueryChange={setCityQuery}
          onCitySearch={handleCitySearch}
          onFieldChange={handleFieldChange}
          onUseGeolocation={() => handleGeolocation()}
        />
      )}

      {selectedObject && (
        <ObjectInfoPanel
          name={selectedObjectName}
          details={objectDetails}
          wikipediaDescription={wikipediaDescription}
          loadingWikipedia={loadingWikipedia}
          onClose={() => setSelectedObject(null)}
          onAddToFavorites={handleAddToFavorites}
          favoriteToast={favoriteToast}
          favoriting={favoriting}
        />
      )}

      {stel && <ControlsBar stel={stel} />}
    </div>
  );
}
