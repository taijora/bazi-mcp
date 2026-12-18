import { Solar } from "lunar-typescript";
import {
  fetchAlmanac,
  fetchChineseAstrology,
  fetchTrueSolarTime,
  fetchZodiacCompatibility,
} from "./apiClient.js";
import { calculateTrueSolarTime, type TrueSolarTimeResult } from "./solarTime.js";

export const ZODIAC_KEYS = [
  "rat",
  "ox",
  "tiger",
  "rabbit",
  "dragon",
  "snake",
  "horse",
  "goat",
  "monkey",
  "rooster",
  "dog",
  "pig",
] as const;

export type ZodiacKey = (typeof ZODIAC_KEYS)[number];

const STEM_META: Record<string, { pinyin: string; element: string; polarity: "Yang" | "Yin" }> = {
  甲: { pinyin: "Jia", element: "Wood", polarity: "Yang" },
  乙: { pinyin: "Yi", element: "Wood", polarity: "Yin" },
  丙: { pinyin: "Bing", element: "Fire", polarity: "Yang" },
  丁: { pinyin: "Ding", element: "Fire", polarity: "Yin" },
  戊: { pinyin: "Wu", element: "Earth", polarity: "Yang" },
  己: { pinyin: "Ji", element: "Earth", polarity: "Yin" },
  庚: { pinyin: "Geng", element: "Metal", polarity: "Yang" },
  辛: { pinyin: "Xin", element: "Metal", polarity: "Yin" },
  壬: { pinyin: "Ren", element: "Water", polarity: "Yang" },
  癸: { pinyin: "Gui", element: "Water", polarity: "Yin" },
};

const BRANCH_META: Record<
  string,
  { pinyin: string; animal: string; zodiacKey: ZodiacKey; element: string; polarity: "Yang" | "Yin" }
> = {
  子: { pinyin: "Zi", animal: "Rat", zodiacKey: "rat", element: "Water", polarity: "Yang" },
  丑: { pinyin: "Chou", animal: "Ox", zodiacKey: "ox", element: "Earth", polarity: "Yin" },
  寅: { pinyin: "Yin", animal: "Tiger", zodiacKey: "tiger", element: "Wood", polarity: "Yang" },
  卯: { pinyin: "Mao", animal: "Rabbit", zodiacKey: "rabbit", element: "Wood", polarity: "Yin" },
  辰: { pinyin: "Chen", animal: "Dragon", zodiacKey: "dragon", element: "Earth", polarity: "Yang" },
  巳: { pinyin: "Si", animal: "Snake", zodiacKey: "snake", element: "Fire", polarity: "Yin" },
  午: { pinyin: "Wu", animal: "Horse", zodiacKey: "horse", element: "Fire", polarity: "Yang" },
  未: { pinyin: "Wei", animal: "Goat", zodiacKey: "goat", element: "Earth", polarity: "Yin" },
  申: { pinyin: "Shen", animal: "Monkey", zodiacKey: "monkey", element: "Metal", polarity: "Yang" },
  酉: { pinyin: "You", animal: "Rooster", zodiacKey: "rooster", element: "Metal", polarity: "Yin" },
  戌: { pinyin: "Xu", animal: "Dog", zodiacKey: "dog", element: "Earth", polarity: "Yang" },
  亥: { pinyin: "Hai", animal: "Pig", zodiacKey: "pig", element: "Water", polarity: "Yin" },
};

const ZODIAC_INFO: Record<
  ZodiacKey,
  { name: string; branch: string; fixedElement: string; polarity: "Yang" | "Yin" }
> = {
  rat: { name: "Rat", branch: "子", fixedElement: "Water", polarity: "Yang" },
  ox: { name: "Ox", branch: "丑", fixedElement: "Earth", polarity: "Yin" },
  tiger: { name: "Tiger", branch: "寅", fixedElement: "Wood", polarity: "Yang" },
  rabbit: { name: "Rabbit", branch: "卯", fixedElement: "Wood", polarity: "Yin" },
  dragon: { name: "Dragon", branch: "辰", fixedElement: "Earth", polarity: "Yang" },
  snake: { name: "Snake", branch: "巳", fixedElement: "Fire", polarity: "Yin" },
  horse: { name: "Horse", branch: "午", fixedElement: "Fire", polarity: "Yang" },
  goat: { name: "Goat", branch: "未", fixedElement: "Earth", polarity: "Yin" },
  monkey: { name: "Monkey", branch: "申", fixedElement: "Metal", polarity: "Yang" },
  rooster: { name: "Rooster", branch: "酉", fixedElement: "Metal", polarity: "Yin" },
  dog: { name: "Dog", branch: "戌", fixedElement: "Earth", polarity: "Yang" },
  pig: { name: "Pig", branch: "亥", fixedElement: "Water", polarity: "Yin" },
};

const TEN_GOD_EN: Record<string, string> = {
  比肩: "Friend (Bi Jian)",
  劫财: "Rob Wealth (Jie Cai)",
  食神: "Eating God (Shi Shen)",
  伤官: "Hurting Officer (Shang Guan)",
  偏财: "Indirect Wealth (Pian Cai)",
  正财: "Direct Wealth (Zheng Cai)",
  七杀: "Seven Killings (Qi Sha)",
  正官: "Direct Officer (Zheng Guan)",
  偏印: "Indirect Resource (Pian Yin)",
  正印: "Direct Resource (Zheng Yin)",
  日主: "Day Master (Ri Zhu)",
};

