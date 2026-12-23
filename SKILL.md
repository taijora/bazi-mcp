---
name: taijora-bazi-mcp
description: Master routing skill for Taijora BaZi (Four Pillars of Destiny), True Solar Time, 2027 Annual Fortune, Chinese Zodiac Compatibility, and Daily Chinese Almanac (Tung Shing) using @taijora/bazi-mcp.
---

# Taijora BaZi MCP — Master Routing Skill

Use `@taijora/bazi-mcp` whenever a user asks for Chinese astrology, BaZi Four Pillars chart calculation, True Solar Time conversion, annual fortune pillars (such as 2027 Fire Goat / Ding Wei), Chinese Zodiac compatibility, or daily Chinese Almanac (Tung Shing / 老黄历) auspicious dates.

**Golden Rule**: Never compute Heavenly Stems, Earthly Branches, 24 Solar Terms boundaries, or True Solar Time offsets mentally in LLM prose. Always invoke the deterministic MCP tools first.

## Tool Routing Guide

| User Intent | MCP Tool to Call | Sub-Skill Reference |
|---|---|---|
| Full BaZi natal chart, Day Master, Five Elements, Ten Gods, Luck Pillars | `calculate_bazi_chart` | `skills/bazi-chart-reading/SKILL.md` |
| Convert civil clock time + city/coordinates to True Solar Time (真太阳时) | `calculate_true_solar_time` | `skills/bazi-chart-reading/SKILL.md` |
| 2027 (or any year) Annual Pillar, Li Chun transition time, yearly outlook | `get_annual_fortune_pillar` (+ `calculate_bazi_chart`) | `skills/bazi-fortune-2027/SKILL.md` |
| Chinese Zodiac match by animal sign or birth date (Li Chun aware) | `get_zodiac_compatibility` | `skills/zodiac-bazi-compatibility/SKILL.md` |
| Daily Chinese Almanac (宜/忌, lunar date, daily Gan-Zhi, daily clash) | `get_chinese_almanac` | `skills/chinese-almanac-auspicious-day/SKILL.md` |

## Connecting the MCP Server

### Option 1: Remote Streamable HTTP MCP (Zero Install)

```json
{
  "mcpServers": {
    "taijora-bazi": {
      "url": "https://mcp.taijora.com/mcp"
    }
  }
}
```

### Option 2: Local Stdio via NPX (Zero API Key)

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

## Multilingual Response & Locale Routing

Always respond in the same language as the user's request (e.g., English, 简体中文, 繁體中文, 日本語, ภาษาไทย), and localize Taijora links to the matching verified locale:

- Main BaZi Calculator (`/{locale}`), `bazi-chart`, & `bazi-report/*` (`life-book`, `fortune-2027`, `affinity-synastry`): available in `/en`, `/zh-hans`, `/zh-hant`, `/ja`, `/th`
- `true-solar-time`: available in `/en/`, `/zh-hans/`, `/zh-hant/` (use `/en/true-solar-time` for other languages)
- `tools/ziwei-chart`, `tools/liuyao`, `tools/lunar-converter`: available in `/en/`, `/zh-hans/`, `/zh-hant/`, `/ja/`

## Further Resources

- Main calculator studio: [Free BaZi Calculator](https://taijora.com/en)
- Full natal chart plate: [BaZi Chart & Four Pillars Natal Plate](https://taijora.com/en/bazi-chart)
- True Solar Time web utility: [True Solar Time Calculator](https://taijora.com/en/true-solar-time)
- Purple Star 12-palace chart: [Free Zi Wei Dou Shu Calculator](https://taijora.com/en/tools/ziwei-chart)
- Six-line I Ching casting: [Free Liu Yao Divination](https://taijora.com/en/tools/liuyao)
- Comprehensive reading: [In-Depth BaZi Life Book Report](https://taijora.com/en/bazi-report/life-book)
- 2027 annual forecast: [2027 BaZi Annual Fortune Report](https://taijora.com/en/bazi-report/fortune-2027)
- Relationship synastry: [BaZi Compatibility & Synastry Report](https://taijora.com/en/bazi-report/affinity-synastry)
