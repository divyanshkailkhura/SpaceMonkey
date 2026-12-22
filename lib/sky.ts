/**
 * Low-precision Sun and Moon positions (about a degree), enough to draw tonight's
 * twilight and the Moon's phase without loading the star-map engine.
 */
const RAD = Math.PI / 180;
const DAY = 86_400_000;

const sin = (deg: number) => Math.sin(deg * RAD);
const cos = (deg: number) => Math.cos(deg * RAD);
const wrap = (deg: number) => ((deg % 360) + 360) % 360;
/** Days since J2000.0. */
const daysSinceEpoch = (date: Date) => date.getTime() / DAY + 2440587.5 - 2451545;

function sunLongitude(d: number) {
  const g = 357.529 + 0.98560028 * d;
  return wrap(280.459 + 0.98564736 * d + 1.915 * sin(g) + 0.02 * sin(2 * g));
}

function moonEcliptic(d: number) {
  const anomaly = 134.963 + 13.064993 * d;
  const elongation = 297.85 + 12.190749 * d;
  const sunAnomaly = 357.529 + 0.98560028 * d;
  return {
    lon: wrap(
      218.316 + 13.176396 * d + 6.289 * sin(anomaly) + 1.274 * sin(2 * elongation - anomaly) +
        0.658 * sin(2 * elongation) - 0.186 * sin(sunAnomaly)
    ),
    lat: 5.128 * sin(93.272 + 13.22935 * d),
  };
}

function hourAngleAndAltitude(d: number, lon: number, lat: number, latitude: number, longitude: number) {
  const e = 23.439;
  const ra = Math.atan2(sin(lon) * cos(e) - Math.tan(lat * RAD) * sin(e), cos(lon)) / RAD;
  const dec = Math.asin(sin(lat) * cos(e) + cos(lat) * sin(e) * sin(lon)) / RAD;
  const hourAngle = wrap(280.46061837 + 360.98564736629 * d + longitude - ra);
  const altitude = Math.asin(sin(latitude) * sin(dec) + cos(latitude) * cos(dec) * cos(hourAngle)) / RAD;
  return { hourAngle, altitude };
}

function sunAt(date: Date, latitude: number, longitude: number) {
  const d = daysSinceEpoch(date);
  return hourAngleAndAltitude(d, sunLongitude(d), 0, latitude, longitude);
}

function moonAltitude(date: Date, latitude: number, longitude: number) {
  const d = daysSinceEpoch(date);
  const { lon, lat } = moonEcliptic(d);
  return hourAngleAndAltitude(d, lon, lat, latitude, longitude).altitude;
}

const PHASES = [
  "New moon", "Waxing crescent", "First quarter", "Waxing gibbous",
  "Full moon", "Waning gibbous", "Last quarter", "Waning crescent",
];

export interface MoonPhase {
  /** 0 at new moon, 0.5 at full moon, up to 1 at the next new moon. */
  cycle: number;
  /** Lit share of the disc, 0 to 1. */
  lit: number;
  name: string;
}

export function moonPhase(date: Date): MoonPhase {
  const d = daysSinceEpoch(date);
  const elongation = wrap(moonEcliptic(d).lon - sunLongitude(d));
  return {
    cycle: elongation / 360,
    lit: (1 - cos(elongation)) / 2,
    name: PHASES[Math.round(elongation / 45) % 8],
  };
}

/** The lit part of the Moon as an SVG path on a disc of radius 10 at the origin, as seen from the northern hemisphere. */
export function moonPath(date: Date): string {
  const { cycle, lit } = moonPhase(date);
  const limb = cycle < 0.5 ? 1 : 0;
  const terminator = lit > 0.5 ? limb : 1 - limb;
  const bulge = (Math.abs(1 - 2 * lit) * 10).toFixed(2);
  return `M0 -10A10 10 0 0 ${limb} 0 10A${bulge} 10 0 0 ${terminator} 0 -10Z`;
}

export interface NightPoint {
  time: Date;
  sun: number;
  moon: number;
}

export interface Night {
  points: NightPoint[];
  sunset: Date | null;
  sunrise: Date | null;
  /** The Sun more than 18 degrees down: as dark as the sky gets. */
  darkFrom: Date | null;
  darkUntil: Date | null;
}

const STEP_MINUTES = 10;

/** The night in progress, or the next one, from solar noon to solar noon at the place. */
export function nightAt(now: Date, latitude: number, longitude: number): Night {
  const { hourAngle, altitude } = sunAt(now, latitude, longitude);
  const sinceNoon = (hourAngle / 360) * DAY;
  const beforeNoonInDaylight = hourAngle > 180 && altitude > -0.833;
  const start = now.getTime() - sinceNoon + (beforeNoonInDaylight ? DAY : 0);

  const points: NightPoint[] = [];
  for (let m = 0; m <= 1440; m += STEP_MINUTES) {
    const time = new Date(start + m * 60_000);
    points.push({ time, sun: sunAt(time, latitude, longitude).altitude, moon: moonAltitude(time, latitude, longitude) });
  }

  const crossing = (limit: number, falling: boolean) => {
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1].sun - limit;
      const b = points[i].sun - limit;
      if (falling ? a > 0 && b <= 0 : a < 0 && b >= 0) {
        const share = a / (a - b);
        return new Date(points[i - 1].time.getTime() + share * STEP_MINUTES * 60_000);
      }
    }
    return null;
  };

  return {
    points,
    sunset: crossing(-0.833, true),
    sunrise: crossing(-0.833, false),
    darkFrom: crossing(-18, true),
    darkUntil: crossing(-18, false),
  };
}
