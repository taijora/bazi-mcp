#!/usr/bin/env node
import http, { type IncomingMessage, type ServerResponse } from "node:http";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";
import {
  buildBaziChartAsync,
  getAnnualPillarSummary,
  getChineseAlmanac,
  getZodiacCompatibility,
  ZODIAC_KEYS,
} from "./bazi.js";
import { resolveTrueSolarTime } from "./solarTime.js";

const SERVICE_NAME = "taijora-bazi-mcp";
const SERVICE_VERSION = "0.1.0";

const ZODIAC_ENUM = z.enum(ZODIAC_KEYS);
const BIRTH_DATE_SCHEMA = z.object({
  year: z.number().int().min(1900).max(2100).describe("Birth year in Gregorian calendar"),
  month: z.number().int().min(1).max(12).describe("Birth month (1-12)"),
  day: z.number().int().min(1).max(31).describe("Birth day (1-31)"),
});

function createMcpServer(): McpServer {
  const server = new McpServer({
    name: SERVICE_NAME,
    version: SERVICE_VERSION,
  });

  server.tool(
    "calculate_bazi_chart",
    "Calculate an accurate BaZi (Four Pillars of Destiny) natal chart using 24 Solar Terms boundaries and optional True Solar Time correction. Returns Four Pillars, Day Master summary, Hidden Stems, Ten Gods, Na Yin, Five Elements balance, and 8 Luck Pillars (Da Yun).",
    {
      year: z.number().int().min(1900).max(2100).describe("Birth year in Gregorian calendar (e.g. 1995)"),
      month: z.number().int().min(1).max(12).describe("Birth month (1-12)"),
      day: z.number().int().min(1).max(31).describe("Birth day (1-31)"),
      hour: z.number().int().min(0).max(23).describe("Birth hour in 24-hour format (0-23)"),
      minute: z.number().int().min(0).max(59).optional().default(0).describe("Birth minute (0-59)"),
      gender: z.enum(["male", "female"]).describe("Gender for Luck Pillar (Da Yun) direction"),
      latitude: z
        .number()
        .min(-90)
        .max(90)
        .optional()
        .describe("Birth city latitude in decimal degrees (-90 to 90). Provide with longitude for exact True Solar Time and historical DST adjustment."),
      longitude: z
        .number()
        .min(-180)
        .max(180)
        .optional()
        .describe("Birth city longitude in decimal degrees (East positive, West negative, e.g. -118.24 for Los Angeles, 121.47 for Shanghai)."),
      utcOffsetHours: z
        .number()
        .min(-12)
        .max(14)
        .optional()
        .describe("Standard UTC offset in hours at birth time (e.g. -8 for PST, +8 for China/Taiwan/Singapore). Used for local fallback when latitude is omitted or offline."),
      location: z
        .string()
        .max(120)
        .optional()
        .describe("Optional birth city/location label (e.g. 'Shanghai, China' or 'Los Angeles, USA')."),
    },
    async (args) => {
      const result = await buildBaziChartAsync(args);
      const tstLine =
        result.inputSummary.trueSolarTimeApplied && result.inputSummary.trueSolarTimeDetails
          ? `${result.inputSummary.trueSolarTimeDetails.trueSolarTime} (offset ${result.inputSummary.trueSolarTimeDetails.totalOffsetMinutes} min, source: ${result.inputSummary.trueSolarTimeDetails.source})`
          : "Not applied (provide latitude & longitude, or longitude & utcOffsetHours, for exact True Solar Time correction)";

      const insightLines: string[] = [];
      if (result.officialInsights?.dayMasterSummary) {
        insightLines.push(`- **Day Master Overview**: ${result.officialInsights.dayMasterSummary}`);
      }
      if (result.officialInsights?.missingElements?.length) {
        insightLines.push(
          `- **Missing Elements (Surface Count)**: ${result.officialInsights.missingElements.join(", ")}`,
        );
      }

      const summaryText = [
        `# BaZi Four Pillars Chart (${result.pillars.year.ganZhi} ${result.pillars.month.ganZhi} ${result.pillars.day.ganZhi} ${result.pillars.hour.ganZhi})`,
        `- **Day Master**: ${result.dayMaster.stem} — ${result.dayMaster.english}`,
        `- **True Solar Time**: ${tstLine}`,
        `- **Five Elements (8 chars)**: Wood ${result.fiveElementsCount.Wood}, Fire ${result.fiveElementsCount.Fire}, Earth ${result.fiveElementsCount.Earth}, Metal ${result.fiveElementsCount.Metal}, Water ${result.fiveElementsCount.Water}`,
        ...insightLines,
        "",
        "## Structured Data",
        "```json",
        JSON.stringify(result, null, 2),
        "```",
        "",
        "> Explore your chart interactively or unlock a full personalized classical BaZi interpretation (Useful Element / Yong Shen, career, wealth, and life cycles):",
        `> - Interactive Chart: https://taijora.com/en/bazi-chart`,
        `> - Full Life Book Report: https://taijora.com/en/bazi-report/life-book`,
      ].join("\n");

      return {
        content: [{ type: "text", text: summaryText }],
      };
    },
  );

  server.tool(
    "calculate_true_solar_time",
    "Convert local civil clock time and birth location coordinates into True Solar Time (真太阳时), including historical DST lookup via Taijora with local astronomical Equation of Time fallback.",
    {
      year: z.number().int().min(1900).max(2100).describe("Year (Gregorian)"),
      month: z.number().int().min(1).max(12).describe("Month (1-12)"),
      day: z.number().int().min(1).max(31).describe("Day (1-31)"),
      hour: z.number().int().min(0).max(23).describe("Local clock hour (0-23)"),
      minute: z.number().int().min(0).max(59).optional().default(0).describe("Local clock minute (0-59)"),
      latitude: z
        .number()
        .min(-90)
        .max(90)
        .optional()
        .default(0)
        .describe("Latitude in decimal degrees (-90 to 90, default 0)"),
      longitude: z
        .number()
        .min(-180)
        .max(180)
        .describe("Longitude in decimal degrees (East positive, West negative)"),
      utcOffsetHours: z
        .number()
        .min(-12)
        .max(14)
        .optional()
        .describe("Optional standard UTC offset in hours (defaults to Math.round(longitude / 15) on local fallback)"),
      location: z.string().max(120).optional().describe("Optional city or location name"),
    },
    async (args) => {
      const result = await resolveTrueSolarTime(args);
      const lines = [
        `# True Solar Time Conversion`,
        `- **Source**: ${result.source}`,
        `- **Clock Time**: ${result.clockTime} (${result.timezone ? `${result.timezone}, ` : ""}UTC${result.utcOffsetHours >= 0 ? "+" : ""}${result.utcOffsetHours})`,
        `- **True Solar Time**: **${result.trueSolarTime}**`,
        `- **Longitude Offset**: ${result.longitudeOffsetMinutes} min (longitude ${result.longitude}° vs standard meridian ${result.standardMeridian}°)`,
        `- **Equation of Time**: ${result.equationOfTimeMinutes} min`,
        `- **Total Adjustment**: ${result.totalOffsetMinutes} min`,
      ];

      if (result.originalHourBranch && result.correctedHourBranch) {
        lines.push(
          `- **Hour Branch Shift**: ${result.originalHourBranch} → ${result.correctedHourBranch} (changed: ${result.hourBranchChanged ? "Yes" : "No"}, near boundary: ${result.nearHourBoundary ? "Yes" : "No"})`,
        );
      }

      lines.push(
        "",
        "## Structured Data",
        "```json",
        JSON.stringify(result, null, 2),
        "```",
        "",
        `> Online True Solar Time Calculator: https://taijora.com/en/true-solar-time`,
      );

      return {
        content: [{ type: "text", text: lines.join("\n") }],
      };
    },
  );

  server.tool(
    "get_annual_fortune_pillar",
    "Get the classical BaZi Annual Pillar (Liu Nian 流年干支), Five Elements, Na Yin, and exact Li Chun (Start of Spring) transition time for any target year (default 2027).",
    {
      targetYear: z
        .number()
        .int()
        .min(1900)
        .max(2100)
        .optional()
        .default(2027)
        .describe("Target year to inspect (default: 2027)"),
    },
    async ({ targetYear }) => {
      const summary = getAnnualPillarSummary(targetYear);
      const text = [
        `# ${summary.year} BaZi Annual Pillar: ${summary.annualPillar}`,
        `- **Heavenly Stem**: ${summary.stem} (${summary.stemEnglish})`,
        `- **Earthly Branch**: ${summary.branch} (${summary.branchEnglish})`,
        `- **Na Yin**: ${summary.naYin}`,
        `- **Li Chun (Start of Spring) Transition**: ${summary.liChunStartTime}`,
        `- **Note**: ${summary.note}`,
        "",
        "## Structured Data",
        "```json",
        JSON.stringify(summary, null, 2),
        "```",
        "",
        `> Personalized 2027 BaZi Annual Fortune Report: https://taijora.com/en/bazi-report/fortune-2027`,
      ].join("\n");

      return {
        content: [{ type: "text", text }],
      };
    },
  );

  server.tool(
    "get_zodiac_compatibility",
    "Analyze Chinese Zodiac compatibility by zodiac animal signs (signA/signB) or Gregorian birth dates (dateA/dateB with exact Li Chun year boundary). Evaluates Three Harmonies (San He), Six Harmonies (Liu He), Six Clashes, and Five Elements interaction.",
    {
      signA: ZODIAC_ENUM.optional().describe("Person A zodiac sign (rat..pig). Provide either signA or dateA."),
      signB: ZODIAC_ENUM.optional().describe("Person B zodiac sign (rat..pig). Provide either signB or dateB."),
      dateA: BIRTH_DATE_SCHEMA.optional().describe("Person A Gregorian birth date {year, month, day} for exact Li Chun zodiac calculation."),
      dateB: BIRTH_DATE_SCHEMA.optional().describe("Person B Gregorian birth date {year, month, day} for exact Li Chun zodiac calculation."),
    },
    async (args) => {
      if ((!args.signA && !args.dateA) || (!args.signB && !args.dateB)) {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: "Please provide either signA or dateA for Person A, and either signB or dateB for Person B.",
            },
          ],
        };
      }

      const result = await getZodiacCompatibility(args);
      const text = [
        `# Chinese Zodiac Compatibility: ${result.personA.title} & ${result.personB.title}`,
        `- **Relationship Pattern**: ${result.relationLabel}`,
        `- **Scores**: Overall **${result.scores.overall}/100** | Love ${result.scores.love} | Work ${result.scores.work} | Communication ${result.scores.communication}`,
        `- **Verdict**: ${result.verdict}`,
        `- **Five Elements Note**: ${result.elementNote}`,
        `- **Source**: ${result.source}`,
        "",
        "## Structured Data",
        "```json",
        JSON.stringify(result, null, 2),
        "```",
        "",
        "> Remember: Zodiac signs represent only the Year Branch (12.5% of a BaZi chart). For full Spouse Palace & Five Elements synastry:",
        `> - Free Tool: https://taijora.com/en/chinese-astrology/zodiac-compatibility`,
        `> - Deep BaZi Synastry Report: https://taijora.com/en/bazi-report/affinity-synastry`,
      ].join("\n");

      return {
        content: [{ type: "text", text }],
      };
    },
  );

  server.tool(
    "get_chinese_almanac",
    "Query the daily Chinese Almanac (Tung Shing / 老黄历) for any Gregorian date (YYYY-MM-DD, defaults to today). Returns lunar date, Year/Month/Day GanZhi pillars, daily clash & sha (冲煞), suitable activities (宜), and activities to avoid (忌).",
    {
      date: z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format")
        .optional()
        .describe("Gregorian date in YYYY-MM-DD format (defaults to today)"),
    },
    async ({ date }) => {
      const result = await getChineseAlmanac(date);
      const text = [
        `# Chinese Almanac (老黄历) — ${result.gregorianDate} (${result.weekday})`,
        `- **Lunar Date**: ${result.lunarDate}`,
        `- **Gan-Zhi Pillars**: Year ${result.ganZhi.year} | Month ${result.ganZhi.month} | Day ${result.ganZhi.day}`,
        `- **Clash & Sha (冲煞)**: ${result.chongSha}`,
        `- **Auspicious / Suitable (宜)**: ${result.suitable.join("、") || "无"}`,
        `- **Avoid / Taboo (忌)**: ${result.avoid.join("、") || "无"}`,
        result.auspiciousStatus ? `- **Day Officer & Status**: ${result.officerDay ?? ""} · ${result.auspiciousStatus}` : "",
        `- **Source**: ${result.source}`,
        "",
        "## Structured Data",
        "```json",
        JSON.stringify(result, null, 2),
        "```",
        "",
        `> Check whether a date clashes with your personal Day Pillar on Taijora: https://taijora.com/en/bazi-chart`,
      ]
        .filter((line) => line !== "")
        .join("\n");

      return {
        content: [{ type: "text", text }],
      };
    },
  );

  return server;
}

