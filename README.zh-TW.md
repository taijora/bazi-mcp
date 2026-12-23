# @taijora/bazi-mcp

[English](./README.md) | [简体中文](./README.zh-CN.md) | **繁體中文** | [日本語](./README.ja.md) | [ภาษาไทย](./README.th.md)

[![Remote MCP](https://img.shields.io/badge/MCP-Streamable%20HTTP-2563eb)](https://mcp.taijora.com/)
[![npm](https://img.shields.io/npm/v/%40taijora%2Fbazi-mcp?color=cb3837)](https://www.npmjs.com/package/@taijora/bazi-mcp)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981.svg)](./LICENSE)
[![一鍵安裝到 Cursor](https://img.shields.io/badge/Cursor-%E4%B8%80%E9%8D%B5%E5%AE%89%E8%A3%9D-000000)](cursor://anysphere.cursor-deeplink/mcp/install?name=taijora-bazi&config=eyJ1cmwiOiJodHRwczovL21jcC50YWlqb3JhLmNvbS9tY3AifQ==)
[![安裝到 VS Code](https://img.shields.io/badge/VS%20Code-%E4%B8%80%E9%8D%B5%E5%AE%89%E8%A3%9D-007ACC)](https://insiders.vscode.dev/redirect/mcp/install?name=taijora-bazi&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fmcp.taijora.com%2Fmcp%22%7D)

精準的 **八字排盤（四柱命理）** Model Context Protocol (MCP) 伺服器與 Agent Skills，支援 **真太陽時校正（含歷史夏令時間）**、**二十四節氣交節邊界**、**十二生肖配對** 與 **每日老黃曆宜忌** —— 由 [Taijora 免費八字排盤](https://taijora.com/zh-hant) 開源維護。

大型語言模型直接心算八字經常出錯，因為容易忽略經度真太陽時、歷史夏令時間與精確的 24 節氣換月／立春換年時刻。`@taijora/bazi-mcp` 讓 Claude、Cursor、Windsurf、OpenCode、LobeChat 等 AI 助手直接呼叫確定性排盤引擎，優先連線 Taijora 公開介面，並內建 `lunar-typescript` 本地離線自動備援。

想在網頁即時互動排盤或閱讀完整深度命書？歡迎造訪 [免費八字排盤首頁](https://taijora.com/zh-hant)、檢視 [四柱命盤與十神大運詳盤](https://taijora.com/zh-hant/bazi-chart) 或閱讀 [八字終身深度命書](https://taijora.com/zh-hant/bazi-report/life-book)。

## 快速開始

### 1. 遠端 MCP 服務（免安裝，推薦）

直接連線 Taijora 託管的 Streamable HTTP MCP 端點：

```json
{
  "mcpServers": {
    "taijora-bazi": {
      "url": "https://mcp.taijora.com/mcp"
    }
  }
}
```

### 2. 本地 NPX（Stdio 模式，免 API Key）

加入到 Claude Desktop (`claude_desktop_config.json`)、Cursor (`.cursor/mcp.json`) 或 Windsurf：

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

### 3. 一鍵安裝 Agent Skills

一鍵為 AI 助手安裝八字排盤、2027 流年運勢、生肖合盤與黃曆擇吉技能：

```bash
npx skills add taijora/bazi-mcp
```

內含技能：
- `SKILL.md`（`taijora-bazi-mcp`）—— 5 項工具總路由與多語言導流技能
- `skills/bazi-chart-reading/SKILL.md` —— 標準八字四柱排盤與日主解讀流程
- `skills/bazi-fortune-2027/SKILL.md` —— 2027 丁未火羊年流年運勢分析框架
- `skills/zodiac-bazi-compatibility/SKILL.md` —— 生肖三合／六合／沖害與八字合盤指引
- `skills/chinese-almanac-auspicious-day/SKILL.md` —— 每日老黃曆宜忌與擇吉查詢

## 可用 MCP 工具（共 5 項）

### 1. `calculate_bazi_chart`（八字四柱排盤 + 真太陽時校正）
依國曆出生年月日時分、性別與可選經緯度／城市，精準計算四柱干支、日主、十神、藏干、納音、五行分布、前後節氣與 8 步大運，並整合官方日主核心特質摘要。

### 2. `calculate_true_solar_time`（真太陽時精準換算）
結合出生地經緯度、歷史夏令時間與均時差（Equation of Time）將鐘錶時間換算為真太陽時，標示時辰是否跨界。亦可使用網頁版 [真太陽時換算工具](https://taijora.com/zh-hant/true-solar-time)。

### 3. `get_annual_fortune_pillar`（流年干支與立春交節查詢）
查詢任意年份（預設 `2027` 丁未陰火羊年）的流年干支、天干地支五行、納音及精確立春交節時刻。

### 4. `get_zodiac_compatibility`（十二生肖與立春生辰配對）
支援傳入生肖（`signA` / `signB`）或國曆生日（`dateA` / `dateB`，嚴格以立春換年），輸出三合／六合／六沖／六害關係、愛情／事業／溝通評分與五行生剋解析。

### 5. `get_chinese_almanac`（每日老黃曆宜忌查詢）
查詢指定日期（`YYYY-MM-DD`，預設當日）的農曆、年月日干支、值日沖煞、黃道吉日狀態、宜（Yi）與忌（Ji）。

## 線上命理排盤工具矩陣與深度報告

本開源 MCP 提供確定性的排盤與曆法數據；若需進一步判定喜用神、紫微斗數十二宮、六爻占卜與伴侶合盤，歡迎造訪 Taijora 網頁平台：

- **[免費八字排盤主站](https://taijora.com/zh-hant)** —— 線上真太陽時八字算命與四柱命理入口
- **[八字四柱命盤與十神大運詳盤](https://taijora.com/zh-hant/bazi-chart)** —— 完整十神、藏干與十年大運互動命盤
- **[真太陽時換算工具](https://taijora.com/zh-hant/true-solar-time)** —— 經度與均時差精準校正、跨時辰檢核
- **[免費紫微斗數排盤](https://taijora.com/zh-hant/tools/ziwei-chart)** —— 紫微十二宮星曜配置與四化飛星排盤
- **[免費文王卦／六爻起卦排盤](https://taijora.com/zh-hant/tools/liuyao)** —— 納甲裝卦、世應六親與單一事件決策占卜
- **[國農曆與二十四節氣轉換器](https://taijora.com/zh-hant/tools/lunar-converter)** —— 國曆、農曆與精確節氣時刻對照
- **[八字終身深度命書](https://taijora.com/zh-hant/bazi-report/life-book)** —— 多章節個人化喜用神、事業財富與大運深度報告
- **[2027 丁未流年運勢報告](https://taijora.com/zh-hant/bazi-report/fortune-2027)** —— 2027 火羊年逐月事業、財運與感情指引
- **[八字合婚與情感契合報告](https://taijora.com/zh-hant/bazi-report/affinity-synastry)** —— 雙方日柱夫妻宮與五行喜用深層合盤

## 本地開發與自架部署

```bash
npm install
npm run typecheck
npm run build

# Stdio 模式（預設）
npm start

# Streamable HTTP 模式（監聽 0.0.0.0:3100）
npm run start:http
```

或使用 Docker Compose 一鍵部署：

```bash
docker compose up -d --build
curl http://127.0.0.1:3100/health
```

## 授權條款

MIT © [Taijora](https://taijora.com/zh-hant)