export interface PillarInfo {
  label: string;
  ganZhi: string;
  stem: string;
  stemEnglish: string;
  branch: string;
  branchEnglish: string;
  tenGodStem: string;
  hiddenStems: string[];
  tenGodBranches: string[];
  wuXing: string;
  naYin: string;
}

export interface BaziChartInput {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute?: number;
  gender: "male" | "female";
  latitude?: number;
  longitude?: number;
  utcOffsetHours?: number;
  location?: string;
}

export interface BaziOfficialInsights {
  source: "taijora-api";
  title?: string;
  dayMasterSummary?: string;
  strongestElement?: string;
  weakestElement?: string;
  missingElements?: string[];
  strengths?: string[];
  watchouts?: string[];
  bestMatches?: string[];
  challengingMatches?: string[];
}

export interface BaziChartOutput {
  inputSummary: {
    gender: "male" | "female";
    clockTime: string;
    trueSolarTimeApplied: boolean;
    trueSolarTimeDetails?: TrueSolarTimeResult;
    lunarDate: string;
    solarTermContext: {
      previousJieQi: string;
      nextJieQi: string;
    };
  };
  dayMaster: {
    stem: string;
    english: string;
    element: string;
    polarity: string;
  };
  pillars: {
    year: PillarInfo;
    month: PillarInfo;
    day: PillarInfo;
    hour: PillarInfo;
  };
  fiveElementsCount: Record<"Wood" | "Fire" | "Earth" | "Metal" | "Water", number>;
  luckPillars: Array<{
    index: number;
    startYear: number;
    startAge: number;
    ganZhi: string;
  }>;
  officialInsights?: BaziOfficialInsights;
  taijoraLinks: {
    interactiveChart: string;
    inDepthLifeBookReport: string;
    annualFortune2027Report: string;
    compatibilityReport: string;
  };
}

export interface ZodiacDateInput {
  year: number;
  month: number;
  day: number;
}

export interface ZodiacCompatibilityInput {
  signA?: ZodiacKey;
  signB?: ZodiacKey;
  dateA?: ZodiacDateInput;
  dateB?: ZodiacDateInput;
}

export interface ZodiacCompatibilityOutput {
  source: "taijora-api" | "local-rules";
  personA: {
    zodiacKey: string;
    zodiacName: string;
    element: string;
    polarity: string;
    title: string;
    liChunAdjusted: boolean;
  };
  personB: {
    zodiacKey: string;
    zodiacName: string;
    element: string;
    polarity: string;
    title: string;
    liChunAdjusted: boolean;
  };
  scores: {
    overall: number;
    love: number;
    work: number;
    communication: number;
  };
  relationType: string;
  relationLabel: string;
  verdict: string;
  summary: string;
  elementNote: string;
  strengths: string[];
  challenges: string[];
  advice: string[];
  taijoraLinks: {
    freeTool: string;
    deepSynastryReport: string;
  };
}

export interface ChineseAlmanacOutput {
  source: "taijora-api+local" | "local-lunar";
  gregorianDate: string;
  weekday: string;
  lunarDate: string;
  ganZhi: {
    year: string;
    month: string;
    day: string;
  };
  wuXing: string;
  chongSha: string;
  solarTerm: string;
  suitable: string[];
  avoid: string[];
  officerDay?: string;
  auspiciousStatus?: string;
  auspiciousDeity?: string;
  goodSpirits?: string[];
  badSpirits?: string[];
  pengZuTaboo?: string;
  deityDirections?: {
    wealth?: string;
    joy?: string;
    blessing?: string;
    noble?: string;
  };
  taijoraLink: string;
}

function formatStem(stem: string): string {
  const m = STEM_META[stem];
  return m ? `${m.pinyin} (${m.polarity} ${m.element})` : stem;
}

function formatBranch(branch: string): string {
  const m = BRANCH_META[branch];
  return m ? `${m.pinyin} (${m.animal}, ${m.element})` : branch;
}

function formatTenGod(tg: string): string {
  return TEN_GOD_EN[tg] ? `${tg} · ${TEN_GOD_EN[tg]}` : tg;
}