// --- Sliding-window in-memory IP rate limiter (30 requests / 60s, cleanup every 5 min) ---
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 30;
const RATE_LIMIT_CLEANUP_MS = 5 * 60_000;

class SlidingWindowRateLimiter {
  private readonly hits = new Map<string, number[]>();
  private readonly cleanupTimer: NodeJS.Timeout;

  constructor(
    private readonly windowMs: number,
    private readonly maxRequests: number,
  ) {
    this.cleanupTimer = setInterval(() => this.cleanup(), RATE_LIMIT_CLEANUP_MS);
    this.cleanupTimer.unref();
  }

  allow(key: string, now = Date.now()): boolean {
    const cutoff = now - this.windowMs;
    const timestamps = this.hits.get(key);
    const recent = timestamps ? timestamps.filter((ts) => ts > cutoff) : [];

    if (recent.length >= this.maxRequests) {
      this.hits.set(key, recent);
      return false;
    }

    recent.push(now);
    this.hits.set(key, recent);
    return true;
  }

  private cleanup(): void {
    const cutoff = Date.now() - this.windowMs;
    for (const [key, timestamps] of this.hits.entries()) {
      const recent = timestamps.filter((ts) => ts > cutoff);
      if (recent.length === 0) {
        this.hits.delete(key);
      } else {
        this.hits.set(key, recent);
      }
    }
  }
}

