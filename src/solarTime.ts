import { fetchTrueSolarTime } from "./apiClient.js";

export interface TrueSolarTimeResult {
  source: "taijora-api" | "local-astronomy";
  clockTime: string;
  trueSolarTime: string;
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  latitude?: number;
  longitude: number;
  location?: string;
  timezone?: string;
  utcOffsetHours: number;
  standardMeridian: number;
  longitudeOffsetMinutes: number;
  equationOfTimeMinutes: number;
  totalOffsetMinutes: number;
  originalHourBranch?: string;
  correctedHourBranch?: string;
  hourBranchChanged?: boolean;
  nearHourBoundary?: boolean;
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function dayOfYear(year: number, month: number, day: number): number {
  const start = Date.UTC(year, 0, 1);
  const current = Date.UTC(year, month - 1, day);
  return Math.floor((current - start) / 86_400_000) + 1;
}

function parseDateTime(dt: string): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
} | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/.exec(dt.trim());
  if (!match) return null;
  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
    hour: Number(match[4]),
    minute: Number(match[5]),
    second: match[6] ? Number(match[6]) : 0,
  };
}

/**
 * Astronomical approximation of Equation of Time (in minutes).
 */
export function equationOfTimeMinutes(year: number, month: number, day: number): number {
  const n = dayOfYear(year, month, day);
  const b = ((2 * Math.PI) / 365) * (n - 81);
  return 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
}

/**
 * Converts local civil clock time to True Solar Time (真太阳时) locally
 * using longitude offset relative to the timezone's standard meridian plus the Equation of Time.
 */
export function calculateTrueSolarTime(params: {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second?: number;
  latitude?: number;
  longitude: number;
  utcOffsetHours: number;
  location?: string;
}): TrueSolarTimeResult {
  const sec = params.second ?? 0;
  const standardMeridian = params.utcOffsetHours * 15;
  const longitudeOffsetMinutes = (params.longitude - standardMeridian) * 4;
  const eotMinutes = equationOfTimeMinutes(params.year, params.month, params.day);
  const totalOffsetMinutes = longitudeOffsetMinutes + eotMinutes;

  const baseMs = Date.UTC(
    params.year,
    params.month - 1,
    params.day,
    params.hour,
    params.minute,
    sec,
  );
  const adjusted = new Date(baseMs + Math.round(totalOffsetMinutes * 60_000));

  const y = adjusted.getUTCFullYear();
  const m = adjusted.getUTCMonth() + 1;
  const d = adjusted.getUTCDate();
  const h = adjusted.getUTCHours();
  const min = adjusted.getUTCMinutes();
  const s = adjusted.getUTCSeconds();

  return {
    source: "local-astronomy",
    clockTime: `${params.year}-${pad2(params.month)}-${pad2(params.day)} ${pad2(params.hour)}:${pad2(params.minute)}:${pad2(sec)}`,
    trueSolarTime: `${y}-${pad2(m)}-${pad2(d)} ${pad2(h)}:${pad2(min)}:${pad2(s)}`,
    year: y,
    month: m,
    day: d,
    hour: h,
    minute: min,
    second: s,
    latitude: params.latitude,
    longitude: params.longitude,
    location: params.location,
    utcOffsetHours: params.utcOffsetHours,
    standardMeridian,
    longitudeOffsetMinutes: Number(longitudeOffsetMinutes.toFixed(2)),
    equationOfTimeMinutes: Number(eotMinutes.toFixed(2)),
    totalOffsetMinutes: Number(totalOffsetMinutes.toFixed(2)),
  };
}

/**
 * Resolves True Solar Time by calling Taijora's public endpoint first (which includes historical DST
 * and IANA timezone lookup), and silently falling back to local astronomical calculation.
 */
export async function resolveTrueSolarTime(params: {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute?: number;
  latitude?: number;
  longitude: number;
  utcOffsetHours?: number;
  location?: string;
}): Promise<TrueSolarTimeResult> {
  const minute = params.minute ?? 0;
  const lat = params.latitude ?? 0;

  const remote = await fetchTrueSolarTime({
    year: params.year,
    month: params.month,
    day: params.day,
    hour: params.hour,
    minute,
    lat,
    lng: params.longitude,
    location: params.location,
  });

  if (remote?.corrected_datetime) {
    const parsed = parseDateTime(remote.corrected_datetime);
    if (parsed) {
      const utcOffsetHours =
        typeof remote.utc_offset_seconds === "number"
          ? Number((remote.utc_offset_seconds / 3600).toFixed(2))
          : (params.utcOffsetHours ?? Math.round(params.longitude / 15));
      const standardMeridian = utcOffsetHours * 15;
      const longitudeOffsetMinutes = Number(
        (remote.longitude_correction_minutes ?? (params.longitude - standardMeridian) * 4).toFixed(2),
      );
      const eotMinutes = Number(
        (remote.equation_of_time_minutes ?? equationOfTimeMinutes(params.year, params.month, params.day)).toFixed(2),
      );
      const totalOffsetMinutes = Number(
        (remote.offset_minutes ?? longitudeOffsetMinutes + eotMinutes).toFixed(2),
      );

      return {
        source: "taijora-api",
        clockTime:
          remote.local_datetime ??
          `${params.year}-${pad2(params.month)}-${pad2(params.day)} ${pad2(params.hour)}:${pad2(minute)}`,
        trueSolarTime: remote.corrected_datetime,
        year: parsed.year,
        month: parsed.month,
        day: parsed.day,
        hour: parsed.hour,
        minute: parsed.minute,
        second: parsed.second,
        latitude: params.latitude,
        longitude: params.longitude,
        location: params.location,
        timezone: remote.timezone,
        utcOffsetHours,
        standardMeridian,
        longitudeOffsetMinutes,
        equationOfTimeMinutes: eotMinutes,
        totalOffsetMinutes,
        originalHourBranch: remote.original_hour_branch,
        correctedHourBranch: remote.corrected_hour_branch,
        hourBranchChanged: remote.hour_branch_changed,
        nearHourBoundary: remote.near_hour_boundary,
      };
    }
  }

  const fallbackUtcOffset = params.utcOffsetHours ?? Math.round(params.longitude / 15);
  return calculateTrueSolarTime({
    year: params.year,
    month: params.month,
    day: params.day,
    hour: params.hour,
    minute,
    latitude: params.latitude,
    longitude: params.longitude,
    utcOffsetHours: fallbackUtcOffset,
    location: params.location,
  });
}
