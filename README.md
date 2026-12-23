# @taijora/bazi-mcp

**English** | [简体中文](./README.zh-CN.md) | [繁體中文](./README.zh-TW.md) | [日本語](./README.ja.md) | [ภาษาไทย](./README.th.md)

[![Remote MCP](https://img.shields.io/badge/MCP-Streamable%20HTTP-2563eb)](https://mcp.taijora.com/)
[![npm](https://img.shields.io/npm/v/%40taijora%2Fbazi-mcp?color=cb3837)](https://www.npmjs.com/package/@taijora/bazi-mcp)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981.svg)](./LICENSE)
[![Taijora BaZi MCP on Glama](https://glama.ai/mcp/servers/taijora/bazi-mcp/badges/score.svg)](https://glama.ai/mcp/servers/taijora/bazi-mcp)
[![Add to Cursor](https://img.shields.io/badge/Cursor-One--Click%20Install-000000)](cursor://anysphere.cursor-deeplink/mcp/install?name=taijora-bazi&config=eyJ1cmwiOiJodHRwczovL21jcC50YWlqb3JhLmNvbS9tY3AifQ==)
[![Install in VS Code](https://img.shields.io/badge/VS%20Code-Install%20MCP-007ACC)](https://insiders.vscode.dev/redirect/mcp/install?name=taijora-bazi&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fmcp.taijora.com%2Fmcp%22%7D)

Precision **BaZi (Four Pillars of Destiny)** Model Context Protocol (MCP) server & Agent Skills with **True Solar Time (真太阳时)**, **24 Solar Terms (二十四节气)**, **Chinese Zodiac Compatibility**, and **Daily Chinese Almanac (老黄历)** — built by [Taijora Free BaZi Calculator](https://taijora.com/en).

Large language models often miscalculate BaZi charts because they ignore longitude-based True Solar Time corrections, historical DST rules, and exact solar-term month boundaries. `@taijora/bazi-mcp` connects AI agents (Claude, Cursor, Windsurf, OpenCode, LobeChat, and more) to verified calculations via Taijora's public API with deterministic local `lunar-typescript` offline fallback.

Looking for an interactive web experience or a master-level written reading? Start with the [Free BaZi Calculator](https://taijora.com/en), inspect your full [BaZi Chart & Four Pillars Natal Plate](https://taijora.com/en/bazi-chart), or explore the [In-Depth BaZi Life Book Report](https://taijora.com/en/bazi-report/life-book).

## Quick Start

### 1. Remote MCP Server (Zero Install)

Connect directly to Taijora's hosted Streamable HTTP MCP endpoint:

```json
{
  "mcpServers": {
    "taijora-bazi": {
      "url": "https://mcp.taijora.com/mcp"
    }
  }
}
```

### 2. Local NPX (Stdio, Zero API Key)

Add to Claude Desktop (`claude_desktop_config.json`), Cursor (`.cursor/mcp.json`), or Windsurf:

```json
{
  "mcpServers": {
    "taijora-bazi": {
      "command": "npx",
      "args": ["-y", "@taijora/bazi-mcp"]
    }
  }
}
```

### 3. Agent Skills

Install the bundled BaZi, 2027 Annual Fortune, Zodiac Compatibility, and Chinese Almanac agent skills in one command:

```bash
npx skills add taijora/bazi-mcp
```

Included skills:
- `SKILL.md` (`taijora-bazi-mcp`) — Master routing skill for all 5 tools
- `skills/bazi-chart-reading/SKILL.md` — Verified Four Pillars chart reading workflow
- `skills/bazi-fortune-2027/SKILL.md` — 2027 Ding Wei (Fire Goat) annual fortune framework
- `skills/zodiac-bazi-compatibility/SKILL.md` — San He / Liu He / Clash zodiac & synastry workflow
- `skills/chinese-almanac-auspicious-day/SKILL.md` — Daily Tung Shing auspicious date selection

## Available MCP Tools

### 1. `calculate_bazi_chart`
Computes a complete BaZi Four Pillars natal chart with optional True Solar Time & historical DST adjustment (via latitude/longitude or longitude/UTC offset), merging Taijora's English Day Master overview with local Four Pillars, Ten Gods (十神), Hidden Stems (藏干), Na Yin (纳音), exact 24 Solar Terms, Five Elements counts, and 8 Luck Pillars (大运).

### 2. `calculate_true_solar_time`
Converts local civil clock time and birth coordinates into True Solar Time (真太阳时) with historical DST awareness and local Equation of Time fallback. Try the web version at [True Solar Time Calculator](https://taijora.com/en/true-solar-time).

### 3. `get_annual_fortune_pillar`
Returns the classical BaZi Annual Pillar (流年干支), Heavenly Stem & Earthly Branch elements, Na Yin, and exact Li Chun (Start of Spring) transition timestamp for any year (default `2027` Ding Wei Fire Goat).

### 4. `get_zodiac_compatibility`
Evaluates Chinese Zodiac compatibility by zodiac animal signs (`signA` / `signB`) or exact Li Chun-aware birth dates (`dateA` / `dateB`), covering Three Harmonies (三合), Six Harmonies (六合), Six Clashes (六冲), Six Harms (六害), and Five Elements interaction.

### 5. `get_chinese_almanac`
Queries the daily Chinese Almanac (老黄历) for any `YYYY-MM-DD` date (default today), returning lunar date, Year/Month/Day Gan-Zhi, daily Clash & Sha (冲煞), suitable activities (宜), and activities to avoid (忌).

## Interactive Calculators & In-Depth BaZi Reports

This open-source MCP server delivers deterministic chart calculations. For interactive visualization, Useful Element (用神 / Yong Shen) judgment, Purple Star 12-palace charts, and full structured destiny guidance, explore Taijora:

- **[Free BaZi Calculator (Main Studio)](https://taijora.com/en)** — Instant Four Pillars destiny calculator with True Solar Time calibration
- **[BaZi Chart & Four Pillars Natal Plate](https://taijora.com/en/bazi-chart)** — Full Ten Gods, Hidden Stems, and 10-Year Luck Pillars natal plate
- **[True Solar Time Calculator](https://taijora.com/en/true-solar-time)** — Standalone Equation-of-Time (`Δt = 4 × (λ_birth − λ_tz) + EoT`) & hour-pillar boundary checker
- **[Free Zi Wei Dou Shu Calculator](https://taijora.com/en/tools/ziwei-chart)** — Purple Star Astrology 12-palace natal chart & Four Transformations
- **[Free I Ching / Liu Yao Divination](https://taijora.com/en/tools/liuyao)** — Six-line Wen Wang Gua hexagram casting for tactical event decisions
- **[Chinese Lunar-Solar Calendar Converter](https://taijora.com/en/tools/lunar-converter)** — Exact lunar, Gregorian, and 24 Solar Terms date conversion
- **[BaZi Compatibility & Synastry Calculator](https://taijora.com/en/bazi-compatibility)** — Two-chart Day Pillar & Five Elements relationship match
- **[In-Depth BaZi Life Book Report](https://taijora.com/en/bazi-report/life-book)** — Comprehensive multi-chapter personalized BaZi destiny report
- **[2027 BaZi Annual Fortune Report](https://taijora.com/en/bazi-report/fortune-2027)** — Month-by-month 2027 Fire Goat (Ding Wei) annual forecast
- **[BaZi Relationship & Synastry Report](https://taijora.com/en/bazi-report/affinity-synastry)** — Full Day Pillar, Spouse Palace, and Five Elements synastry report

## Self-Hosting & Development

```bash
npm install
npm run typecheck
npm run build

# Stdio transport (default)
npm start

# Streamable HTTP transport (listens on 0.0.0.0:3100)
npm run start:http
```

Or deploy with Docker Compose:

```bash
docker compose up -d --build
curl http://127.0.0.1:3100/health
```

## License

MIT © [Taijora](https://taijora.com/en)