function parseRemoteDateTime(dt: string): {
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

function splitChineseList(value?: string): string[] {
  if (!value) return [];
  return value
    .split(/[\s,，、]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function computeLocalChartCore(params: {
  input: BaziChartInput;
  calcY: number;
  calcM: number;
  calcD: number;
  calcH: number;
  calcMin: number;
  calcSec: number;
  solarDetails?: TrueSolarTimeResult;
}): BaziChartOutput {
  const { input, calcY, calcM, calcD, calcH, calcMin, calcSec, solarDetails } = params;
  const minute = input.minute ?? 0;

  const solar = Solar.fromYmdHms(calcY, calcM, calcD, calcH, calcMin, calcSec);
  const lunar = solar.getLunar();
  const eightChar = lunar.getEightChar();
  // Standard BaZi school: 23:00-23:59 transitions to next day's stem-branch (sect = 1)
  eightChar.setSect(1);

  const yearPillar: PillarInfo = {
    label: "Year Pillar (年柱)",
    ganZhi: eightChar.getYear(),
    stem: eightChar.getYearGan(),
    stemEnglish: formatStem(eightChar.getYearGan()),
    branch: eightChar.getYearZhi(),
    branchEnglish: formatBranch(eightChar.getYearZhi()),
    tenGodStem: formatTenGod(eightChar.getYearShiShenGan()),
    hiddenStems: eightChar.getYearHideGan(),
    tenGodBranches: eightChar.getYearShiShenZhi().map(formatTenGod),
    wuXing: eightChar.getYearWuXing(),
    naYin: eightChar.getYearNaYin(),
  };

  const monthPillar: PillarInfo = {
    label: "Month Pillar (月柱)",
    ganZhi: eightChar.getMonth(),
    stem: eightChar.getMonthGan(),
    stemEnglish: formatStem(eightChar.getMonthGan()),
    branch: eightChar.getMonthZhi(),
    branchEnglish: formatBranch(eightChar.getMonthZhi()),
    tenGodStem: formatTenGod(eightChar.getMonthShiShenGan()),
    hiddenStems: eightChar.getMonthHideGan(),
    tenGodBranches: eightChar.getMonthShiShenZhi().map(formatTenGod),
    wuXing: eightChar.getMonthWuXing(),
    naYin: eightChar.getMonthNaYin(),
  };

  const dayPillar: PillarInfo = {
    label: "Day Pillar (日柱)",
    ganZhi: eightChar.getDay(),
    stem: eightChar.getDayGan(),
    stemEnglish: formatStem(eightChar.getDayGan()),
    branch: eightChar.getDayZhi(),
    branchEnglish: formatBranch(eightChar.getDayZhi()),
    tenGodStem: formatTenGod("日主"),
    hiddenStems: eightChar.getDayHideGan(),
    tenGodBranches: eightChar.getDayShiShenZhi().map(formatTenGod),
    wuXing: eightChar.getDayWuXing(),
    naYin: eightChar.getDayNaYin(),
  };

  const hourPillar: PillarInfo = {
    label: "Hour Pillar (时柱)",
    ganZhi: eightChar.getTime(),
    stem: eightChar.getTimeGan(),
    stemEnglish: formatStem(eightChar.getTimeGan()),
    branch: eightChar.getTimeZhi(),
    branchEnglish: formatBranch(eightChar.getTimeZhi()),
    tenGodStem: formatTenGod(eightChar.getTimeShiShenGan()),
    hiddenStems: eightChar.getTimeHideGan(),
    tenGodBranches: eightChar.getTimeShiShenZhi().map(formatTenGod),
    wuXing: eightChar.getTimeWuXing(),
    naYin: eightChar.getTimeNaYin(),
  };

  const fiveElementsCount: Record<"Wood" | "Fire" | "Earth" | "Metal" | "Water", number> = {
    Wood: 0,
    Fire: 0,
    Earth: 0,
    Metal: 0,
    Water: 0,
  };

  for (const p of [yearPillar, monthPillar, dayPillar, hourPillar]) {
    const sEl = STEM_META[p.stem]?.element as keyof typeof fiveElementsCount | undefined;
    const bEl = BRANCH_META[p.branch]?.element as keyof typeof fiveElementsCount | undefined;
    if (sEl) fiveElementsCount[sEl] += 1;
    if (bEl) fiveElementsCount[bEl] += 1;
  }

  const yun = eightChar.getYun(input.gender === "male" ? 1 : 0);
  const daYunList = yun.getDaYun(9);
  const luckPillars = daYunList
    .filter((d) => d.getGanZhi() !== "")
    .slice(0, 8)
    .map((d) => ({
      index: d.getIndex(),
      startYear: d.getStartYear(),
      startAge: d.getStartAge(),
      ganZhi: d.getGanZhi(),
    }));

  const prevJieQi = lunar.getPrevJieQi(true);
  const nextJieQi = lunar.getNextJieQi(true);
  const dm = STEM_META[dayPillar.stem];

  return {
    inputSummary: {
      gender: input.gender,
      clockTime: `${input.year}-${String(input.month).padStart(2, "0")}-${String(input.day).padStart(2, "0")} ${String(input.hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`,
      trueSolarTimeApplied: Boolean(solarDetails),
      trueSolarTimeDetails: solarDetails,
      lunarDate: `${lunar.getYearInChinese()}年 ${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}`,
      solarTermContext: {
        previousJieQi: `${prevJieQi.getName()} (${prevJieQi.getSolar().toYmdHms()})`,
        nextJieQi: `${nextJieQi.getName()} (${nextJieQi.getSolar().toYmdHms()})`,
      },
    },
    dayMaster: {
      stem: dayPillar.stem,
      english: formatStem(dayPillar.stem),
      element: dm?.element ?? "Unknown",
      polarity: dm?.polarity ?? "Unknown",
    },
    pillars: {
      year: yearPillar,
      month: monthPillar,
      day: dayPillar,
      hour: hourPillar,
    },
    fiveElementsCount,
    luckPillars,
    taijoraLinks: {
      interactiveChart: "https://taijora.com/en/bazi-chart",
      inDepthLifeBookReport: "https://taijora.com/en/bazi-report/life-book",
      annualFortune2027Report: "https://taijora.com/en/bazi-report/fortune-2027",
      compatibilityReport: "https://taijora.com/en/bazi-report/affinity-synastry",
    },
  };
}

/**
 * Pure local BaZi chart calculation (synchronous fallback).
 */
export function buildBaziChart(input: BaziChartInput): BaziChartOutput {
  const minute = input.minute ?? 0;
  let calcY = input.year;
  let calcM = input.month;
  let calcD = input.day;
  let calcH = input.hour;
  let calcMin = minute;
  let calcSec = 0;
  let solarDetails: TrueSolarTimeResult | undefined;

  if (typeof input.longitude === "number" && typeof input.utcOffsetHours === "number") {
    solarDetails = calculateTrueSolarTime({
      year: input.year,
      month: input.month,
      day: input.day,
      hour: input.hour,
      minute,
      latitude: input.latitude,
      longitude: input.longitude,
      utcOffsetHours: input.utcOffsetHours,
      location: input.location,
    });
    calcY = solarDetails.year;
    calcM = solarDetails.month;
    calcD = solarDetails.day;
    calcH = solarDetails.hour;
    calcMin = solarDetails.minute;
    calcSec = solarDetails.second;
  }

  return computeLocalChartCore({
    input,
    calcY,
    calcM,
    calcD,
    calcH,
    calcMin,
    calcSec,
    solarDetails,
  });
}

/**
 * Full BaZi chart calculation using Taijora's public True Solar Time + Astrology APIs,
 * merged with local lunar-typescript Four Pillars, Ten Gods, Hidden Stems, Na Yin, and 8 Luck Pillars.
 */
export async function buildBaziChartAsync(input: BaziChartInput): Promise<BaziChartOutput> {
  const minute = input.minute ?? 0;
  let calcY = input.year;
  let calcM = input.month;
  let calcD = input.day;
  let calcH = input.hour;
  let calcMin = minute;
  let calcSec = 0;
  let solarDetails: TrueSolarTimeResult | undefined;

  if (typeof input.latitude === "number" && typeof input.longitude === "number") {
    const remoteSolar = await fetchTrueSolarTime({
      year: input.year,
      month: input.month,
      day: input.day,
      hour: input.hour,
      minute,
      lat: input.latitude,
      lng: input.longitude,
      location: input.location,
    });

    if (remoteSolar?.corrected_datetime) {
      const parsed = parseRemoteDateTime(remoteSolar.corrected_datetime);
      if (parsed) {
        const utcOffsetHours =
          typeof remoteSolar.utc_offset_seconds === "number"
            ? Number((remoteSolar.utc_offset_seconds / 3600).toFixed(2))
            : (input.utcOffsetHours ?? Math.round(input.longitude / 15));
        const standardMeridian = utcOffsetHours * 15;
        const longitudeOffsetMinutes = Number(
          (remoteSolar.longitude_correction_minutes ?? (input.longitude - standardMeridian) * 4).toFixed(2),
        );
        const eotMinutes = Number((remoteSolar.equation_of_time_minutes ?? 0).toFixed(2));
        const totalOffsetMinutes = Number(
          (remoteSolar.offset_minutes ?? longitudeOffsetMinutes + eotMinutes).toFixed(2),
        );

        solarDetails = {
          source: "taijora-api",
          clockTime:
            remoteSolar.local_datetime ??
            `${input.year}-${String(input.month).padStart(2, "0")}-${String(input.day).padStart(2, "0")} ${String(input.hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`,
          trueSolarTime: remoteSolar.corrected_datetime,
          year: parsed.year,
          month: parsed.month,
          day: parsed.day,
          hour: parsed.hour,
          minute: parsed.minute,
          second: parsed.second,
          latitude: input.latitude,
          longitude: input.longitude,
          location: input.location,
          timezone: remoteSolar.timezone,
          utcOffsetHours,
          standardMeridian,
          longitudeOffsetMinutes,
          equationOfTimeMinutes: eotMinutes,
          totalOffsetMinutes,
          originalHourBranch: remoteSolar.original_hour_branch,
          correctedHourBranch: remoteSolar.corrected_hour_branch,
          hourBranchChanged: remoteSolar.hour_branch_changed,
          nearHourBoundary: remoteSolar.near_hour_boundary,
        };
        calcY = parsed.year;
        calcM = parsed.month;
        calcD = parsed.day;
        calcH = parsed.hour;
        calcMin = parsed.minute;
        calcSec = parsed.second;
      }
    }

    if (!solarDetails && typeof input.utcOffsetHours === "number") {
      solarDetails = calculateTrueSolarTime({
        year: input.year,
        month: input.month,
        day: input.day,
        hour: input.hour,
        minute,
        latitude: input.latitude,
        longitude: input.longitude,
        utcOffsetHours: input.utcOffsetHours,
        location: input.location,
      });
      calcY = solarDetails.year;
      calcM = solarDetails.month;
      calcD = solarDetails.day;
      calcH = solarDetails.hour;
      calcMin = solarDetails.minute;
      calcSec = solarDetails.second;
    }
  } else if (typeof input.longitude === "number" && typeof input.utcOffsetHours === "number") {
    solarDetails = calculateTrueSolarTime({
      year: input.year,
      month: input.month,
      day: input.day,
      hour: input.hour,
      minute,
      latitude: input.latitude,
      longitude: input.longitude,
      utcOffsetHours: input.utcOffsetHours,
      location: input.location,
    });
    calcY = solarDetails.year;
    calcM = solarDetails.month;
    calcD = solarDetails.day;
    calcH = solarDetails.hour;
    calcMin = solarDetails.minute;
    calcSec = solarDetails.second;
  }

  const chart = computeLocalChartCore({
    input,
    calcY,
    calcM,
    calcD,
    calcH,
    calcMin,
    calcSec,
    solarDetails,
  });

  const remoteAstro = await fetchChineseAstrology({
    year: calcY,
    month: calcM,
    day: calcD,
    hour: calcH,
    minute: calcMin,
  });

  if (remoteAstro) {
    chart.officialInsights = {
      source: "taijora-api",
      title: remoteAstro.title,
      dayMasterSummary: remoteAstro.day_master_summary,
      strongestElement: remoteAstro.strongest_element,
      weakestElement: remoteAstro.weakest_element,
      missingElements: remoteAstro.missing_elements,
      strengths: remoteAstro.strengths,
      watchouts: remoteAstro.watchouts,
      bestMatches: remoteAstro.best_matches,
      challengingMatches: remoteAstro.challenging_matches,
    };
  }

  return chart;
}

export function getAnnualPillarSummary(targetYear: number) {
  // Mid-year date guarantees post-LiChun (Start of Spring) annual stem-branch
  const solar = Solar.fromYmdHms(targetYear, 6, 15, 12, 0, 0);
  const lunar = solar.getLunar();
  const eightChar = lunar.getEightChar();
  const gan = eightChar.getYearGan();
  const zhi = eightChar.getYearZhi();
  const liChun = lunar.getJieQiTable()["立春"];
  const stemMeta = STEM_META[gan];
  const branchMeta = BRANCH_META[zhi];

  return {
    year: targetYear,
    annualPillar: eightChar.getYear(),
    stem: gan,
    stemEnglish: formatStem(gan),
    stemElement: stemMeta?.element ?? "Unknown",
    stemPolarity: stemMeta?.polarity ?? "Unknown",
    branch: zhi,
    branchEnglish: formatBranch(zhi),
    branchElement: branchMeta?.element ?? "Unknown",
    zodiacAnimal: branchMeta?.animal ?? "Unknown",
    naYin: eightChar.getYearNaYin(),
    liChunStartTime: liChun ? liChun.toYmdHms() : `${targetYear}-02-04`,
    note: "In classical BaZi, the annual pillar transitions strictly at Li Chun (Start of Spring), not January 1st.",
    taijoraReportUrl: "https://taijora.com/en/bazi-report/fortune-2027",
  };
}

const SAN_HE_GROUPS: ZodiacKey[][] = [
  ["rat", "dragon", "monkey"],
  ["ox", "snake", "rooster"],
  ["tiger", "horse", "dog"],
  ["rabbit", "goat", "pig"],
];

const LIU_HE_PAIRS: Array<[ZodiacKey, ZodiacKey]> = [
  ["rat", "ox"],
  ["tiger", "pig"],
  ["rabbit", "dog"],
  ["dragon", "rooster"],
  ["snake", "monkey"],
  ["horse", "goat"],
];

const LIU_CHONG_PAIRS: Array<[ZodiacKey, ZodiacKey]> = [
  ["rat", "horse"],
  ["ox", "goat"],
  ["tiger", "monkey"],
  ["rabbit", "rooster"],
  ["dragon", "dog"],
  ["snake", "pig"],
];

const LIU_HAI_PAIRS: Array<[ZodiacKey, ZodiacKey]> = [
  ["rat", "goat"],
  ["ox", "horse"],
  ["tiger", "snake"],
  ["rabbit", "dragon"],
  ["monkey", "pig"],
  ["rooster", "dog"],
];

const GENERATING_CYCLE: Record<string, string> = {
  Wood: "Fire",
  Fire: "Earth",
  Earth: "Metal",
  Metal: "Water",
  Water: "Wood",
};

const CONTROLLING_CYCLE: Record<string, string> = {
  Wood: "Earth",
  Earth: "Water",
  Water: "Fire",
  Fire: "Metal",
  Metal: "Wood",
};

function hasPair(pairs: Array<[ZodiacKey, ZodiacKey]>, a: ZodiacKey, b: ZodiacKey): boolean {
  return pairs.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
}

function resolvePersonLocal(sign?: ZodiacKey, date?: ZodiacDateInput) {
  if (date) {
    const solar = Solar.fromYmdHms(date.year, date.month, date.day, 12, 0, 0);
    const lunar = solar.getLunar();
    const eightChar = lunar.getEightChar();
    const yearGan = eightChar.getYearGan();
    const yearZhi = eightChar.getYearZhi();
    const stemMeta = STEM_META[yearGan];
    const branchMeta = BRANCH_META[yearZhi];
    const zodiacKey = branchMeta?.zodiacKey ?? "rat";
    const info = ZODIAC_INFO[zodiacKey];
    const liChun = lunar.getJieQiTable()["立春"];
    const liChunAdjusted = Boolean(
      liChun &&
        (date.month < liChun.getMonth() ||
          (date.month === liChun.getMonth() && date.day < liChun.getDay())),
    );
    const element = stemMeta?.element ?? info.fixedElement;
    const polarity = stemMeta?.polarity ?? info.polarity;

    return {
      zodiacKey,
      zodiacName: info.name,
      element,
      polarity,
      title: `${element} ${info.name}`,
      liChunAdjusted,
    };
  }

  const key = sign ?? "rat";
  const info = ZODIAC_INFO[key];
  return {
    zodiacKey: key,
    zodiacName: info.name,
    element: info.fixedElement,
    polarity: info.polarity,
    title: `${info.fixedElement} ${info.name}`,
    liChunAdjusted: false,
  };
}

function buildElementNote(nameA: string, elA: string, nameB: string, elB: string): string {
  if (elA === elB) {
    return `Both ${nameA} and ${nameB} carry ${elA} energy, creating strong natural familiarity and similar pacing.`;
  }
  if (GENERATING_CYCLE[elA] === elB) {
    return `${elA} nourishes ${elB} in the Five Elements cycle, so ${nameA} naturally supports and encourages ${nameB}.`;
  }
  if (GENERATING_CYCLE[elB] === elA) {
    return `${elB} nourishes ${elA} in the Five Elements cycle, so ${nameB} naturally supports and uplifts ${nameA}.`;
  }
  if (CONTROLLING_CYCLE[elA] === elB) {
    return `${elA} regulates ${elB} in the Five Elements cycle; clear boundaries turn creative tension into productive structure.`;
  }
  if (CONTROLLING_CYCLE[elB] === elA) {
    return `${elB} regulates ${elA} in the Five Elements cycle; mutual respect helps balance differing temperaments.`;
  }
  return `${elA} and ${elB} bring complementary elemental perspectives to the partnership.`;
}

function computeZodiacCompatibilityLocal(input: ZodiacCompatibilityInput): ZodiacCompatibilityOutput {
  const personA = resolvePersonLocal(input.signA, input.dateA);
  const personB = resolvePersonLocal(input.signB, input.dateB);
  const a = personA.zodiacKey;
  const b = personB.zodiacKey;

  const isSanHe = a !== b && SAN_HE_GROUPS.some((g) => g.includes(a) && g.includes(b));
  const isLiuHe = hasPair(LIU_HE_PAIRS, a, b);
  const isClash = hasPair(LIU_CHONG_PAIRS, a, b);
  const isHarm = hasPair(LIU_HAI_PAIRS, a, b);
  const isSame = a === b;

  let relationType = "neutral";
  let relationLabel = "Balanced Companion (Ping Chang, 平常相配)";
  let scores = { overall: 78, love: 77, work: 80, communication: 77 };
  let verdict = `${personA.zodiacName} and ${personB.zodiacName} share a steady, workable dynamic shaped largely by day-to-day communication and full BaZi Day Pillar alignment.`;
  let summary = `In classical Earthly Branch relationships, ${personA.zodiacName} and ${personB.zodiacName} do not form a major harmony or direct clash. Compatibility depends strongly on the full Four Pillars—especially the Day Pillar (Spouse Palace) and Useful Element balance.`;
  let strengths = [
    "Low innate friction with room to build habits consciously",
    "Complementary viewpoints without rigid power struggles",
  ];
  let challenges = [
    "Requires deliberate effort to keep shared momentum high",
    "Deeper chemistry depends on the full BaZi chart beyond the year animal",
  ];
  let advice = [
    "Align on practical goals and communication cadence early.",
    "Check both full BaZi charts (especially Day Masters and Spouse Palaces) for complete relationship synastry.",
  ];

  if (isSanHe) {
    relationType = "trine";
    relationLabel = "Three Harmonies (San He, 三合)";
    scores = { overall: 94, love: 94, work: 95, communication: 92 };
    verdict = `${personA.zodiacName} and ${personB.zodiacName} form a Three Harmonies (San He) triangle built on shared instincts and mutual support.`;
    summary = `In traditional Chinese astrology, ${personA.zodiacName} and ${personB.zodiacName} belong to the same elemental trine. You tend to align quickly on core values, recover smoothly from disagreements, and make strong partners in love and career.`;
    strengths = [
      "Fast alignment on priorities, values, and long-term direction",
      "Strong collaboration on creative, family, or career projects",
      "Natural mutual encouragement",
    ];
    challenges = [
      "Shared enthusiasm can occasionally overlook small practical details",
      "Both partners may move fast at the same time under pressure",
    ];
    advice = [
      "Assign clear ownership on practical details to keep momentum balanced.",
      "Pause for grounded check-ins on major financial or life decisions.",
    ];
  } else if (isLiuHe) {
    relationType = "secret_friend";
    relationLabel = "Six Harmonies (Liu He, 六合)";
    scores = { overall: 91, love: 93, work: 89, communication: 91 };
    verdict = `${personA.zodiacName} and ${personB.zodiacName} form a Six Harmonies (Liu He) secret-friend bond with deep warmth and mutual affinity.`;
    summary = `In classical Earthly Branch pairing, ${personA.zodiacName} and ${personB.zodiacName} combine harmoniously, creating quiet trust, emotional ease, and dependable partnership energy.`;
    strengths = [
      "Intuitive emotional understanding and loyal backing",
      "Strong sense of safety and complementary strengths",
    ];
    challenges = [
      "Comfort can sometimes lead to avoiding blunt conversations",
    ];
    advice = [
      "Keep honest dialogue open even when things feel smooth.",
    ];
  } else if (isClash) {
    relationType = "clash";
    relationLabel = "Six Clashes (Liu Chong, 六冲)";
    scores = { overall: 54, love: 56, work: 58, communication: 49 };
    verdict = `${personA.zodiacName} and ${personB.zodiacName} sit opposite on the zodiac wheel (Six Clashes), bringing high attraction alongside stark contrasts in pace and instinct.`;
    summary = `In classical BaZi, opposite branches create magnetic contrast and lively growth, but also sharper friction when expectations collide. Many strong couples with a year-branch clash still thrive when their Day Pillars and Useful Elements support each other.`;
    strengths = [
      "High spark and complementary blind-spot coverage",
      "Mutual growth through contrasting perspectives",
    ];
    challenges = [
      "Clashing instincts around timing, risk, or conflict style",
      "Arguments can escalate quickly if both push for control",
    ];
    advice = [
      "Treat differences in pace as complementary roles rather than opposition.",
      "Evaluate full BaZi Day Pillar and Five Elements balance before drawing conclusions.",
    ];
  } else if (isHarm) {
    relationType = "harm";
    relationLabel = "Six Harms (Liu Hai, 六害)";
    scores = { overall: 66, love: 65, work: 70, communication: 63 };
    verdict = `${personA.zodiacName} and ${personB.zodiacName} form a Six Harms pair—generally workable, yet unspoken expectations can build quiet friction if left unaddressed.`;
    summary = `In branch theory, Six Harms rarely creates explosive conflict; instead it shows up as mismatched timing or assumptions left unsaid. Direct, transparent communication neutralizes most of this pattern.`;
    strengths = [
      "Distinct skill sets that cover different sides of a shared goal",
      "Calm everyday rhythm once boundaries are explicit",
    ];
    challenges = [
      "Small resentments can accumulate when needs are hinted instead of spoken",
    ];
    advice = [
      "State expectations clearly and review shared plans regularly.",
    ];
  } else if (isSame) {
    relationType = "same_sign";
    relationLabel = "Same Zodiac Sign (同肖)";
    scores = { overall: 79, love: 78, work: 81, communication: 78 };
    verdict = `${personA.zodiacName} and ${personB.zodiacName} share the same zodiac archetype, creating instant recognition alongside mirrored blind spots.`;
    summary = `Sharing the same Earthly Branch means you understand each other's instincts intuitively. Because your habits mirror one another, conscious role division keeps the relationship energized.`;
    strengths = [
      "Immediate rapport and shared cultural or lifestyle rhythm",
      "Easy empathy for each other's motivations",
    ];
    challenges = [
      "Shared stubborn spots or simultaneous stress reactions",
    ];
    advice = [
      "Divide responsibilities so you complement rather than duplicate each other.",
    ];
  }

  return {
    source: "local-rules",
    personA,
    personB,
    scores,
    relationType,
    relationLabel,
    verdict,
    summary,
    elementNote: buildElementNote(
      personA.zodiacName,
      personA.element,
      personB.zodiacName,
      personB.element,
    ),
    strengths,
    challenges,
    advice,
    taijoraLinks: {
      freeTool: "https://taijora.com/en/chinese-astrology/zodiac-compatibility",
      deepSynastryReport: "https://taijora.com/en/bazi-report/affinity-synastry",
    },
  };
}

export async function getZodiacCompatibility(
  input: ZodiacCompatibilityInput,
): Promise<ZodiacCompatibilityOutput> {
  const remote = await fetchZodiacCompatibility({
    signA: input.signA,
    signB: input.signB,
    dateA: input.dateA,
    dateB: input.dateB,
  });

  if (remote?.person_a && remote?.person_b && typeof remote.overall_score === "number") {
    return {
      source: "taijora-api",
      personA: {
        zodiacKey: remote.person_a.zodiac_key ?? input.signA ?? "",
        zodiacName: remote.person_a.zodiac_name ?? "",
        element: remote.person_a.element ?? "",
        polarity: remote.person_a.polarity ?? "",
        title: remote.person_a.title ?? "",
        liChunAdjusted: Boolean(remote.person_a.lichun_adjusted),
      },
      personB: {
        zodiacKey: remote.person_b.zodiac_key ?? input.signB ?? "",
        zodiacName: remote.person_b.zodiac_name ?? "",
        element: remote.person_b.element ?? "",
        polarity: remote.person_b.polarity ?? "",
        title: remote.person_b.title ?? "",
        liChunAdjusted: Boolean(remote.person_b.lichun_adjusted),
      },
      scores: {
        overall: remote.overall_score,
        love: remote.love_score ?? remote.overall_score,
        work: remote.work_score ?? remote.overall_score,
        communication: remote.communication_score ?? remote.overall_score,
      },
      relationType: remote.relation_type ?? "neutral",
      relationLabel: remote.relation_label ?? "Zodiac Compatibility",
      verdict: remote.verdict ?? "",
      summary: remote.summary ?? "",
      elementNote: remote.element_note ?? "",
      strengths: remote.strengths ?? [],
      challenges: remote.challenges ?? [],
      advice: remote.advice ?? [],
      taijoraLinks: {
        freeTool: "https://taijora.com/en/chinese-astrology/zodiac-compatibility",
        deepSynastryReport: "https://taijora.com/en/bazi-report/affinity-synastry",
      },
    };
  }

  return computeZodiacCompatibilityLocal(input);
}

export async function getChineseAlmanac(dateInput?: string): Promise<ChineseAlmanacOutput> {
  const now = new Date();
  const defaultDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const dateStr = dateInput?.trim() || defaultDate;

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) {
    throw new Error(`Invalid date format "${dateStr}". Expected YYYY-MM-DD.`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const solar = Solar.fromYmd(year, month, day);
  const lunar = solar.getLunar();

  const localOutput: ChineseAlmanacOutput = {
    source: "local-lunar",
    gregorianDate: dateStr,
    weekday: `星期${solar.getWeekInChinese()}`,
    lunarDate: `${lunar.getYearInChinese()}年${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}`,
    ganZhi: {
      year: lunar.getYearInGanZhi(),
      month: lunar.getMonthInGanZhi(),
      day: lunar.getDayInGanZhi(),
    },
    wuXing: `${lunar.getYearNaYin()}(年) ${lunar.getMonthNaYin()}(月) ${lunar.getDayNaYin()}(日)`,
    chongSha: `冲${lunar.getDayChongDesc()} 煞${lunar.getDaySha()}`,
    solarTerm: lunar.getJieQi() || "无",
    suitable: lunar.getDayYi(),
    avoid: lunar.getDayJi(),
    officerDay: lunar.getZhiXing(),
    auspiciousDeity: lunar.getDayTianShen(),
    auspiciousStatus: `${lunar.getDayTianShenType()} (${lunar.getDayTianShenLuck()})`,
    pengZuTaboo: `${lunar.getPengZuGan()} ${lunar.getPengZuZhi()}`,
    taijoraLink: "https://taijora.com/en/bazi-chart",
  };

  const remote = await fetchAlmanac(dateStr);
  if (remote) {
    const remoteYi = splitChineseList(remote.yi);
    const remoteJi = splitChineseList(remote.ji);
    const remoteYearGZ =
      remote.ganzhi?.yeargan && remote.ganzhi?.yearzhi
        ? `${remote.ganzhi.yeargan}${remote.ganzhi.yearzhi}`
        : localOutput.ganZhi.year;
    const remoteMonthGZ =
      remote.ganzhi?.monthgan && remote.ganzhi?.monthzhi
        ? `${remote.ganzhi.monthgan}${remote.ganzhi.monthzhi}`
        : localOutput.ganZhi.month;
    const remoteDayGZ =
      remote.ganzhi?.daygan && remote.ganzhi?.dayzhi
        ? `${remote.ganzhi.daygan}${remote.ganzhi.dayzhi}`
        : localOutput.ganZhi.day;

    return {
      source: "taijora-api+local",
      gregorianDate: remote.yangli || localOutput.gregorianDate,
      weekday: remote.xingqi || localOutput.weekday,
      lunarDate: remote.yinli || localOutput.lunarDate,
      ganZhi: {
        year: remoteYearGZ,
        month: remoteMonthGZ,
        day: remoteDayGZ,
      },
      wuXing: remote.wuxing || localOutput.wuXing,
      chongSha: remote.chongsha || localOutput.chongSha,
      solarTerm: remote.jieqi || localOutput.solarTerm,
      suitable: remoteYi.length > 0 ? remoteYi : localOutput.suitable,
      avoid: remoteJi.length > 0 ? remoteJi : localOutput.avoid,
      officerDay: remote.zhixing || localOutput.officerDay,
      auspiciousDeity: remote.tianshen || localOutput.auspiciousDeity,
      auspiciousStatus:
        remote.huanghei || remote.jixiong
          ? `${remote.huanghei ?? ""} ${remote.jixiong ?? ""}`.trim()
          : localOutput.auspiciousStatus,
      goodSpirits: splitChineseList(remote.jishen),
      badSpirits: splitChineseList(remote.xiongshen),
      pengZuTaboo: remote.baiji || localOutput.pengZuTaboo,
      deityDirections: {
        wealth: remote.caishenfangwei,
        joy: remote.xishenfangwei,
        blessing: remote.fushenfangwei,
        noble: remote.guishenfangwei,
      },
      taijoraLink: "https://taijora.com/en/bazi-chart",
    };
  }

  return localOutput;
}
