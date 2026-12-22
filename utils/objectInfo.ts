import { UNKNOWN_OBJECT_NAME } from "../constants";
import type { ObjectDetail, StelEngine, StelObject } from "../types";

export function getObjectName(obj: StelObject | null | undefined): string {
  if (!obj) return UNKNOWN_OBJECT_NAME;
  try {
    const designations = obj.designations?.();
    if (designations && designations.length > 0) {
      return designations[0].replace(/^NAME /, "");
    }
    return obj.getEnglishName?.() || obj.getNameI18n?.() || UNKNOWN_OBJECT_NAME;
  } catch {
    return UNKNOWN_OBJECT_NAME;
  }
}

function getTypeDetail(obj: StelObject, stel: StelEngine): ObjectDetail | null {
  const code = obj.jsonData?.types?.[0];
  const type = (code && stel.otypeToStr?.(code)) || obj.getType?.() || obj.getObjectType?.();
  return type ? { key: "Type", value: type } : null;
}

function getMagnitudeDetail(obj: StelObject, stel: StelEngine): ObjectDetail | null {
  const magnitude = obj.getInfo?.("vmag") ?? obj.getVMagnitude?.(stel.core);
  if (magnitude === undefined || magnitude === null) return null;
  return { key: "Magnitude", value: magnitude.toFixed(2) };
}

/** Converts ICRF radec into apparent RA/Dec strings for the current observer. */
function getCoordinateDetails(obj: StelObject, stel: StelEngine): ObjectDetail[] {
  const radec = obj.getInfo?.("radec");
  if (!radec || !stel.c2s || !stel.convertFrame) return [];

  try {
    const converted = stel.convertFrame(stel.core.observer, "ICRF", "CIRS", radec);
    const spherical = stel.c2s(converted);
    // The engine works in radians.
    const ra = (stel.anp(spherical[0]) * 12) / Math.PI;
    const dec = (stel.anpm(spherical[1]) * 180) / Math.PI;

    const raHours = Math.floor(ra);
    const raMinutes = Math.floor((ra % 1) * 60);
    const decDegrees = Math.floor(Math.abs(dec));
    const decMinutes = Math.floor((Math.abs(dec) % 1) * 60);
    const decSign = dec >= 0 ? "+" : "-";

    return [
      {
        key: "Right ascension",
        value: `${String(raHours).padStart(2, "0")}h ${String(raMinutes).padStart(2, "0")}m`,
      },
      {
        key: "Declination",
        value: `${decSign}${String(decDegrees).padStart(2, "0")}° ${String(decMinutes).padStart(2, "0")}'`,
      },
    ];
  } catch (e) {
    console.warn("Could not calculate coordinates:", e);
    return [];
  }
}

const KM_PER_AU = 149_597_871;
const AU_PER_LIGHT_YEAR = 63_241;

/** The engine gives distances in astronomical units. */
function formatDistance(au: number): string {
  if (au < 0.1) return `${Math.round(au * KM_PER_AU).toLocaleString("en-US")} km`;
  if (au < 1000) return `${au.toFixed(2)} AU`;
  const lightYears = au / AU_PER_LIGHT_YEAR;
  return `${lightYears.toLocaleString("en-US", { maximumFractionDigits: lightYears < 100 ? 1 : 0 })} light-years`;
}

function getDistanceDetail(obj: StelObject): ObjectDetail | null {
  const distance = obj.getInfo?.("distance");
  if (distance === undefined || distance === null) return null;
  return { key: "Distance", value: formatDistance(distance) };
}

function getConstellationDetail(obj: StelObject): ObjectDetail | null {
  const constellation = obj.getInfo?.("constellation");
  return constellation ? { key: "Constellation", value: constellation } : null;
}

function getAlternateNamesDetail(obj: StelObject): ObjectDetail | null {
  const designations = obj.designations?.();
  if (!designations || designations.length <= 1) return null;
  const altNames = designations
    .slice(1, 3)
    .map((d) => d.replace(/^(NAME|\*+) /, ""))
    .join(", ");
  return altNames ? { key: "Also known as", value: altNames } : null;
}

/**
 * Builds the astronomical-data rows shown in the object info panel.
 * Each fact is its own small, independently testable function; add a new
 * fact by writing one function and adding it to the list below.
 */
export function getObjectDetails(
  obj: StelObject | null | undefined,
  stel: StelEngine | null
): ObjectDetail[] {
  if (!obj || !stel) return [];

  try {
    const details: Array<ObjectDetail | null> = [
      getTypeDetail(obj, stel),
      getMagnitudeDetail(obj, stel),
      ...getCoordinateDetails(obj, stel),
      getDistanceDetail(obj),
      getConstellationDetail(obj),
      getAlternateNamesDetail(obj),
    ];
    return details.filter((d): d is ObjectDetail => d !== null);
  } catch (e) {
    console.warn("Error getting object info:", e);
    return [{ key: "Error", value: "Could not retrieve object information" }];
  }
}
