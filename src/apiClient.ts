const TAIJORA_API_BASE = "https://taijora.com";
const REQUEST_TIMEOUT_MS = 5000;
const USER_AGENT = "taijora-bazi-mcp/0.1.0";

interface TaijoraEnvelope<T> {
  code?: number;
  msg?: string;
  data?: T;
}

export interface RemoteTrueSolarTimeData {
  timezone?: string;
  utc_offset_seconds?: number;
  longitude_correction_minutes?: number;
  equation_of_time_minutes?: number;
  offset_minutes?: number;
  corrected_datetime?: string;
  local_datetime?: string;
  day_offset?: number;
  original_hour_branch?: string;
  corrected_hour_branch?: string;
  hour_branch_changed?: boolean;
  near_hour_boundary?: boolean;
}

export interface RemoteChineseAstrologyData {
  solar_date?: string;
  hour_known?: boolean;
  zodiac_year?: number;
  lichun_adjusted?: boolean;
  zodiac_key?: string;
  zodiac_name?: string;
  year_element?: string;
  fixed_element?: string;
  polarity?: string;
  title?: string;
  day_master?: string;
  day_master_element?: string;
  day_master_polarity?: string;
  day_master_summary?: string;
  strongest_element?: string;
  weakest_element?: string;
  missing_elements?: string[];
  strengths?: string[];
  watchouts?: string[];
  best_matches?: string[];
  challenging_matches?: string[];
}

export interface RemoteZodiacPerson {
  zodiac_key?: string;
  zodiac_name?: string;
  element?: string;
  polarity?: string;
  title?: string;
  lichun_adjusted?: boolean;
}

export interface RemoteZodiacCompatibilityData {
  person_a?: RemoteZodiacPerson;
  person_b?: RemoteZodiacPerson;
  overall_score?: number;
  love_score?: number;
  work_score?: number;
  communication_score?: number;
  relation_type?: string;
  relation_label?: string;
  verdict?: string;
  summary?: string;
  element_note?: string;
  strengths?: string[];
  challenges?: string[];
  advice?: string[];
}

export interface RemoteAlmanacResult {
  yangli?: string;
  yinli?: string;
  ganzhi?: {
    yeargan?: string;
    yearzhi?: string;
    monthgan?: string;
    monthzhi?: string;
    daygan?: string;
    dayzhi?: string;
    timegan?: string;
    timezhi?: string;
  };
  wuxing?: string;
  chongsha?: string;
  baiji?: string;
  xingxiu?: string;
  guishenfangwei?: string;
  xishenfangwei?: string;
  fushenfangwei?: string;
  caishenfangwei?: string;
  zhixing?: string;
  jishen?: string;
  xiongshen?: string;
  yi?: string;
  ji?: string;
  xingqi?: string;
  jieqi?: string;
  tianshen?: string;
  huanghei?: string;
  jixiong?: string;
}

interface RemoteToolQueryData {
  tool_slug?: string;
  cached?: boolean;
  result?: RemoteAlmanacResult;
}

async function postTaijoraApi<T>(
  path: string,
  payload: Record<string, unknown>,
): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${TAIJORA_API_BASE}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Country-Key": "US",
        "User-Agent": USER_AGENT,
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!response.ok) {
      return null;
    }

    const parsed = (await response.json()) as TaijoraEnvelope<T>;
    if (parsed.code !== 100000 || !parsed.data) {
      return null;
    }

    return parsed.data;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchTrueSolarTime(params: {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  lat: number;
  lng: number;
  location?: string;
}): Promise<RemoteTrueSolarTimeData | null> {
  return postTaijoraApi<RemoteTrueSolarTimeData>("/calculate_true_solar_time", {
    year: params.year,
    month: params.month,
    day: params.day,
    hour: params.hour,
    minute: params.minute,
    lat: params.lat,
    lng: params.lng,
    location: params.location ?? "",
  });
}

export async function fetchChineseAstrology(params: {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
}): Promise<RemoteChineseAstrologyData | null> {
  return postTaijoraApi<RemoteChineseAstrologyData>("/calculate_chinese_astrology", {
    year: params.year,
    month: params.month,
    day: params.day,
    hour: params.hour,
    minute: params.minute,
  });
}

export async function fetchZodiacCompatibility(params: {
  signA?: string;
  signB?: string;
  dateA?: { year: number; month: number; day: number };
  dateB?: { year: number; month: number; day: number };
}): Promise<RemoteZodiacCompatibilityData | null> {
  const payload: Record<string, unknown> = {};

  if (params.dateA) {
    payload.date_a = {
      year: params.dateA.year,
      month: params.dateA.month,
      day: params.dateA.day,
    };
  } else if (params.signA) {
    payload.sign_a = params.signA;
  }

  if (params.dateB) {
    payload.date_b = {
      year: params.dateB.year,
      month: params.dateB.month,
      day: params.dateB.day,
    };
  } else if (params.signB) {
    payload.sign_b = params.signB;
  }

  if (!("sign_a" in payload || "date_a" in payload) || !("sign_b" in payload || "date_b" in payload)) {
    return null;
  }

  return postTaijoraApi<RemoteZodiacCompatibilityData>("/zodiac_compatibility", payload);
}

export async function fetchAlmanac(date: string): Promise<RemoteAlmanacResult | null> {
  const data = await postTaijoraApi<RemoteToolQueryData>("/tool_query", {
    tool_slug: "almanac",
    params: {
      title_laohuangli: date,
    },
  });
  return data?.result ?? null;
}
