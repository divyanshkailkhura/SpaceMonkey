import { useEffect, useRef, useState } from "react";
import {
  DATA_SOURCES,
  FONTS,
  STELLARIUM_SCRIPT_SRC,
  STELLARIUM_WASM_SRC,
} from "../constants";
import type { ObserverLocation, StelCore, StelEngine, StelObject } from "../types";

const RADIANS_PER_DEGREE = Math.PI / 180;

/** The app keeps places in degrees and metres; the engine's observer takes radians and `elevation`. */
function applyLocation(core: StelCore, location: ObserverLocation) {
  core.observer.latitude = location.latitude * RADIANS_PER_DEGREE;
  core.observer.longitude = location.longitude * RADIANS_PER_DEGREE;
  core.observer.elevation = location.altitude;
}

/** Opens on the sky rather than the field under it, with every constellation drawn and named. */
function applyInitialView(core: StelCore) {
  core.observer.pitch = 35 * RADIANS_PER_DEGREE;
  core.constellations.lines_visible = true;
  core.constellations.labels_visible = true;
  core.constellations.show_only_pointed = false;
}

function registerDataSources(core: StelCore) {
  DATA_SOURCES.forEach(({ subsystem, url, key }) => {
    const module = core[subsystem] as StelCore["dsos"] | undefined;
    module?.addDataSource?.(key ? { url, key } : { url });
  });
}

/**
 * Only call this once the engine has drawn a frame. It creates its renderer on the first one, and
 * installing a font before that crashes the WASM with "memory access out of bounds".
 */
function applyFonts(engine: StelEngine) {
  FONTS.forEach(({ name, url, scale }) => {
    engine.setFont(name, url, scale).catch((e) => console.warn(`Font "${name}" not loaded, using the engine's own:`, e));
  });
}

interface UseStellariumEngineArgs {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  initialLocation: ObserverLocation;
  onSelectionChange: (obj: StelObject | null) => void;
}

/**
 * Loads the Stellarium Web Engine script + WASM, initializes the observer,
 * data sources and fonts, and keeps `stel` in sync with the engine's own
 * "change" events (used both to trigger re-renders and to report new
 * object selections).
 *
 * `initialLocation` is only read once, at engine startup — later location
 * edits should flow through `useSyncObserverLocation` instead, so this
 * effect never needs to re-run just because the user typed a new latitude.
 */
export function useStellariumEngine({
  canvasRef,
  initialLocation,
  onSelectionChange,
}: UseStellariumEngineArgs) {
  const [stel, setStel] = useState<StelEngine | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const initialLocationRef = useRef(initialLocation);
  const onSelectionChangeRef = useRef(onSelectionChange);
  useEffect(() => {
    onSelectionChangeRef.current = onSelectionChange;
  }, [onSelectionChange]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    let cancelled = false;
    const script = document.createElement("script");
    script.src = STELLARIUM_SCRIPT_SRC;
    script.async = true;

    script.onload = () => {
      // Unmounted while loading: there is no canvas left to draw on.
      if (cancelled) return;
      if (!window.StelWebEngine) {
        setError("Stellarium engine missing");
        return;
      }

      window.StelWebEngine({
        wasmFile: STELLARIUM_WASM_SRC,
        canvas: canvasRef.current,
        translateFn: (_domain: string, str: string) => str,
        onReady: (engine: StelEngine) => {
          try {
            applyLocation(engine.core, initialLocationRef.current);
            applyInitialView(engine.core);
            registerDataSources(engine.core);

            let fontsApplied = false;
            engine.change((_obj: any, attr: string) => {
              // "fps" changes from inside every drawn frame, so the first one means the renderer is there.
              if (attr === "fps" && !fontsApplied) {
                fontsApplied = true;
                applyFonts(engine);
              }
              if (attr === "hovered") return;
              setStel({ ...engine });
              if (attr === "selection") {
                onSelectionChangeRef.current(engine.core.selection);
              }
            });

            setStel(engine);
          } catch (e) {
            console.error(e);
            setError("Failed to initialise Stellarium data");
          } finally {
            setLoading(false);
          }
        },
      });
    };

    script.onerror = () => {
      setError("Failed to load Stellarium script");
      setLoading(false);
    };
    document.body.appendChild(script);

    return () => {
      cancelled = true;
      document.body.removeChild(script);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clearError = () => setError(null);

  return { stel, error, clearError, loading };
}

/** Pushes user-edited location state into the live engine observer. */
export function useSyncObserverLocation(stel: StelEngine | null, location: ObserverLocation) {
  useEffect(() => {
    if (!stel?.core?.observer) return;
    applyLocation(stel.core, location);
  }, [stel, location]);
}