function getClientIp(req: IncomingMessage): string {
  const xff = req.headers["x-forwarded-for"];
  if (typeof xff === "string" && xff.trim().length > 0) {
    return xff.split(",")[0].trim();
  }
  if (Array.isArray(xff) && xff.length > 0) {
    return xff[0].split(",")[0].trim();
  }
  return req.socket.remoteAddress ?? "unknown";
}

function applyCorsHeaders(res: ServerResponse): void {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, mcp-session-id, Accept");
}

function startHttpServer(): void {
  const port = Number(process.env.PORT || 3100);
  const limiter = new SlidingWindowRateLimiter(RATE_LIMIT_WINDOW_MS, RATE_LIMIT_MAX_REQUESTS);

  const httpServer = http.createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);

    if (url.pathname === "/health" && req.method === "GET") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          status: "ok",
          service: SERVICE_NAME,
          version: SERVICE_VERSION,
        }),
      );
      return;
    }

    if (url.pathname === "/mcp") {
      applyCorsHeaders(res);

      if (req.method === "OPTIONS") {
        res.writeHead(204);
        res.end();
        return;
      }

      if (req.method !== "POST" && req.method !== "GET" && req.method !== "DELETE") {
        res.writeHead(405, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            jsonrpc: "2.0",
            error: { code: -32000, message: "Method not allowed" },
            id: null,
          }),
        );
        return;
      }

      const clientIp = getClientIp(req);
      if (!limiter.allow(clientIp)) {
        res.writeHead(429, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            jsonrpc: "2.0",
            error: {
              code: -32029,
              message: "Rate limit exceeded: maximum 30 requests per minute per IP.",
            },
            id: null,
          }),
        );
        return;
      }

      const mcpServer = createMcpServer();
      const transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: undefined,
      });

      res.on("close", () => {
        void transport.close();
        void mcpServer.close();
      });

      try {
        await mcpServer.connect(transport);
        await transport.handleRequest(req, res);
      } catch (err) {
        console.error("Error handling /mcp request:", err);
        if (!res.headersSent) {
          res.writeHead(500, { "Content-Type": "application/json" });
          res.end(
            JSON.stringify({
              jsonrpc: "2.0",
              error: { code: -32603, message: "Internal server error" },
              id: null,
            }),
          );
        }
      }
      return;
    }

    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Not found" }));
  });

  httpServer.listen(port, "0.0.0.0", () => {
    console.error(`[${SERVICE_NAME}] Streamable HTTP MCP listening on http://0.0.0.0:${port}/mcp`);
  });
}

async function main(): Promise<void> {
  const useHttp =
    process.argv.includes("--http") || process.env.MCP_TRANSPORT?.toLowerCase() === "http";

  if (useHttp) {
    startHttpServer();
    return;
  }

  const server = createMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error(`Fatal error in ${SERVICE_NAME}:`, err);
  process.exit(1);
});
