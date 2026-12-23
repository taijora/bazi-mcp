# @taijora/bazi-mcp

[English](./README.md) | [简体中文](./README.zh-CN.md) | [繁體中文](./README.zh-TW.md) | **日本語** | [ภาษาไทย](./README.th.md)

[![Remote MCP](https://img.shields.io/badge/MCP-Streamable%20HTTP-2563eb)](https://mcp.taijora.com/)
[![npm](https://img.shields.io/npm/v/%40taijora%2Fbazi-mcp?color=cb3837)](https://www.npmjs.com/package/@taijora/bazi-mcp)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981.svg)](./LICENSE)
[![Cursor にワンクリック追加](https://img.shields.io/badge/Cursor-One--Click%20Install-000000)](cursor://anysphere.cursor-deeplink/mcp/install?name=taijora-bazi&config=eyJ1cmwiOiJodHRwczovL21jcC50YWlqb3JhLmNvbS9tY3AifQ==)
[![VS Code にインストール](https://img.shields.io/badge/VS%20Code-Install%20MCP-007ACC)](https://insiders.vscode.dev/redirect/mcp/install?name=taijora-bazi&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fmcp.taijora.com%2Fmcp%22%7D)

**四柱推命（八字 / BaZi）** のための高精度 Model Context Protocol (MCP) サーバー＆ Agent Skills。**真太陽時補正（歴史的サマータイム対応）**、**二十四節気による正確な節入り境界**、**十二支相性診断**、**通書・老黄暦（吉凶日）** をサポート —— [Taijora 四柱推命 無料命式計算](https://taijora.com/ja) 製。

一般的な LLM は、経度による真太陽時補正や正確な二十四節気（立春・節入り時刻）を無視して命式を誤計算しがちです。`@taijora/bazi-mcp` を使うことで、Claude、Cursor、Windsurf、OpenCode、LobeChat などの AI エージェントから確定的な四柱推命データ（Taijora 公開 API + `lunar-typescript` オフラインフォールバック）を安全に利用できます。

ブラウザでインタラクティブな命式表や本格的な鑑定書をご覧になりたい方は、[四柱推命 無料命式スタジオ（トップ）](https://taijora.com/ja)、[四柱推命 詳細命式表（通変星・大運）](https://taijora.com/ja/bazi-chart)、または [四柱推命 総合人生鑑定書](https://taijora.com/ja/bazi-report/life-book) をお試しください。

## クイックスタート

### 1. リモート MCP サーバー（インストール不要・推奨）

Taijora ホストの Streamable HTTP MCP エンドポイントへ直接接続できます：

```json
{
  "mcpServers": {
    "taijora-bazi": {
      "url": "https://mcp.taijora.com/mcp"
    }
  }
}
```

### 2. ローカル NPX（Stdio・API キー不要）

Claude Desktop (`claude_desktop_config.json`)、Cursor (`.cursor/mcp.json`)、Windsurf の設定に追加します：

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

### 3. Agent Skills のインストール

四柱推命鑑定・2027 年運勢・十二支相性・通書（吉日選び）の Agent Skills をまとめて導入できます：

```bash
npx skills add taijora/bazi-mcp
```

収録スキル：
- `SKILL.md`（`taijora-bazi-mcp`）—— 5 つのツールを振り分ける総合ルーティングスキル
- `skills/bazi-chart-reading/SKILL.md` —— 四柱推命の命式計算・日主分析ワークフロー
- `skills/bazi-fortune-2027/SKILL.md` —— 2027 年 丁未（ひのとひつじ）年運鑑定ガイド
- `skills/zodiac-bazi-compatibility/SKILL.md` —— 三合・六合・冲害による相性診断ガイド
- `skills/chinese-almanac-auspicious-day/SKILL.md` —— 毎日の吉凶（宜・忌）と択日チェック

## 提供 MCP ツール（全 5 種）

### 1. `calculate_bazi_chart`（四柱推命 命式算出・真太陽時補正）
西暦の生年月日・出生時刻・性別と任意の出生地座標（緯度・経度）から、年柱・月柱・日柱・時柱、日主（日干）、通変星（十神）、蔵干、納音、五行バランス、前後の節気、8 期分の大運を正確に算出します。

### 2. `calculate_true_solar_time`（真太陽時変換）
出生地の緯度経度・歴史的タイムゾーン／サマータイム・均時差（Equation of Time）から地方時を真太陽時へ変換し、時柱が切り替わる境界かどうかを判定します。（Web 版：[True Solar Time Calculator](https://taijora.com/en/true-solar-time)）

### 3. `get_annual_fortune_pillar`（流年干支・立春時刻の照会）
任意の年（デフォルトは `2027` 年・丁未）の流年干支、天干地支の五行、納音、および正確な立春時刻を返します。

### 4. `get_zodiac_compatibility`（十二支・立春基準の生年月日相性）
十二支（`signA` / `signB`）または生年月日（`dateA` / `dateB`、立春境界を自動反映）から、三合・六合・六冲・六害の関係、総合・恋愛・仕事・コミュニケーションスコアおよび五行の相生相剋を算出します。

### 5. `get_chinese_almanac`（通書・老黄暦 毎日の吉凶）
指定日（`YYYY-MM-DD`、デフォルトは当日）の旧暦、年月日干支、冲煞（相冲する干支と方位）、宜（向いていること）、忌（避けるべきこと）を取得します。

## 東洋占術ツール群＆本格四柱推命レポート

本オープンソース MCP は確定的な命式・暦計算を担います。用神（喜神・忌神）の精密判断、紫微斗数、六爻占術、パートナーとの深い相性鑑定は Taijora Web プラットフォームをご利用ください：

- **[四柱推命 無料命式計算（トップ）](https://taijora.com/ja)** —— 真太陽時対応の無料四柱推命スタジオ
- **[四柱推命 詳細命式表（通変星・大運）](https://taijora.com/ja/bazi-chart)** —— 蔵干・通変星・大運のインタラクティブ命式盤
- **[紫微斗数 無料命盤作成](https://taijora.com/ja/tools/ziwei-chart)** —— 十二宮・主星配置と四化星の精密命盤
- **[六爻占術（断易）無料ツール](https://taijora.com/ja/tools/liuyao)** —— 具体的な質問に対する六爻卦の算出
- **[旧暦・二十四節気 変換ツール（英語）](https://taijora.com/en/tools/lunar-converter)** —— 西暦・旧暦・節入り時刻の変換
- **[四柱推命 総合人生鑑定書](https://taijora.com/ja/bazi-report/life-book)** —— 用神・性格・仕事・財運・大運を網羅した詳細レポート
- **[2027 年 丁未 流年運勢レポート](https://taijora.com/ja/bazi-report/fortune-2027)** —— 2027 年の月別運勢・仕事・財運・恋愛アドバイス
- **[四柱推命 相性・シナストリー鑑定](https://taijora.com/ja/bazi-report/affinity-synastry)** —— 日柱（配偶者宮）と五行バランスによる本格相性診断

## セルフホスト＆開発

```bash
npm install
npm run typecheck
npm run build

# Stdio モード（デフォルト）
npm start

# Streamable HTTP モード（0.0.0.0:3100 で待機）
npm run start:http
```

Docker Compose での起動：

```bash
docker compose up -d --build
curl http://127.0.0.1:3100/health
```

## ライセンス

MIT © [Taijora](https://taijora.com/ja)
