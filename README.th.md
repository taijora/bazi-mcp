# @taijora/bazi-mcp

[English](./README.md) | [简体中文](./README.zh-CN.md) | [繁體中文](./README.zh-TW.md) | [日本語](./README.ja.md) | **ภาษาไทย**

[![Remote MCP](https://img.shields.io/badge/MCP-Streamable%20HTTP-2563eb)](https://mcp.taijora.com/)
[![npm](https://img.shields.io/npm/v/%40taijora%2Fbazi-mcp?color=cb3837)](https://www.npmjs.com/package/@taijora/bazi-mcp)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981.svg)](./LICENSE)
[![ติดตั้งใน Cursor](https://img.shields.io/badge/Cursor-One--Click%20Install-000000)](cursor://anysphere.cursor-deeplink/mcp/install?name=taijora-bazi&config=eyJ1cmwiOiJodHRwczovL21jcC50YWlqb3JhLmNvbS9tY3AifQ==)
[![ติดตั้งใน VS Code](https://img.shields.io/badge/VS%20Code-Install%20MCP-007ACC)](https://insiders.vscode.dev/redirect/mcp/install?name=taijora-bazi&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fmcp.taijora.com%2Fmcp%22%7D)

เซิร์ฟเวอร์ Model Context Protocol (MCP) และ Agent Skills สำหรับ **ดวงจีนโป๊ยหยี่สี่เถียว (BaZi / Four Pillars of Destiny)** ที่แม่นยำ รองรับ **การคำนวณเวลาสุริยคติแท้ (True Solar Time)**, **24 สารทจีน (Solar Terms)**, **ดูดวงสมพงศ์ 12 นักษัตร** และ **ปฏิทินฤกษ์จีนประจำวัน (Chinese Almanac)** — พัฒนาโดย [Taijora คำนวณดวงจีน BaZi ฟรี](https://taijora.com/th)

โมเดล AI ทั่วไปมักคำนวณผังดวงจีนผิดพลาดเพราะไม่ได้ปรับเวลาสุริยคติแท้ตามลองจิจูดและไม่ได้ตัดเดือน/ปีตามเวลาสารทจีนจริง `@taijora/bazi-mcp` ช่วยให้ Claude, Cursor, Windsurf, OpenCode และ LobeChat เรียกผลลัพธ์ที่แม่นยำผ่าน API สาธารณะของ Taijora พร้อมระบบคำนวณออฟไลน์สำรองด้วย `lunar-typescript`

หากต้องการดูผังดวงแบบอินเทอร์แอกทีฟหรืออ่านรายงานวิเคราะห์ดวงเชิงลึก สามารถเริ่มต้นที่ [หน้าหลักผูกดวงจีน BaZi ฟรี](https://taijora.com/th), ดูตารางเต็มที่ [ผังดวงจีน 4 เสาและสิบเทพ](https://taijora.com/th/bazi-chart) หรืออ่าน [รายงานวิเคราะห์ชีวิต BaZi ฉบับสมบูรณ์](https://taijora.com/th/bazi-report/life-book)

## เริ่มต้นใช้งานอย่างรวดเร็ว

### 1. Remote MCP Server (ไม่ต้องติดตั้ง แนะนำ)

เชื่อมต่อกับเซิร์ฟเวอร์ Streamable HTTP MCP ของ Taijora ได้ทันที:

```json
{
  "mcpServers": {
    "taijora-bazi": {
      "url": "https://mcp.taijora.com/mcp"
    }
  }
}
```

### 2. Local NPX (Stdio ไม่ต้องใช้ API Key)

เพิ่มลงใน Claude Desktop (`claude_desktop_config.json`), Cursor (`.cursor/mcp.json`) หรือ Windsurf:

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

### 3. ติดตั้ง Agent Skills

ติดตั้งชุดทักษะวิเคราะห์ดวงจีน BaZi, ดวงปี 2027, สมพงศ์นักษัตร และปฏิทินฤกษ์จีนได้ในคำสั่งเดียว:

```bash
npx skills add taijora/bazi-mcp
```

ทักษะที่รวมอยู่:
- `SKILL.md` (`taijora-bazi-mcp`) — ทักษะหลักสำหรับเลือกเรียกเครื่องมือทั้ง 5 ตัว
- `skills/bazi-chart-reading/SKILL.md` — ขั้นตอนผูกดวงและอ่านธาตุเจ้าเรือน (Day Master)
- `skills/bazi-fortune-2027/SKILL.md` — แนวทางวิเคราะห์ดวงปี 2027 (Ding Wei / แพะไฟหยิน)
- `skills/zodiac-bazi-compatibility/SKILL.md` — วิเคราะห์ความสมพงศ์ซานเหอ/ลิ่วเหอ/ปีชงและคู่ครอง
- `skills/chinese-almanac-auspicious-day/SKILL.md` — เช็กฤกษ์ดี-ข้อห้ามประจำวัน (宜/忌)

## เครื่องมือ MCP ที่มีให้ใช้งาน (5 รายการ)

### 1. `calculate_bazi_chart` (ผูกดวงโป๊ยหยี่สี่เถียว + เวลาสุริยคติแท้)
คำนวณ 4 เสา (ปี เดือน วัน ยาม), ธาตุเจ้าเรือน (Day Master), สิบเทพ (Ten Gods), ราศีแฝง (Hidden Stems), น่าอิน (Na Yin), สัดส่วนเบญจธาตุ, สารทจีนก่อน-หลัง และวัยจร 8 ช่วง (Da Yun) พร้อมสรุปลักษณะเด่นจาก Taijora

### 2. `calculate_true_solar_time` (แปลงเวลาสุริยคติแท้)
แปลงเวลาตามนาฬิกาเป็นเวลาสุริยคติแท้โดยคำนวณจากพิกัดละติจูด-ลองจิจูด เวลาออมแสงในอดีต และสมการเวลา (Equation of Time) (เวอร์ชันเว็บ: [True Solar Time Calculator](https://taijora.com/en/true-solar-time))

### 3. `get_annual_fortune_pillar` (เช็กเสาประจำปีและเวลาเข้าวัน立春)
ตรวจสอบนักษัตรและธาตุประจำปี (ค่าเริ่มต้นปี `2027` 丁未 แพะไฟหยิน) พร้อมเวลาเปลี่ยนปีตามวัน立春 (Li Chun) ที่แม่นยำ

### 4. `get_zodiac_compatibility` (ดูดวงสมพงศ์ 12 นักษัตรและวันเกิด)
รองรับทั้งการใส่ชื่อนักษัตร (`signA` / `signB`) หรือวันเกิดสากล (`dateA` / `dateB` โดยตัดปีตามวัน立春) แสดงความสัมพันธ์ซานเหอ/ลิ่วเหอ/ชง/เฮ้ง พร้อมคะแนนความรัก การงาน และการสื่อสาร

### 5. `get_chinese_almanac` (ปฏิทินฤกษ์จีนประจำวัน)
ค้นหาข้อมูลวันตามจันทรคติจีน ราศีปี/เดือน/วัน ทิศและนักษัตรชงประจำวัน กิจกรรมที่ควรทำ (宜) และควรหลีกเลี่ยง (忌)

## เครื่องมือโหราศาสตร์จีนและรายงานวิเคราะห์เชิงลึก

MCP โอเพนซอร์สนี้ดูแลการคำนวณผังดวงและปฏิทินอย่างแม่นยำ หากต้องการวิเคราะห์ธาตุให้คุณ (Yong Shen), ดวงจื่อเว่ยโต่วซู่, เสี่ยงทายอี้จิง และความสมพงศ์เชิงลึก แนะนำใช้งานบนเว็บ Taijora:

- **[คำนวณดวงจีน BaZi ฟรี (หน้าหลัก)](https://taijora.com/th)** — ระบบผูกดวงโป๊ยหยี่สี่เถียวพร้อมปรับเวลาสุริยคติแท้
- **[ตารางผังดวงจีน BaZi 4 เสาและสิบเทพ](https://taijora.com/th/bazi-chart)** — ดูผัง 4 เสา ราศีแฝง และวัยจรแบบอินเทอร์แอกทีฟ
- **[ผูกดวงจื่อเว่ยโต่วซู่ (Zi Wei Dou Shu) ฟรี](https://taijora.com/en/tools/ziwei-chart)** — ผังดวงดาว 12 เรือนชะตา
- **[เสี่ยงทายอี้จิง 6 เส้น (Liu Yao) ฟรี](https://taijora.com/en/tools/liuyao)** — วิเคราะห์แนวโน้มเหตุการณ์เฉพาะเรื่อง
- **[แปลงปฏิทินจันทรคติจีนและ 24 สารทจีน](https://taijora.com/en/tools/lunar-converter)** — เทียบวันสากลและวันจันทรคติจีนอย่างแม่นยำ
- **[รายงานวิเคราะห์ชีวิต BaZi ฉบับสมบูรณ์](https://taijora.com/th/bazi-report/life-book)** — เจาะลึกธาตุให้คุณ การงาน การเงิน ความรัก และวัยจรตลอดชีวิต
- **[รายงานดวงชะตาประจำปี 2027](https://taijora.com/th/bazi-report/fortune-2027)** — คำแนะนำรายเดือนปี 2027 แพะไฟ (Ding Wei)
- **[รายงานความสมพงศ์ความรักและคู่ครอง BaZi](https://taijora.com/th/bazi-report/affinity-synastry)** — วิเคราะห์เสาวันเกิดและเบญจธาตุของคนทั้งสองอย่างละเอียด

## การพัฒนาและการติดตั้งใช้งานเอง

```bash
npm install
npm run typecheck
npm run build

# โหมด Stdio (ค่าเริ่มต้น)
npm start

# โหมด Streamable HTTP (พอร์ต 0.0.0.0:3100)
npm run start:http
```

หรือรันผ่าน Docker Compose:

```bash
docker compose up -d --build
curl http://127.0.0.1:3100/health
```

## สัญญาอนุญาต

MIT © [Taijora](https://taijora.com/th)
