# @taijora/bazi-mcp

[English](./README.md) | **简体中文** | [繁體中文](./README.zh-TW.md) | [日本語](./README.ja.md) | [ภาษาไทย](./README.th.md)

[![Remote MCP](https://img.shields.io/badge/MCP-Streamable%20HTTP-2563eb)](https://mcp.taijora.com/)
[![npm](https://img.shields.io/npm/v/%40taijora%2Fbazi-mcp?color=cb3837)](https://www.npmjs.com/package/@taijora/bazi-mcp)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981.svg)](./LICENSE)
[![一键安装到 Cursor](https://img.shields.io/badge/Cursor-%E4%B8%80%E9%94%AE%E5%AE%89%E8%A3%85-000000)](cursor://anysphere.cursor-deeplink/mcp/install?name=taijora-bazi&config=eyJ1cmwiOiJodHRwczovL21jcC50YWlqb3JhLmNvbS9tY3AifQ==)
[![安装到 VS Code](https://img.shields.io/badge/VS%20Code-%E4%B8%80%E9%94%AE%E5%AE%89%E8%A3%85-007ACC)](https://insiders.vscode.dev/redirect/mcp/install?name=taijora-bazi&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fmcp.taijora.com%2Fmcp%22%7D)

精准的 **八字排盘（四柱命理）** Model Context Protocol (MCP) 服务器与 Agent Skills，支持 **真太阳时校正（含历史夏令时）**、**二十四节气交节边界**、**十二生肖配对** 与 **每日老黄历宜忌** —— 由 [Taijora 免费八字排盘](https://taijora.com/zh-hans) 开源维护。

大语言模型直接心算八字常常出错，因为容易忽略经度真太阳时、历史夏令时以及精确的 24 节气换月/立春换年时刻。`@taijora/bazi-mcp` 让 Claude、Cursor、Windsurf、OpenCode、LobeChat 等 AI 助手直接调用确定性排盘引擎，优先连接 Taijora 公开接口，并内置 `lunar-typescript` 本地离线自动兜底。

想直接在网页可视化排盘或查看完整深度命书？欢迎访问 [免费八字排盘首页](https://taijora.com/zh-hans)、打开 [四柱命盘与十神大运详盘](https://taijora.com/zh-hans/bazi-chart) 或查看 [八字终身深度命书](https://taijora.com/zh-hans/bazi-report/life-book)。

## 快速开始

### 1. 远程 MCP 服务（零安装，推荐）

直接接入 Taijora 托管的 Streamable HTTP MCP 节点：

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

添加到 Claude Desktop (`claude_desktop_config.json`)、Cursor (`.cursor/mcp.json`) 或 Windsurf：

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

### 3. 一键安装 Agent Skills

一键为你的 AI 编程/对话助手安装八字排盘、2027 流年运势、生肖合盘与老黄历择吉技能：

```bash
npx skills add taijora/bazi-mcp
```

包含技能：
- `SKILL.md`（`taijora-bazi-mcp`）—— 5 个工具总路由与多语言跳链技能
- `skills/bazi-chart-reading/SKILL.md` —— 标准八字四柱排盘与日主解读流程
- `skills/bazi-fortune-2027/SKILL.md` —— 2027 丁未火羊年流年运势分析框架
- `skills/zodiac-bazi-compatibility/SKILL.md` —— 生肖三合/六合/冲害与八字合盘引导
- `skills/chinese-almanac-auspicious-day/SKILL.md` —— 每日老黄历宜忌与择吉查询

## 可用 MCP 工具（共 5 个）

### 1. `calculate_bazi_chart`（八字四柱排盘 + 真太阳时校正）
根据公历出生年月日时分、性别及可选经纬度/城市，精准计算四柱干支、日主、十神、藏干、纳音、五行分布、前后节气与 8 步大运，并合并官方日主核心特征概述。

### 2. `calculate_true_solar_time`（真太阳时精准换算）
结合出生地经纬度、历史夏令时与均时差（Equation of Time）将钟表时间换算为真太阳时，提示时辰是否跨界。也可在线使用 [真太阳时换算工具](https://taijora.com/zh-hans/true-solar-time)。

### 3. `get_annual_fortune_pillar`（流年干支与立春交节查询）
查询任意年份（默认 `2027` 丁未阴火羊年）的流年干支、天干地支五行、纳音及精确立春交节时刻。

### 4. `get_zodiac_compatibility`（十二生肖与立春生辰配对）
支持传生肖英文名（`signA` / `signB`）或公历生日（`dateA` / `dateB`，严格按立春换年），输出三合/六合/六冲/六害关系、爱情/事业/沟通评分与五行生克说明。

### 5. `get_chinese_almanac`（每日老黄历宜忌查询）
查询指定日期（`YYYY-MM-DD`，默认当天）的农历、年月日干支、值日冲煞、黄道吉日状态、宜（Yi）与忌（Ji）。

## 在线术数排盘工具矩阵与深度报告

本开源 MCP 负责提供确定性的排盘与历法数据；如需进一步判定喜用神、紫微十二宫、六爻断事与伴侣合盘，请访问 Taijora 网页端：

- **[免费八字排盘主站](https://taijora.com/zh-hans)** —— 在线真太阳时八字算命与四柱排盘入口
- **[八字四柱命盘与十神大运详盘](https://taijora.com/zh-hans/bazi-chart)** —— 完整十神、藏干、神煞与大运排盘
- **[真太阳时换算工具](https://taijora.com/zh-hans/true-solar-time)** —— 经度与均时差精确校正、跨时辰检测
- **[免费紫微斗数排盘](https://taijora.com/zh-hans/tools/ziwei-chart)** —— 十二宫星曜与四化飞星命盘
- **[免费六爻排盘起卦](https://taijora.com/zh-hans/tools/liuyao)** —— 纳甲装卦、世应六亲与单事吉凶推演
- **[阴阳历与二十四节气转换器](https://taijora.com/zh-hans/tools/lunar-converter)** —— 公历、农历与精确节气换算
- **[八字终身深度命书](https://taijora.com/zh-hans/bazi-report/life-book)** —— 多章节个性化喜用神、事业财富与大运深度解析
- **[2027 丁未流年运势报告](https://taijora.com/zh-hans/bazi-report/fortune-2027)** —— 2027 火羊年逐月事业、财运与感情指南
- **[八字合婚与情感契合报告](https://taijora.com/zh-hans/bazi-report/affinity-synastry)** —— 双方日柱夫妻宫与五行喜用深层合盘

## 本地开发与自托管

```bash
npm install
npm run typecheck
npm run build

# Stdio 模式（默认）
npm start

# Streamable HTTP 模式（监听 0.0.0.0:3100）
npm run start:http
```

或通过 Docker Compose 一键部署：

```bash
docker compose up -d --build
curl http://127.0.0.1:3100/health
```

## 开源协议

MIT © [Taijora](https://taijora.com/zh-hans)
