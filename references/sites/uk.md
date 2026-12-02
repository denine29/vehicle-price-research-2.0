# 英国 UK — 站点坑位详段

> 市场码 UK · 30 段 · 品牌：Honda UK 本田英国 / Hyundai UK 现代英国 / Peugeot / Fiat / Ford / MG / Mitsubishi / Maxus / KGM / KG Mobility / Subaru / Škoda / Volvo / Lepas / Omoda / Jaecoo / Changan / Chery / Kia / Nissan / Lamborghini / Rolls-Royce / Lexus / Renault / Lotus / Suzuki / Leapmotor / Mazda / Morgan / Maserati / McLaren
> 返回索引 [../sites.md](../sites.md)（含通用方法 / 止损判定 / 集团级套路）
> 最后实测：2026-12-02 · 文中 snapshotVersion / token / 车型 id 均为当时实测值，必须现取

---

### Honda UK 本田英国（`www.honda.co.uk`：curl 全通，**grade 级价格藏在配置器页的内联 JSON**）✅

**结论：站点无任何反爬，curl 直通；但车型总览页只有 `from £X` 起价，**真正的 grade（配置等级）价格在每个车型的 `configurator.html` 页面内联数据里**，一条正则即可拿全。实测 8 车型 / 22 个 grade。**

| 项 | 内容 |
|---|---|
| 连通性 | ✅ curl 200（CloudFront），`/cars.html` 570 KB、配置器页 2.8 MB 均可直取 |
| **★ 车型清单** | `https://www.honda.co.uk/cars.html` 的车型卡片，8 款：`New Super-N`(BEV, £18,995) · `Jazz`(HEV, £28,475) · `HR-V`(HEV, £32,725) · `Civic`(HEV, £34,325) · `ZR-V`(HEV, £36,525) · `Prelude`(HEV, £41,595) · `CR-V Plug-in Hybrid`(PHEV, £47,795) · `CR-V Full Hybrid`(HEV, £48,075) |
| **★ grade 价入口** | 每款车一个配置器页：`https://www.honda.co.uk/cars/new/<slug>/configurator.html`，slug ∈ `super-n` `jazz-hybrid` `hr-v-hybrid` `civic-hybrid` `zr-v-hybrid` `prelude-hybrid` `cr-v-hybrid-suv` `plug-in-cr-v-hybrid-suv` |
| **★ 提取正则（核心）** | 页面 HTML 先 `html.unescape`，再用 `"price":"(\d{4,7})"[^{}]{0,400}?"gradeName":"([^"]{1,40})"` —— 价格与 gradeName 在**同一 JSON 对象**里，顺序是 price 在前、gradeName 在后（相隔约 200–300 字符，全是配置开关） |
| **★ 实测 grade 分布** | Super-N 2（Advance / Advance Two Tone）· Jazz 4（Elegance / Advance / Crosstar Advance / Advance Sport）· HR-V 5 · Civic 3 · ZR-V 3 · Prelude 1 · CR-V Full Hybrid 2（Elegance/Advance **- AWD**）· CR-V PHEV 2（Elegance/Advance **Tech 2WD PHEV**）|
| **⚠ 配置器页上还有一堆 £** | 选装件（`Fitted price: £1,800.00`）、促销文案（`£2,500 discount`）、以及顶部导航的 8 个 `from £X` 车系起价 —— **必须用 gradeName 配对正则**，否则会抓到几十条配件价（**Jazz 页有 50+ 个 £ 值，真 grade 只有 4 个**）|
| **★ 燃料归类** | `Super-N` → **BEV**；`CR-V Plug-in Hybrid` → **PHEV**；其余（Jazz/HR-V/Civic/ZR-V/Prelude/CR-V Full Hybrid）官网标 `Full Hybrid` → **HEV** |
| **★ 口径** | 页面脚注为 **OTR（On the Road）价**（含税含首次注册），非裸车 ex-showroom；与印度站口径不同，注意别混用 |
| 年款 | 页面不标 MY → 「官网无年款」|

> 📌 **通用教训**：**Honda 这类传统车企的「配置器」不是 SPA，而是把全量 grade 数据以 JSON 内联进 HTML**（2.8 MB / 页）。**先用 `html.unescape` 再按「字段对」正则抽**，比调 API 快得多；但**必须用 `gradeName` 做锚点**，否则满页配件价会污染结果。

---

### Hyundai UK 现代英国（`www.hyundai.com/uk/en`：curl 全通，**车系级起价在 models 页 JSON**，grade 级未公开）✅⚠️

**结论：站点无任何反爬，`/uk/en/models.html` 内嵌 `modelsOverview` JSON 给出全部车系起价；但**配置器是 SPA 且不吐 grade 价**，官网公开粒度只到「车系起价」。实测 17 条。**

| 项 | 内容 |
|---|---|
| 连通性 | ✅ curl 200（Cloudflare），models 页 113 KB、车型页 167 KB |
| **★ 数据位置** | `https://www.hyundai.com/uk/en/models.html`，HTML 里内嵌 `"modelsOverview":[...]`（按 tag 分组的 JSON 数组）——**先 `html.unescape`，再用括号计数截取该数组后 `json.loads`** |
| **★ 字段** | `modelName`（`All-new IONIQ 3` 这类，需去掉 `All-new ` 前缀）· `priceWithDisclaimer`（`£22,235`）· `promotionPrice`（**促销价，本任务为空**）· `ctaRequiredButtonLink` · `hidePrice` |
| **★ 分组 → 燃料** | `uk/electrified` → **BEV** · `uk/suv` → **PHEV** · `uk/hybrid` → **HEV** · `uk/classics` → **Gasoline** · `uk/hydrogen` → FCV |
| **★ 交付 17 条** | i20 20,010 · BAYON 24,065 · KONA 27,290 / KONA Hybrid 31,455 / KONA Electric 35,000 · INSTER 22,995 · TUCSON 30,985 / Hybrid 34,875 / PHEV 36,680 · SANTA FE Hybrid 49,090 / PHEV 53,200 · IONIQ 3 22,235 · IONIQ 5 40,695 · IONIQ 5 N 65,800 · IONIQ 6 47,050 · IONIQ 6 N 65,800 · IONIQ 9 64,995 |
| **⚠ 两条无价要剔** | `The new STARIA Electric`、`NEXO`（氢燃料）→ `priceWithDisclaimer` 为空，不入表 |
| **⚠ title 带后缀** | `IONIQ 6 N | Highlights`、`The new STARIA Electric | Highlights` —— 用 `split('|')[0]` 清理 |
| **⚠ 配置器拿不到 grade 价** | `/uk/en/models/<model>/configurator.html` 只有 25 KB SPA 壳 + `configurator-labels.model.json`（38 KB，纯文案标签），Playwright 等 12 s 也**没有任何车型/价格 XHR**；车型页（`/models/i20.html`）也只有 `from £20,010` 一个价 → **官网公开粒度就是车系级，不是没挖到** |
| 年款 | 页面不标 MY → 「官网无年款」|

> 📌 **通用教训**：**先判断「官网到底公开到哪一层」，再决定要不要死磕配置器**。Hyundai UK 三个入口（models 页 / 车型页 / 配置器）都只到车系起价 —— 这时**车系级就是正确交付**，硬挖 grade 只会浪费时间。判别特征：配置器页体积 < 30 KB（纯壳）、无价格类 XHR、车型页只有一个 `from £X`。

---

### 🇬🇧 Peugeot UK（英国）— 官方 Price List 是 InDesign 在线文档，只能 OCR

**站点**：`www.peugeot.co.uk`（Akamai，curl 403 / 无头 403 / **有头 200**）；`store.peugeot.co.uk`（**全通，无 403**）

#### 三层数据源与取舍

| 层 | 入口 | 覆盖度 | 口径 | 用途 |
|---|---|---|---|---|
| ① 首页 / offers 页 | `/offers/<nameplate-slug>` | 仅**库存配置**（208 只有 6 条） | `catalogAmount` = On The Road MRRP ✅ | 交叉校验 |
| ② 配置器 trim 页 | `/trim/configurable/<slug>` | 只回该 trim 的 5 个 engine 价 | `totalAmount`（**折后**，无 `catalogAmount`） | 取 trim 清单 |
| ③ **官方价目表** | `pricelist.varioweb.co.uk/peugeot-<model>/` | **完整 trim × engine** | **On The Road MRRP** ✅ | **主用** |

> ⚠ **`?trim=` 参数被忽略**：`/trim/configurable/208-5-door?trim=allure` 不管传什么，都返回 STYLE 的同一份 5 个 engine 价。想切 trim 只能用 `/selector/configurable/<slug>/<trim>/<engine-slug>/<colour>/<interior>`，且该页返回的是 `mtoOffers` 而非 `initialOffer`，取价麻烦。
> ⚠ **GraphQL 存在但不可直用**：`https://store.peugeot.co.uk/graphql` 与 `/api/graphql` 都返回 200，但 introspection 被禁（`GRAPHQL_VALIDATION_FAILED`），手写 query 也全失败 —— 是 **persisted query + 平台注入 token**，**别再试，直接抓 SSR 的 `__NEXT_DATA__`**。

#### 价目表文档链（关键）

```
pricelist.varioweb.co.uk/peugeot-208/          ← HTML 壳 327 B，内嵌 iframe
  └ https://indd.adobe.com/view/<docId>        ← Adobe InDesign 在线发布
      └ /content/2/<docId>/<ver>/package/<prefix>/publication-<N>.html   ← 逐页
      └ /content/2/<docId>/<ver>/package/<prefix>/manifest.json          ← 页数 + documentName
```

- `<ver>`（如 `3583774602555`）**静态 HTML 里没有**，只能**用浏览器打开 `/view/<id>` 并拦截 `indd.adobe.com/content` 请求**取前缀；`VERSION_PREFIX`（如 `5cvj`）可从 `/view/<id>` 的 `readerViewDataFromServer.MANIFEST_BODY` 里读 `VERSION_PREFIX` 字段。
- `manifest.json` 的 `pages.length` = 总页数；`documentName` 可判类型（`Specification Guide` / `Price Guide`）。

#### ★ 页面文字是矢量轮廓，HTML 里没有文本

- `publication-<N>.html` 里文字被转成 **SVG path**（`publication-web-resources/image/*.svgz`，gzip 解压后 `<text>` / `<tspan>` 节点数 = **0**）。
- `inner_text` / `textContent` 都取不到（返回空白字符）。
- **唯一可行：截图 → OCR**。截图参数：`viewport 1191x670`、`device_scale_factor=2`、`full_page=True`，裁掉底部黑色导航条（`h*0.86`）。

#### ★ OCR 解析套路（这套跑通了 109 条）

1. **定位 Price List 页**：裁顶部 20% 高度 OCR，找 `PRICE LIST` / `PRICE GUIDE`。位置规律 = 封面 1 页 + 标准配置 N 页（每 trim 1 页）→ Price List 2 页。
2. **整页 `--psm 6` + 行聚类**（y 差 < 14 合并）。
3. **算术校验挑列**（**不要硬编码 x 坐标**，各车型列位置不同）：

   ```
   Basic MRRP + VAT = Total MRRP
   Total MRRP + OTR Costs = On The Road MRRP   ← 目标列
   ```
   滑动窗口 5 个金额，找同时满足两式的连续组；容差 1.0 英镑。
4. **失败行补漏**：裁该行横带 `(0.30w, y-18, w, y+30)` → **放大 2x** → `--psm 7` 重识别。
5. **仍失败** → 退化取**行内最大金额**（On The Road 恒为该行最大值，大于 P11D 与 ECG-deducted 列）。
6. **缺口兜底**：页面顶部 `y≈280-400` 常被表头挤丢，单独裁该带放大 OCR。

> ⚠ 价格前可能带 `£`（`£26,204.17`），正则必须写成 `[£$]?\s?(\d{1,3}(?:,\d{3})+\.\d{2})` 并**取 group(1)**；否则 `fullmatch` 全部漏掉（E-Rifter / E-Traveller 页全带 £）。

#### ★ 价格口径（Stellantis 英国特有）

价目表列顺序：

```
Engine | Fuel | HP | Titre Code | CO2 | Basic MRRP | VAT | Total MRRP | OTR Costs | On The Road MRRP | On The Road MRRP - Electric Car Grant Deducted | P11D | Electric Range | BiK%
```

- ✅ **取第 10 列「On The Road MRRP」**（= 未扣补贴的 OTR 目录价，与 store 的 `catalogAmount` 完全一致）
- ❌ **不取第 11 列「Electric Car Grant Deducted」**（纯电已扣 £1,500 补贴）
- ❌ 不取 `Basic MRRP`（不含 VAT）
- **OTR Costs 按动力不同**：汽油 1,570 · 混动/柴油 1,520 · 插混 1,230-1,250 · 纯电 1,125

#### ★ 分组与 trim 命名（不要靠 OCR 认 trim 标签）

- **trim 标签 OCR 不可靠**（`STYLE`/`GT`/`GT PREMIUM` 常识别失败或错位）。
- **用「动力重复即新组」规则**：组内动力不重复，遇到与上一行相同的 engine 关键词就切组。实测 208/2008/3008/308/408/5008 全部成立（每组都以汽油或混动开头）。
- **trim 名从 store 拿**：`/trim/configurable/<slug>` 的 `configurationOptions.trims` 给出该名系全部 trim（含 slug、`baseAmount`），**按价格升序**与 PDF 组顺序一一对应（PDF 恒按价格升序排版）。
- ⚠ **组数必须 == trim 数**才按序对应；不等说明有组被漏识别，回头补 OCR。

#### 交付结果（20261021）

`Peugeot_UK_官网价_20261021.xlsx`，**109 条 / 10 个名系**：

| 名系 | 条数 | 价格区间 |
|---|---|---|
| 208 | 18 | £20,565 – 29,815 |
| 2008 | 13 | £25,765 – 33,515 |
| 3008 | 17 | £35,015 – 45,615 |
| 308 | 12 | £30,065 – 38,970 |
| 308 SW | 12 | £31,265 – 40,470 |
| 408 | 9 | £32,065 – 43,965 |
| 5008 | 17 | £38,615 – 49,310 |
| E-208 GTi | 1 | £34,995 |
| E-Rifter | 4 | £32,570 – 36,265 |
| E-Traveller | 6 | £37,060 – 49,095 |

燃油：BEV 49 · HEV 27 · PHEV 17 · Gasoline 10 · Diesel 6。

**未纳入**：
- **燃油 Rifter**（`pricelist` 的 rifter 文档 p6 列了 7 条 24,065-32,475）—— store 与官网首页均无该车，判定已停售。
- **Boxer / Expert / Partner**（LCV 商用车线，非乘用）。
- **508**：`pricelist.varioware.co.uk/peugeot-508/` 是 315 B 空壳、无 iframe，UK 已停售。

---

### 🇬🇧 Fiat UK（英国）— 只有车系级，官网主站 JS 全挂

**站点**：`www.fiat.co.uk`（Akamai，curl 403；**有头浏览器 200 但只有 61 KB 静态壳，`domcontentloaded` 超时、`links=0`、无任何价格** —— JS 被墙）；`store.fiat.co.uk`（**全通**）

#### 可用数据源只有一个

`https://store.fiat.co.uk/compare` → `__NEXT_DATA__.props.pageProps.models`

```json
{"model": {"id": "customize?commercialModelCode=3020H", "title": "500 Hybrid Hatchback"},
 "bodyStyle": {"id": "HATCHBACK"},
 "availableFuelCodes": ["pet" | "mhev" | "elec"],
 "prices": {"cash": {"baseAmount": 18994.68}}}
```

- **只有 10 个车系，每个一个起价** —— 这就是官网公开粒度。
- `baseAmount` 是**含 VAT 的车价**，部分带小数（18,994.68），官网展示取整 → 交付时四舍五入到整数（£18,995）。
- `availableFuelCodes`：`pet` → Gasoline · `mhev` → MHEV · `elec` → BEV。

#### 三条走不通的路（别重复）

| 尝试 | 结果 |
|---|---|
| `pricelist.varioweb.co.uk/` 索引 | 只有 5 条：Citroën C3、Fiat 500、Fiat Pro Doblo/Ducato/Scudo —— **Fiat 乘用车只有 500 一份文档，且是 `All Electric Fiat 500`** |
| `pricelist.varioweb.co.uk/fiat-<其他车型>/` | 全部 404（试过 500-hybrid / 500e / 600 / 600e / grande-panda / panda / topolino / ducato） |
| `store.fiat.co.uk/trim/configurable/<code>` 等 | 全部 **302 → `/error`**（Fiat 的 store 没有 trim 配置器） |

#### 交付结果（20261021）

`Fiat_UK_官网价_20261021.xlsx`，**10 条 / 4 个名系**：500 Hybrid Hatchback £18,995 · 500 Hybrid Cabrio £21,995 · 500e Hatchback £20,995 · 500e Cabrio £26,995 · 500e Armani £29,995 · Grande Panda Electric £21,495 · Grande Panda Hybrid £23,495 · 600 Petrol £23,995 · 600 Hybrid £25,995 · 600e £26,995。

---

### 🇬🇧 Ford UK（英国）— 官方 Price List PDF 在 /cars/<model>/pricelist

**站点**：`www.ford.co.uk`（Akamai；curl 全 **000**，有头浏览器 200 但首页仅 106 KB 壳、`domcontentloaded` 常超时，需 `wait_until='commit'` + 多轮等待）

#### ⚠ 第一坑：`/cars` 页的价格全是促销价，不能采

`/cars` 车型卡片写的是 **`Recommended On The Road Promotional Price from £X`**，且部分注明 `with £3,750 EV Government Grant`。按规则不采。真实目录价在 PDF 里，两者差额实例：

| 车型 | /cars 促销价 | PDF OTR 目录价 | 差 |
|---|---|---|---|
| Puma | 26,145 | **27,145** | 1,000 |
| Capri | 33,985 | **36,985** | 3,000 |
| Explorer | 32,685 | **35,185** | 2,500 |
| Mustang | 57,670 | **58,670** | 1,000 |
| Puma Gen-E | 25,245（含 EV 补贴） | **29,995** | 4,750 |
| Tourneo Courier / Connect / Custom | 28,490 / 35,330 / 60,492.8 | **同值** | 0 |

> Tourneo 系列无促销，`/cars` 与 PDF 一致，可直接交叉校验。

#### ★ 价目表路径

```
https://www.ford.co.uk/cars/<model>/pricelist        ← 页面内嵌 PDF 链接
  └ /content/dam/guxeu/uk/documents/price-list/cars/PL-*.pdf
```

- **PDF 直链 curl 也是 000**（Akamai）→ 必须**浏览器内 `fetch` + base64 回传**。
- ⚠ **文件名日期不可信**：`PL-en_gb-puma-october-2025.pdf` 的实际内容是 **`Puma ICE 27.00 MY ... Effective 5th August 2026`**（文件被覆盖更新，名字没改）。**一律以 `pdfinfo` 的 `Title` 字段判版本与年款**。

#### 各车型文件与年款（2026-10 采集）

| 车型 | PDF | pdfinfo Title 里的年款 | 条数 |
|---|---|---|---|
| Puma | `PL-en_gb-puma-october-2025.pdf` | `Puma ICE 27.00 MY` | 13 |
| Puma Gen-E | `PL_Puma_Gen-E_Customer_Price_List-Effective_1st_January_2026.pdf` | `27.00MY` | 4 |
| Kuga | `PL-All_New_Kuga.pdf` | `Kuga 27.25MY` | 14 |
| Capri | `PL-Capri_Customer_Price_List.pdf` | 无 MY | 6 |
| Explorer | `PL-Explorer_Customer_Price_List.pdf` | 无 MY | 7 |
| Mustang | `PL-new_mustang_s650.pdf` | `Mustang 2026MY` | 6 |
| Mustang Mach-E | `PL-Mach-E-2026MY.pdf` | `2026MY` | 4 |
| Tourneo Courier | `PL-All_New_Tourneo_Courier.pdf` | `27MY` | 6 |
| Tourneo Connect | `PL-tourneo_connect.pdf`（在 `price-list/commercial-vehicles/`） | `27MY` | 10 |
| Tourneo Custom | `PL-New_Tourneo_Custom_2026.pdf` | `27.25MY` | 59 |

**无价目表**：`/cars/mustang-gtd/pricelist` → **404**，`/cars` 卡片只有 `Discover Mustang GTD`（无价）→ 限量超跑询价，不入表。

#### ★ 通用提取规则：行内最后一个「带千分位逗号」的金额 = OTR

各车型 PDF 列数完全不同（Puma 10 列 / Capri 13 列 / Tourneo Custom 15 列），但**目标列恒为行内最后一个带逗号的金额**：

```
Puma       : ... £22,175.00 £26,610.00 £27,145.00 £133.18 £266.35   → 27,145 ✓
Capri      : ... £30,745.83 £36,895.00 £36,985.00 £24.61  £49.23    → 36,985 ✓
T.Custom   : ... 57195 46,050 55,260 50,989.83 60,492.80 351.61 703.22 → 60,492.80 ✓
```

- BIK 月度值（`133.18`）**不带逗号** → 天然排除
- CAP Code（`57195`）、GVM（`320`）、CO2（`122`）、VED（`3420`）**都不带逗号** → 排除
- **噪声过滤**：`left` 以 `If ` / `●` / `•` / `-` 开头，或词数 < 3 / > 20 的行（脚注、保修条款、技术数据）全部丢弃

#### ★ Ford 的燃料命名陷阱

| PDF 写法 | 实际归类 |
|---|---|
| `1.0L EcoBoost Hybrid (mHEV)` | **MHEV**（Puma 全系） |
| `2.5L Duratec FHEV` / `Self-Charging Hybrid` | **HEV** |
| `2.5L Duratec PHEV` / `Plug-In Hybrid` | **PHEV** |
| `1.5L EcoBoost 150PS ... PHEV` | **PHEV**（Tourneo Connect 有这款） |
| `1.0L EcoBoost 125PS`（无 Hybrid 字样） | Gasoline |
| `71kWh / 46kWh / 53kWh ... Electric` | BEV |

> ⚠ **Puma 全系都是 mHEV**，`/cars` 卡片写 "Hybrid SUV" 很容易误判成 HEV。

#### ★ 两个特殊处理

**1. Mustang 的 PDF 是图片版**
- `pdftotext` 只出页码，正文全是 JPEG（`pdfimages -list` 可见）。
- 处理：`pdftoppm -r 200 -png` → `tesseract --psm 6` 逐页 OCR → 先按 `£` 计数定位价格页（p-03 有价格表，p-08 是配件表，p-05 是颜色/座椅选装）。
- 识别后务必与 **p-02 封底的 `from £58,670 / £70,940`** 交叉校验。

**2. Tourneo Custom 的 trim 在分组标题行**
- 结构：`SWB Tourneo` / `LWB Tourneo`（车身）→ `Zetec - 8 Seats/...`（trim）→ 若干动力行。
- 需顺序扫描并**继承**当前 body 与 trim。
- ⚠ PDF 后半部（约 line 560+）是**技术数据表**和 **MS-RT 延伸配置**（8/9 座不同价），会污染提取 → **限定只扫主价格表区间**（line 380-566）。
- 主表 59 条：SWB/LWB × Zetec/Titanium/Titanium Luxe/Active/Titanium X/Titanium X Luxe + SWB MS-RT 3 条；**LWB MS-RT 未纳入**（只在延伸页出现，行结构不同）。

#### 交付结果（20261022）

`Ford_UK_官网价_20261022.xlsx`，**129 条 / 10 个车型**，价格区间 £27,145 – £83,235。

燃油：Diesel 37 · BEV 36 · PHEV 21 · Gasoline 15 · MHEV 13 · HEV 7。

**未纳入**：Mustang GTD（无价目表、官网无价）；Ford 商用车线（Transit / Ranger 等，属 `/vans-and-pickups`）。

---

### MG UK（`www.mg.co.uk`：**配置器页逐 trim 给 `Cash Price Details Total`；15 车型 35 版本**）✅

- **可达性**：`www.mg.co.uk` curl 200；车型页 `/model/<slug>` 与配置器 `/configurator/<slug>` 均 200（2026-11-25）。
- **★ 车型/版本（15 车系 35 版本）**：MG3（SE 17 995）· MG3 Hybrid+（SE 19 995 / Trophy 21 995）· MG4 EV Urban（Comfort SR 23 495 / Comfort LR 25 995 / Premium LR 28 495 / Design Edition 29 495）· MG4 EV（Premium LR 30 495 / Premium ER 33 495 / XPOWER 34 495）· MG ZS（SE 21 495）· MG ZS Hybrid+（SE 23 995 / Trophy 26 495）· MGS5 EV（SE 28 995 / SE LR 31 495 / Trophy LR 33 995）· MGS6 EV（SE LR 37 995 / Trophy LR 40 995 / Trophy Dual Motor 43 995）· MG HS（SE 27 495 / Trophy 29 995）· MG HS Hybrid+（SE 30 495 / Trophy 32 995）· MG HS PHEV（SE 33 495 / Trophy 35 995）· MGS9 PHEV（Comfort 34 210 / Premium 37 995）· MG IM5（75 SR 39 950 / 100 LR 45 495 / 100 Performance 48 995）· MG IM6（100 LR 48 495 / 100 Performance 51 495 / 100 Launch Edition 53 495）· MG Cyberster（Trophy 55 245 / GT 60 245）。
- **取价源**：配置器页 `Compare trims` 段逐 trim `£X`；页面 `Price Details Total` 与 trim 价一致。全系 `官网无年款`（无 MY/model year 字段）。
- **燃油**：BEV 21 · HEV 6 · PHEV 4 · Gasoline 4。
- **交付结果**：`MG_UK_官网价_20261125.xlsx`，**35 条 / 15 车系**；£17 995–£60 245。
- **实测**：2026-11-25
- **来源**：`https://www.mg.co.uk/model/<slug>`；`https://www.mg.co.uk/configurator/<slug>`（slug 同车系）
- **原文**：`Compare trims Premium Long Range £30,495 Premium Extended Range £33,495 XPOWER £34,495`；`Price Details Total: £30,495`；`MG Cyberster Trophy £55,245 GT £60,245`

---

### Mitsubishi UK（`www.mitsubishi-motors.co.uk`：**当前 2 车系 L200 / Outlander PHEV；model-range 页逐 trim 给价**）✅

- **可达性**：`www.mitsubishi-motors.co.uk` curl 200（末尾偶发超时但已收全页）；`/model-range/{l200,outlander-phev}/` 200（2026-11-25）。
- **★ 车型/版本（2 车系 4 版本）**：L200 **Titan £36 295 / Barbarian £39 995**（`CVOTR (Excl. VAT)`）· Outlander PHEV **Nativa £46 995 / Diamond £49 995**（`OTR Price`）。
- **年款**：车型页无 MY/model year → 全部 `官网无年款`。
- **燃油**：L200 Diesel；Outlander PHEV = PHEV。
- **交付结果**：`Mitsubishi_UK_官网价_20261125.xlsx`，**4 条 / 2 车系**；£36 295–£49 995；L200 为不含 VAT 的 CVOTR，Outlander 为 OTR。
- **实测**：2026-11-25
- **来源**：`https://mitsubishi-motors.co.uk/model-range/l200/`；`https://mitsubishi-motors.co.uk/model-range/outlander-phev/`
- **原文**：`Trim Levels Titan Barbarian`；`CVOTR (Excl. VAT) From £36,295` / `£39,995`；`Trim Levels Nativa Diamond`；`OTR Price From £46,995` / `£49,995`

---

### Maxus UK（`www.maxus.co.uk` 仍是 GoDaddy 停放页；实际官方站 `saicmaxus.co.uk`，**10 车系 59 个版本全部不标价**）⚠️

- **可达性**：`www.maxus.co.uk` 依旧 114 B 跳 `/lander`（GoDaddy parking，2026-12-02 复测）；SAIC 全球站 `en.saicmaxus.com` 的 UK 链接指向 `https://saicmaxus.co.uk/`（Harris MAXUS UK）。该站受 Imperva Incapsula 保护：curl 任何路径都回 853 B 挑战页，**headless Chrome（CDP）可正常渲染**。
- **★ 车型/版本**：`/our-range/new-vans/<slug>/` 的 “Versions — Explore the available variants” 卡片：DELIVER 7 4 · DELIVER 9 12 · T60 MAX 1 · eDELIVER 3 2 · eDELIVER 5 6 · eDELIVER 7 5 · eDELIVER 9 19 · eTERRON 9 2 · MIFA 7 3 · MIFA 9 5 = **59**。
- **⚠️ 全站不标 MSRP**：车型页 / 规格表 PDF / 站点均无版本价；range 页只留 `Prices from (Ex. VAT) £{{price}}` 模板，offer 卡是 `offer-price="£0.00"`（空）。唯一价格是促销/金融示例，**且不绑定版本**：
  - 新闻 2026-08-07 `DELIVER 7 ... from £19,995`；
  - offer 页 `Lease Purchase ... Vehicle cash price £28,435.00`（DELIVER 7）、`£28,012.60`（DELIVER 9）、`£32,848.48`（DELIVER 9 Dropside 改装车）；
  - 其余只有周租/月租：`£80 / £85 / £99 / £138 / £88 weekly equivalent`。
- **口径判定**：这些数字是 campaign/金融示例，页面未写 LV/L 版本，且 2026-08 的 from 价与 Q4 金融 cash price 互相矛盾（19,995 vs 28,435）→ **不能当版本 MSRP**。故 DELIVER 7 / DELIVER 9 的 16 行记 `未核实`；其余 43 行 `官网无价格`。
- **年款**：站点与规格 PDF 均无车辆年款（页脚版权 2026、sitemap lastmod 只是站点时间）→ `官网无年款`。
- **燃油**：DELIVER 7 / DELIVER 9 / T60 MAX 为 2.0 turbo diesel → Diesel 17；6 个电动车型 BEV 42。
- **未纳入**：DELIVER 9 Dropside 等 Work Ready 改装车（`/conversions/`，非车型序列）。
- **交付结果**：`MAXUS_UK_官网价_20261202.xlsx`，**59 条 / 10 车系**。
- **实测**：2026-12-02
- **来源**：`https://saicmaxus.co.uk/our-range/`；`https://saicmaxus.co.uk/our-range/new-vans/{deliver-7,deliver-9,t60-max,edeliver-3,edeliver-5,edeliver-7,edeliver-9,eterron-9,mifa-7,mifa-9}/`；`https://saicmaxus.co.uk/offers/deliver-7/`；`https://saicmaxus.co.uk/news/19-995-67-per-week-harris-maxus-uk-throws-down-gauntlet-to-medium-van-market/`
- **原文**：`Prices from (Ex. VAT) £{{price}}`；`offer-price="£0.00"`；`Vehicle cash price £28,435.00`；`from £19,995`
---

### KGM / KG Mobility（UK 英国 `www.kgm-motors.co.uk`：**配置器 API 直出 9 车系 19 个 variant，统一取官方 `otrPrice`**）✅

- **可达性**：`www.kgm-motors.co.uk` curl 200（Umbraco）；`/configurator/` 200，配置器脚本 `/assets/apps.min.js`；**`GET /api/configurator/viewModel/?ts=<ms>` curl 200（235 KB JSON）**（2026-11-23）。
- **★ 取价源**：JSON `products[].trims[].variants[]`：
  - **全部乘用车与商用车统一取 `otrPrice`**（含 `basicPrice` + `vat` + `registrationFee` £55 + `firstYearsRoadTax`）
  - `priceExcVAT` 只作 cross-check，**不得写入主表**，避免 OTR 与 ex-VAT 混价
  - `product.year` = `MY24` / `MY25` / `MY26` → 年款直接写 MYxx
- **★ 车型/variant（9 车系 / 19 版本）**：
  - **Tivoli（MY24）**：K40 1.5 Petrol Automatic **£25,829** · K40 1.5 Petrol Manual **£24,045**
  - **Torres Hybrid（MY25）**：K40 1.5 Petrol HEV **£35,995**
  - **Torres EVX（MY24）**：K30 **£35,495** · K40 **£37,795**
  - **Actyon Hybrid（MY25）**：K50 1.5 Petrol HEV **£38,995**
  - **Rexton（MY24）**：K30 2.2 Diesel Automatic **£42,615** · K51 2.2 Diesel Automatic **£49,345**
  - **Rexton Commercial（MY25）**：K30 **£43,111 OTR** · K51 **£47,911 OTR**
  - **Musso / Musso Pick-Up（MY24）**：Rebel Auto £40,693 · Rebel Manual £39,493 · Rebel 2-Seat Auto £40,693 · Saracen Auto £44,053 · Saracen 2-Seat Auto £44,053 · Saracen+ Auto £45,529（全部 OTR）
  - **Musso EV（MY26）**：Musso EV **£39,995**
  - **Musso Rhino（MY26）**：Rhino Auto **£46,711 OTR** · Rhino+ Auto **£47,911 OTR**
- **⚠ 导航 `From £` ≠ 全部版本**：`/new-cars/` 只给车系起价；Tivoli 的 Automatic（£25,829）比导航 From（£24,045 = Manual）高，必须进配置器 API 取 variant。
- **年款**：配置器 `product.year` 逐字 `MY24`/`MY25`/`MY26`；页面 `2025 KGM range` 是 WLTP 年度、`2026` 是版权年，不混用。
- **燃油**：Tivoli/EQX 等 `fuelType=Petrol` 但 variant 名带 `HEV` 的（Torres Hybrid / Actyon）判 HEV；Torres EVX / Musso EV = BEV；Rexton / Musso / Rhino = Diesel。
- **交付结果**：`KGM_UK_官网价_20261123.xlsx`，**19 条 / 9 车系**；£24,045–£49,345；Gasoline 2 · HEV 2 · BEV 3 · Diesel 12；年款 MY24 8 · MY25 5 · MY26 6。
- **实测**：2026-11-23
- **来源**：`https://www.kgm-motors.co.uk/configurator/`；`https://www.kgm-motors.co.uk/assets/apps.min.js`；`https://www.kgm-motors.co.uk/api/configurator/viewModel/`
- **原文**：`"year":"MY24"`；`"otrPrice":25829`；`"otrPrice":43111`；`"priceExcVAT":35995`；`"name":"K40 1.5 Petrol Automatic"`；`"fuelType":"Petrol"`；`"name":"K40 1.5 Petrol HEV"`
- **跨市场差异**：RU/KR 使用各自官网 API/PDF；UK 必须从本配置器取 `otrPrice`，不能套用其他市场的 ex-VAT 或 PDF 口径。

---

### Subaru（UK 英国 `subaru.co.uk`：**车型页 Price Breakdown 逐 trim 的 Total On The Road Price，14 版本**）✅

- **可达性**：`subaru.co.uk` curl 200（351 KB）；`/overview/{crosstrek,forester,outback,solterra,e-outback}` 均 200（2026-11-23）。
- **★ 取价源**：车型页 `Price Breakdown` 表逐 trim 给 `Basic Retail / VAT / Total Retail / Delivery £600 / 12 Months RFL / DVLA £55 / Total On The Road Price` → **取最后一列 OTR**。
- **★ 车型/trim/OTR**：
  - **Crosstrek**：2.0i e-Boxer Limited 5dr Lineartronic **£35,995** · 2.0i e-Boxer Touring 5dr Lineartronic **£38,100**
  - **Forester**：2.0i Limited **£39,995** · 2.0i Field **£41,545** · 2.0i Touring **£44,100**
  - **Outback**：2.5i Limited **£40,495** · 2.5i Field **£42,655** · 2.5i Touring **£45,645**
  - **Solterra**：Limited **£52,505** · Touring **£55,505**
  - **e-Outback**：AWD **£49,995** · FIELD **£51,995** · TOURING **£52,495** · TOURING+ **£54,995**
- **年款**：Price Breakdown/车型页无 MY/model year → 全部 `官网无年款`。
- **燃油**：Crosstrek / Forester 的 e-Boxer 为 **MHEV**（官网写 Self-Charging Hybrid Petrol，按 BE 段同一 e-BOXER 判法）· Outback 2.5i = Gasoline · Solterra / e-Outback = BEV。
- **交付结果**：`Subaru_UK_官网价_20261123.xlsx`，**14 条 / 5 车系**；£35,995–£55,505；MHEV 5 · Gasoline 3 · BEV 6。
- **实测**：2026-11-23
- **来源**：`https://subaru.co.uk/overview/{crosstrek,forester,outback,solterra,e-outback}`
- **原文**：`2.0i e-Boxer Limited 5dr Lineartronic … Total On The Road Price £35,995.00`；`2.0i Limited | £39,995.00`；`2.5i Touring … £45,645.00`；`Limited Touring … Total On The Road Price £52,505.00 / £55,505.00`；`AWD | £49,995.00 FIELD | £51,995.00 TOURING | £52,495.00 TOURING+ | £54,995.00`

---

### Škoda（UK 英国 `www.skoda.co.uk`：**range 页只给 trim 入门 `From*` 价；完整版本必须走配置器 `GetEnginePricesByTrim`，14 车系 171 个 trim×发动机组合，MY2027**）✅

- **可达性**：`www.skoda.co.uk` curl 200；`/new-cars/<model>/<model>-range` 均 200；配置器 `cc.skoda-auto.com` 需浏览器 session（裸 curl `Invalid use - 100`），用页面内 `fetch`（2026-11-23）。
- **⚠ 首采漏版原因（用户指出）**：range 页每个 trim 只写 `See more <trim> From* £ X`，X 是**该 trim 入门发动机价**；同一 trim 点进去还有 1.0 MPI / 1.0 TSI 95 PS / 1.0 TSI 116 PS 6G Man / 116 PS DSG 等，价格各不同。只解析 range 页会得到 73 条、漏掉一半以上（实际 171 条）。**必须取配置器逐发动机价**。
- **★ 完整取价链路**：
  1. 从任一 range 页配置器链接取 `snapshotVersion`（如 `ff1a936e-…`）、`modelCode`（class）。
  2. 取 webcache：`https://c3poweb.blob.core.windows.net/webcache/<sv>/GBR/2027/<class>/trimlines-en-GB.json`（每个 trim 的 `id`/`name`/`carlineName`/`defaultModelId`）与 `.../engines-en-GB.json`（`id`/`name`/`power.formatted`/`transmissionName`/`fuelName`/`trimlines[]`）。
  3. 逐 trim `POST https://cc.skoda-auto.com/c3popr/v3/GetEnginePricesByTrim`，body **`{"ModelId":"<defaultModelId>"}`** → `prices.<engineId>.price`（OTR）。
  4. 以 `trimline.id` 关联 engines JSON，拼 `{车系} {trim} {发动机} {功率} {变速箱}`。
- **★ class 映射**：PY Elroq · 5A Enyaq + Enyaq Coupé · PX Epiq · PJ Fabia Hatch · NW Kamiq + Scala · NU Karoq · PS Kodiaq · PV Octavia Hatch + Estate · PZ Peaq · NZ Superb Hatch + Estate。
- **★ 车系/版本数（14 / 171）**：Elroq 7 trims · Enyaq 7 · Enyaq Coupé 4 · Epiq 6 · Fabia 5 · Kamiq 4 · Karoq 5 · Kodiaq 10 · Octavia Estate 5 · Octavia Hatch 6 · Peaq 3 · Scala 3 · Superb Estate 4 · Superb Hatch 4；展开发动机后共 171 行。
  - Fabia SE Edition 例：1.0 MPI 80 PS 5G Man £21,240 · 1.0 TSI 95 PS 5G Man £21,790 · 1.0 TSI 116 PS 6G Man £22,290 · 1.0 TSI 116 PS DSG £23,290。
- **年款**：配置器 id 第三段与 webcache 路径均为 **2027**（配置器法律说明写 current model year）→ 全部 **2027**（不再写官网无年款）。
- **燃油**：按 engines JSON `fuelName`：**BEV 27 · Gasoline 80 · Diesel 33 · MHEV 21 · PHEV 10**；`Mild hybrid`→MHEV、`Plug-in hybrid`→PHEV。
- **交付结果**：`Skoda_UK_官网价_20261123.xlsx`，**171 条 / 14 车系**；£21,240–£58,280；年款全 **2027**。
- **实测**：2026-11-23
- **来源**：`https://www.skoda.co.uk/new-cars/...-range`；`https://cc.skoda-auto.com/c3popr/v3/GetEnginePricesByTrim`；`https://c3poweb.blob.core.windows.net/webcache/<sv>/GBR/2027/<class>/{trimlines,engines}-en-GB.json`
- **原文**：`See more SE Edition From* £ 21,240`；`1.0 MPI 80 PS 5G Man`；`1.0 TSI 95 PS 5G Man`；`1.0 TSI 116 PS 6G Man`；`1.0 TSI 116 PS DSG`；`Total price £21,240`

---

### Volvo（UK 英国 `www.volvocars.com/uk`：**真浏览器 build 页；13 个 MY27 车系 65 个 Level × Powertrain 版本；trim+引擎逐行**）✅

- **可达性**：`www.volvocars.com/uk` 裸 curl 常被 Akamai 403；真浏览器正常。`/uk/build/` 一次性列出 13 个 build 入口（EX30/EX90/EX60/EX40/EC40/ES90；XC90 PHEV+MHEV、XC60 PHEV+MHEV、XC40、V60 PHEV+MHEV），每个 build 页给 `Version`（子车型）、`Level`（Core/Plus/Plus Pro/Ultra/Ultra Pro）、`Powertrain` 及价格（2026-11-25）。
- **★ 取价方式（trim × 动力）**：主表按 `{Level} {Powertrain}` 逐行，价格 = Level 卡基础价 + Powertrain 加价。已实测 EX30 Core 选 `P5 Long Range Electric` 时头部价 £35,585 = 31,385 + 4,200，确认可叠加。`Version` 卡的 `From £` 用于 Black Edition / Cross Country 等子车型。
- **★ 动力加价**：EX30 `P5 Electric` 标准 / `P5 Long Range Electric +£4,200`；EX90 `Single Motor` 标准 / `Twin Motor +£5,900`；EX60 `P6 Electric` 标准 / `P10 AWD +£3,000` / `P12 AWD +£8,000`；EX40、EC40 `P5 Long Range` 标准 / `P8 AWD +£4,000`；ES90 仅 `Single Motor Extended Range`；XC90/XC60/V60 PHEV 仅 `T8 AWD`；XC90/XC60 MHEV 仅 `B5 AWD`；XC40 仅 `B3`；V60 MHEV 仅 `B4`。
- **★ 车系/Level 基础价（MY27）**：
  - EX30：Core 31 385 / Plus 33 485 / Ultra 41 685；Black Edition 38 685；Cross Country 39 260
  - EX90：Core 73 160 / Plus 80 160 / Ultra 93 860
  - EX60：Plus 56 860 / Ultra 62 360
  - EX40：Plus 43 860 / Plus Pro 45 860 / Ultra 47 860 / Ultra Pro 49 860
  - EC40：Plus Pro 45 860 / Ultra Pro 49 860
  - ES90：Plus 67 560 / Ultra 77 260
  - XC90 PHEV：Core 75 765 / Plus 78 265 / Plus Pro 81 765 / Ultra 85 765 / Ultra Pro 89 265 / Black Edition 83 765
  - XC90 MHEV：Core 56 120 / Plus 58 620 / Plus Pro 63 270 / Ultra 67 270 / Ultra Pro 70 770 / Black Edition 65 270
  - XC60 PHEV：Core 56 765 / Plus 61 265 / Plus Pro 65 365 / Ultra 70 865 / Black Edition 63 015
  - XC60 MHEV：Core 42 860 / Plus 48 220 / Plus Pro 52 320 / Ultra 57 420 / Black Edition 49 970
  - XC40：Core 37 710 / Plus 39 210 / Plus Pro 40 460 / Ultra 44 060 / Ultra Pro 46 760
  - V60 PHEV：Plus 52 765 / Ultra 57 365
  - V60 MHEV：Plus 45 210 / Ultra 49 810
- **年款**：build URL/配置数据为 **MY27**（`my=2027`、`Delivery Mid March 2027`、车型图 2027）→ 年款 2027。
- **燃油**：EX30/EX90/EX60/EX40/EC40/ES90 = BEV；XC90/XC60/V60 各 PHEV + MHEV 两套；XC40 = MHEV。
- **交付结果**：`Volvo_UK_官网价_20261125_trim_powertrain.xlsx`（**按用户要求放桌面**；原 `Volvo_UK_官网价_20261125.xlsx` 被 Excel 占用无法覆盖，故用新名），**65 条 / 13 车系**；£31,385–£99,760；BEV 34 · PHEV 13 · MHEV 18；年款 2027。
- **实测**：2026-11-25
- **来源**：`https://www.volvocars.com/uk/build/`；`https://www.volvocars.com/uk/build/{ex30-electric,ex90-electric,ex60-electric,ex40-electric,ec40-electric,es90-electric,xc90-hybrid,xc90,xc60-hybrid,xc60,xc40,v60-hybrid,v60}/`
- **原文**：`Customise your EX30`；`Core £31,385` / `Plus £33,485` / `Ultra £41,685`；`EX30 Black Edition From £38,685`；`EX30 Cross Country From £39,260`；`XC90 Plug-in hybrid From £75,765`；`XC90 Mild hybrid From £56,120`；`P5 Long Range Electric £4,200`；选中后头部 `£35,585`

---

### Lepas UK（`www.lepasauto.co.uk`：**当前仅 L8 PHEV；配置器 Essence / Elevate 两档 OTR**）✅

- **可达性**：`www.lepasauto.co.uk` curl 200；`/models/lepas-l8`、`/buy/configure/lepas/l8-suv/plug` 200（2026-11-26）。
- **★ 车型/版本（1 车系 2 版本）**：LEPAS L8 **Essence PHEV 1.5 TGDI 1DHT Automatic £34,900.00 OTR** · **Elevate £37,900.00 OTR**。L6 只标 `Arriving Soon in the UK`，无价、未开售 → 不入表。
- **年款**：车型页/配置器无 MY/model year → `官网无年款`。
- **燃油**：均 PHEV。
- **交付结果**：`Lepas_UK_官网价_20261126.xlsx`，**2 条 / 1 车系**；£34,900–£37,900。
- **实测**：2026-11-26
- **来源**：`https://www.lepasauto.co.uk/models/lepas-l8`；`https://www.lepasauto.co.uk/buy/configure/lepas/l8-suv/plug`
- **原文**：`LEPAS L8 PHEV 1.5 TGDI 1DHT Automatic From £34,900.00 OTR*`；`Essence From £34,900.00*`；`Elevate From £37,900.00*`；`The LEPAS L6 is Arriving Soon in the UK`

---

### Omoda UK（`omodaauto.co.uk`：**车型页 Pricing & Tech Data 列 3 车系 12 版本 OTR；SHS-P 为 PHEV，SHS-H 无纯电续航为 HEV**）✅

- **可达性**：`omodaauto.co.uk` curl 200；`/omoda-{5,7,9}/` 200（2026-11-26）。配置器 `/car-configurator/?m=...` 是 SPA，静态页仅壳；版本/价格在车型页 Pricing & Tech Data 静态表。
- **★ 车型/版本（3 车系 12 版本）**：
  - OMODA 5：Petrol Knight/Noble £24,040/£27,540 · E5 Electric Knight/Noble £33,065/£34,565 · SHS-H Knight/Noble £25,755/£29,255
  - OMODA 7：Petrol Knight £29,965 · SHS-P Knight/Noble/Noble Tech £32,005/£35,005/£35,505
  - OMODA 9：Noble Black/Noble £44,995/£46,495（SHS-P）
- **年款**：车型页/价格表无 MY → `官网无年款`。
- **燃油**：Gasoline 3 · BEV 2 · HEV 2（OMODA 5 SHS-H，EV Range `–`）· PHEV 5（OMODA 7/9 SHS-P 明确 `Plug-in Hybrid`、56/90 mi EV range）。
- **交付结果**：`Omoda_UK_官网价_20261126.xlsx`，**12 条 / 3 车系**；£24,040–£46,495。
- **实测**：2026-11-26
- **来源**：`https://omodaauto.co.uk/omoda-{5,7,9}/`
- **原文**：`Pricing & Tech Data OMODA 5 Petrol`；`OTR Price £24,040.00 / £27,540.00 / £33,065.00 / £34,565.00 / £25,755.00 / £29,255.00`；`OMODA 7 SHS-P ... acts like an EV – and a Plug-in Hybrid`；`OMODA 9 ... Plug-in Hybrid ... EV Range 90 (miles)`

---

### Jaecoo UK（`jaecoo.co.uk`：**Cloudflare 需真浏览器；车型页 Pricing & Tech Data 给 6 车系 12 版本 OTR；SHS-P=PHEV，SHS-H=HEV**）✅

- **可达性**：`jaecoo.co.uk` 对 curl/WebFetch/Node fetch 一律 403（Cloudflare `Just a moment...`）；Qoder 内置浏览器可正常加载（2026-12-01）。配置器是 SPA 仅壳，版本价在车型页 `PRICING AND TECH DATA` 静态表。
- **★ 车型/版本（6 车系 12 版本）**：
  - JAECOO 5：PURE / LUXURY 1.6 TGDI £24,555 / £28,050（Gasoline）
  - JAECOO E5：PURE / LUXURY EV £27,505 / £30,505（BEV）
  - JAECOO 7：DELUXE 1.6T 7DCT FWD £30,165 / LUXURY 1.6T 7DCT AWD £34,025（Gasoline）
  - JAECOO 7 SHS-H：PURE / DELUXE 1.5 SHS-H FWD £29,210 / £32,810（HEV）
  - JAECOO 7 SHS-P：LUXURY / BLACK LUXURY 1.5 SHS FWD £35,170 / £36,505（PHEV）
  - JAECOO 8 SHS-P：LUXURY 7-seat / EXECUTIVE 6-seat 1.5T 3DHT AWD £45,500 / £47,500（PHEV）
- **价格口径**：官网只发布 OTR（Retail incl. VAT + Delivery £500 + VED/VFRF），与车型卡 `From £X (OTR)` 一致；PCP/0% APR/£500 test-drive 等促销一律不采。
- **年款**：车型页/配置器/价格表均无 MY；J7 仅图片 alt `JAECOO 7 MY26 interior`（素材标注，仅旁证，不采）；版权 © 2026 排除 → 全部 `官网无年款`。
- **燃油**：Gasoline 4 · BEV 2 · HEV 2 · PHEV 4。
- **交付结果**：`Jaecoo_UK_官网价_20261201.xlsx`，**12 条 / 6 车系**；£24,555–£47,500。
- **实测**：2026-12-01
- **来源**：`https://jaecoo.co.uk/models/`；`https://jaecoo.co.uk/jaecoo-{5,7,8}/`
- **原文**：`JAECOO 5 From £24,555 (OTR)`；`OTR Price: £24,555.00`（PURE）/`£28,050.00`（LUXURY）；`PURE 1.5 SHS-H FWD ... OTR Price: £29,210.00`；`LUXURY 1.5 SHS FWD ... £35,170.00`；`Drivetrain: SHS (PHEV)`（JAECOO 8）；`alt="JAECOO 7 MY26 interior"`

---

### Changan UK（`www.changaneurope.com/uk`：**车型页只给 From；逐 grade 价在配置器静态 HTML；S05 PHEV 广告价含 £1,000 launch saving，须加回**）✅

- **可达性**：curl/WebFetch 直通（DNN 站，2026-12-02）。车型页只有 `From £X`；grade 价在 `/uk/configurator/deepal-s05`、`/uk/configurator/s05-phev`、`/uk/configurator/deepal-s07` 的服务端 HTML（`span.price` / `data-price`）。
- **★ 车型/版本（3 车系 5 版本）**：
  - CHANGAN DEEPAL S05 BEV：RWD MAX £37,990 · AWD MAX £39,990（BEV）
  - CHANGAN DEEPAL S05 PHEV：PRO £33,990 · MAX £35,990（PHEV；官网广告价 £32,990/£34,990，脚注声明含 £1,000 launch saving，已加回补贴/优惠前价）
  - CHANGAN DEEPAL S07 BEV：单 grade £39,990（BEV）
- **价格口径**：官网 `On The Road`（OTR）；S05 官方 Price List PDF 与 RWD £37,990 一致（`*Not including Panoramic Roof`，选装 +£1,000）且 P11D £37,925；PCP 月供、£3,750 deposit contribution、£1,000 Black Friday 等金融促销不采。
- **年款**：车型页/配置器/价格表/offers 均无 MY；PDF 的 `BiK 2026/27` 是税年、页脚 © 2026 是版权年，均排除 → 全部 `官网无年款`。
- **燃油**：BEV 3 · PHEV 2。
- **交付结果**：`Changan_UK_官网价_20261202.xlsx`，**5 条 / 3 车系**；£33,990–£39,990。
- **实测**：2026-12-02
- **来源**：`https://www.changaneurope.com/uk/models/changan-deepal-s05-bev`；`.../changan-deepal-s05-phev`；`.../changan-deepal-s07-bev`；`/uk/configurator/deepal-s05`、`/uk/configurator/s05-phev`、`/uk/configurator/deepal-s07`；官方 S05 Price List `https://www.changaneurope.com/Portals/3/adam/ContentBlocks/vMcHgOXYC06VGo1vhCdQhQ/Path/Changan_Deepal_S05_Price_List.pdf`
- **原文**：`From £37,990`；`RWD MAX (DEEPAL S05 BEV) £37,990`；`AWD MAX (DEEPAL S05 BEV) £39,990`；`Launch Offer: from £32,990*`；`*Advertised price includes £1,000 launch offer saving, available for Q4 2026 only.`；`Exclusive launch offer saving of £1,000 included in advertised vehicle price*`（配置器两个 grade 均有）；`DEEPAL S05 RWD* ... Total OTR £37,990 / P11D Value £37,925`；`starting from £39,990`

---

### Chery UK（`www.cherycar.co.uk`：**6 车系 11 版本；车型页 From OTR + 配置器 Aspire/Summit 加价**）✅

- **可达性**：`www.cherycar.co.uk` curl 200；`/models/<slug>` 200；配置器 `/configurator?model=<slug>` 真浏览器可读（2026-11-26）。
- **★ 车型/版本（6 车系 11 版本）**：
  - TIGGO 4 Super Hybrid：Aspire £19,995 / Summit £21,995（Summit +£2,000）
  - TIGGO 7 Petrol：Aspire £24,995 / Summit £27,995（+£3,000）
  - TIGGO 7 Super Hybrid：Aspire £29,995 / Summit £32,995（+£3,000）
  - TIGGO 8 Petrol：Aspire £28,545 / Summit £31,545（+£3,000）
  - TIGGO 8 Super Hybrid：Aspire £33,545 / Summit £36,545（+£3,000）
  - TIGGO 9 Super Hybrid：Summit £43,105（仅一档）
- **年款**：车型页/配置器无 MY → `官网无年款`。
- **燃油**：TIGGO 7/8 Petrol = Gasoline（4）；TIGGO 4 CSH = HEV（2，官网 `Chery Super Hybrid`、无 EV range/plug-in 证据）；TIGGO 7/8/9 CSH = PHEV（5，明确 Plug-in Hybrid / 18.4 kWh / 56–87 mi EV range）。
- **交付结果**：`Chery_UK_官网价_20261126.xlsx`，**11 条 / 6 车系**；£19,995–£43,105。
- **实测**：2026-11-26
- **来源**：`https://www.cherycar.co.uk/models/{tiggo-4-csh,tiggo-7,tiggo-7-csh,tiggo-8,tiggo-8-csh,tiggo-9-csh}`；`https://www.cherycar.co.uk/configurator?model=<slug>`
- **原文**：`Select a package Aspire / Summit`；`Estimated £19,995 / £24,995 / £29,995 / £28,545 / £33,545 / £43,105`；`Summit £2,000`（TIGGO 4）/ `Summit £3,000`（TIGGO 7/8）；`TIGGO 7 ... plug-in hybrid`；`Battery Capacity (kWh) : 18.4 Electric Range (WLTP mile) : 56`；`TIGGO 9 ... 87 miles pure electric range`

---

### Kia UK（`www.kia.com/uk`：**car.list + pricing 表定全集；按官网车型页 Starting From 口径取 OTR £（含 VED/FRF/Delivery），不取 Retail/Basic/Grant**）✅

- **可达性**：2026-11-26 官网、车型页、pricing 页可读；`car.list` 当前 20 车型；pricing 页为 AEM 表（部分为 `<table>`、部分为 div 布局，但都含 `OTR £` 列）。
- **★ 车型全集**：20 车型 / **122 版本**。EV2 5 · EV3 6 · EV4 7 · EV4 Fastback 3 · EV5 9 · EV6 7 · EV6 GT 1 · EV9 4 · EV9 GT 2 · Picanto 6 · Niro Plug-In Hybrid 2 · Sportage 15（ICE 6 + HEV 5 + PHEV 4）· PV5 Cargo 24（L1/H1 3Dr/4Dr + L2/H1 3Dr/4Dr 全维度）· PV5 Passenger 7（5 Seat 4 + 7 Seat 3）· Sorento 3 · Sorento Hybrid 3 · Sorento Plug-In Hybrid 3 · Stonic 5 · XCeed 4 · K4 6。
- **★ 价格口径（修正）**：pricing 表同时列 `Basic / VAT (20%) / Retail / VED / FRF / Delivery / OTR £ / OTR Inc. Electric Car Grant £`。官网车型页展示的是 **`Starting From £X` = OTR £**（例：EV2 Air `From £27,995`，而 Retail 为 £27,155，差 £840 = VED £10 + FRF £55 + Delivery £775）→ **采 OTR £**，不取 Retail/Basic/Grant。
- **★ 未核实（9 条）**：K4 六版 pricing 页当前 525/无可读 `OTR £` 表，全部 `未核实`；EV6 GT 1 条、EV9 GT 2 条 pricing 页也不可读，同样 `未核实`。**不得用 Retail + £840 推算 OTR，也不得套用其他车型的 VED/FRF/Delivery。**
- **年款**：122 行均 `官网无年款`；`pYear`、brochureYear、车型 code 数字、PDF 文件名、版权年均未当年款。
- **燃油**：BEV 75 · Gasoline 19 · PHEV 9 · HEV 8 · MHEV 8 · Diesel 3；Sportage 按 ICE/HEV/PHEV 三表分，Stonic/XCeed 按 grade 是否含 MHEV 判。
- **交付结果**：`Kia_UK_官网价_20261126.xlsx`，**122 条 / 20 车型**；113 条官方 OTR、9 条 `未核实`；£17,095–£83,845。
- **实测**：2026-11-26
- **来源**：`https://www.kia.com/uk/new-cars/<model>/pricing/`（ev2/ev3/ev4/ev5/ev6/ev9/picanto/niro-phev/sportage/pv5cargo/pv5passenger/sorento/stonic/xceed）；`https://www.kia.com/uk/api/kia_uk/car.list`
- **原文**：`Starting From £27,995`（EV2 Air）；`OTR £`；`OTR Inc. Electric Car Grant £`；`Retail £27,155`；`VED £10` / `FRF £55` / `Delivery £775`；`Kia EV2 Air - Starting From £27,995`
- **跨市场差异**：AU 的邮编 drive-away 与 MY2026/MY2027 是批次口径；UK 使用官方 OTR £ 且本页无 MY，不能套用 AU 年款或价格。

---

### Nissan UK（`nissan.co.uk`：**9 车型 183 版本；乘用车官方 OTR with VAT，LCV 无逐行直接 OTR 时不得把公式值当官方价**）⚠️ 部分待复核

- **可达性**：2026-11-26 官网乘用车配置器、车型页、价格页与 LCV 官方价目表可读。
- **★ 车型全集**：MICRA 4、Juke 11、LEAF 6、Qashqai 14、ARIYA 2、X-Trail 12、Townstar 15、Primastar 42、Interstar 77，共 **183 版本 / 9 车型**。乘用车 49 条有官方 `OTR with VAT`；LCV 134 条是否可出数字价取决于是否有逐行官方 OTR 证据。
- **★ 乘用车价格**：取当前版本级 `OTR with VAT`，含 VAT、VED、First Registration Fee，不含选装/金融/促销。MICRA 40/52kWh 加回 £1,500/£3,750；LEAF 六版加回 £3,750；ARIYA Engage+ 加回 £1,500，但 Advance 官方 `Government Grant=0`，显示价 £43,425 即未折扣 OTR，不能统一再加 £1,500。
- **★ LCV 口径闸**：价目表主列 Basic MRRP ex-VAT，不能直接与乘用车 OTR 混用。`OTR inc VAT = Basic × 1.20 + FRF + VED` 只能作为**校验公式**；若官网没有逐行直接 `OTR with VAT` 字段，主表必须写 `未核实`，不得把公式计算值冒充官方 OTR。交付时必须同时保留 PDF 版本/生效日、逐行 Basic/VAT/FRF/VED 和来源页码；只指向 `_work/...json` 不算完整证据。
- **★ Townstar**：15 个当前版本（EV/Petrol、Van L1/L2、Crew Van、Acenta/N-Connecta/Tekna）；若价格页只给 Base/FRF/VED 而没有逐行 direct OTR，主表写 `未核实`，不得仅用 £27,583–£44,101 的公式结果当官方价。EV Crew Van disclaimer 重复汽油文案，未采用。
- **★ Primastar / Interstar**：Primastar 42 行（MY26 38 + MY24 4）；Interstar 77 行（柴油 58 + 电动 19，版本名保留 `Interstar-e`）。在拿到逐行官方 OTR 前，这 119 行主表写 `未核实`。
- **★ 关键修正**：LEAF `75kWh Extended Range Battery Evolve` 当前价 £36,249 + ECG £3,750 = **£39,999**；X-Trail 七座 Acenta Premium £42,155 / N-Connecta £44,865 / N-Trek £47,145 / Tekna £48,220；Qashqai 14 行按当前 `pricesData` 更新；ARIYA Advance 不错误加回 £1,500。
- **旧错因总结**：① 把 LEAF £30,849 的 52kWh Advance 误配到 75kWh Evolve；② 采用通用 disclaimer/From 旧价而非当前版本级 `pricesData`；③ 对 ARIYA Advance 统一假定有 £1,500 grant；④ 早期把 LCV 公式值直接当官方 OTR，现改为“公式只校验，缺逐行 direct OTR 即 `未核实`”。
- **年款**：MICRA `modelYear:2025` → MY2025；Juke/LEAF/Qashqai/ARIYA/X-Trail → MY2026；Townstar MY26；Primastar MY26/MY24；Interstar MY27。共 10 组，覆盖 183 行。
- **燃油**：BEV 36 · Gasoline 18 · HEV 20 · MHEV 9 · Diesel 100。
- **交付结果（待重出）**：`Nissan_UK_官网价_20261126.xlsx` 的 183 行结构可保留；49 条乘用车官方 OTR 可出数字价，134 条 LCV 在逐行 direct-OTR 证据补齐前写 `未核实`。旧版把 LCV 公式值全部当官方价，不应继续作为最终成品。
- **实测**：2026-11-26
- **来源**：`https://www.nissan.co.uk/vehicles/new-vehicles/<model>/version-explorer/configurator/cfg.shtml`；`https://www.nissan.co.uk/vehicles/new-vehicles/<model>/prices-specifications.html`；`https://www.nissan.co.uk/content/dam/Nissan/gb/brochures/Nissan_LCV_Customer_Price_List.pdf`
- **原文**：`priceType="OTR with VAT"`；`Government Grant`；`OTR with VAT: 36249.0` / `Government Grant: 3750.0`；`TOWNSTAR MY26`；`PRIMASTAR MY26`；`PRIMASTAR MY24`；`INTERSTAR MY27`；`On The Road (OTR) Price includes delivery to the dealership, number plates, Government First Registration Fee (£55), 12 months Vehicle Excise Duty and VAT.`
- **跨市场差异**：FR/JP 的 LCV 价格字段与税口径不同，不能复用；UK LCV 必须按本页 direct-OTR 证据单独判断。

---

### Lamborghini（UK 英国 `www.lamborghini.com/en-gb`：**en-gb 404，改用官方 GB 配置器；7 个 preset 全 `官网无价格`，modelYear 逐字 2026/2027**）⚠️ 无价格出表

- **可达性**：`www.lamborghini.com/en-gb` 返回 404；官方 GB 配置器 `configurator.lamborghini.com/rest/1/LIVE/lcc/default/gb/buildcountrycontext?...` 正常，`countryKey:"gb"`、`partKey:"GZGBZGB"`；global-English 车型页可交叉（2026-11-26）。
- **★ 车型全集（7）**：**Temerario · Temerario Spyder · Revuelto · Revuelto SV · URUS SE · URUS SE Performante · URUS SE Tettonero Capsule**。前 6 款为核心 lineup，Tettonero Capsule 在 GB 配置器 preset 中，按官方配置器全集纳入；Few-off / concept / legacy 不在当前 GB 配置器，排除。
- **★ 无价证据**：每个 preset 的 `"Great Britain-GBP-retail"` 对象均为 `{}`，车型页无 offers/price → 7 条全 `官网无价格`。
- **年款**：GB 配置器逐 preset 返回 `"modelYear":"2026"` / `"2027"`；**Revuelto 2026，其余 6 款 2027**（不是上市年/版权年推断）。
- **燃油**：7 款均 PHEV；Urus SE 原文 `As the first PHEV (Plug-in Hybrid Electric Vehicle) version of the luxury Super SUV`，Performante 原文 `plug-in hybrid Super SUV`。
- **交付结果**：`Lamborghini_UK_官网价_20261126.xlsx`，**7 条 / 7 车型**；MSRP 全 `官网无价格`；2026 1 · 2027 6；PHEV 7。
- **实测**：2026-11-26
- **来源**：`https://configurator.lamborghini.com/rest/1/LIVE/lcc/default/gb/buildcountrycontext?languageKey=eng&adpActive=false`；7 个 preset API URL 逐条见副表；`https://www.lamborghini.com/en-en/models`
- **原文**：`"Great Britain-GBP-retail":{}`；`"modelYear":"2026"` / `"modelYear":"2027"`；`As the first PHEV (Plug-in Hybrid Electric Vehicle) version of the luxury Super SUV`
- **跨市场差异**：GLOBAL/FR 旧记录排除 Tettonero Capsule，且 Revuelto 记 MY2027；UK 官方 GB 配置器当前包含该 preset，并逐字返回 Revuelto `modelYear 2026`。两处差异以各市场官方配置器为准，必须显式保留、不互相覆盖。

---

### Rolls-Royce（UK 英国 `www.rolls-roycemotorcars.com/en-GB`：**官方不公布 MSRP；9 个当前车型全 `官网无价格`，无 MY**）⚠️ 无价格出表

- **可达性**：官网/车型页本次直连超时；官方 Newsroom `all-products`、showroom 页面与首页价格 FAQ 可读（2026-11-26）。
- **★ 车型全集（9）**：**Phantom · Phantom Extended · Spectre Series II · Ghost Series II · Ghost Extended Series II · Cullinan Series II · Black Badge Spectre Series II · Black Badge Ghost Series II · Black Badge Cullinan Series II**。
- **★ 无价证据**：官网原文 `The prices of our model range would depend on the specification.` → 9 条全 `官网无价格`，不拿 dealer/媒体价。
- **年款**：官网/Newsroom 未见明确 MY；`Series II` 是产品系列代号 → 全部 `官网无年款`。
- **燃油**：Spectre 两款 = BEV（`CO2 emissions: 0 g/km`）；其余 7 款 = Gasoline（V12，`Fuel consumption: 18-18.5 mpg / 15.7-15.3 l/100km`）。
- **交付结果**：`Rolls-Royce_UK_官网价_20261126.xlsx`，**9 条 / 9 车型**；MSRP 全 `官网无价格`；Gasoline 7 · BEV 2。
- **实测**：2026-11-26
- **来源**：`https://newsroom.rolls-roycemotorcars.com/all-products/`；`https://www.rolls-roycemotorcars.com/en_GB/showroom/black-badge-cullinan.html`；`https://www.rolls-roycemotorcars.com/`
- **原文**：`The prices of our model range would depend on the specification.`；`Fuel consumption: 18-18.5 mpg / 15.7-15.3 l/100km.`；`CO2 emissions: 0 g/km.`

---

### Lexus（UK 英国 `lexus.co.uk`：**Toyota Europe modelmap + comparegradespecsv2 官方接口，7 车系 42 个等级/动力 OTR 价**）✅

- **可达性**：`lexus.co.uk` 200；车型全集 `https://cocadap.toyota-europe.com/lexus/gb/en/modelmap`；逐版本 `comparegradespecsv2/<车型 UUID>`（2026-11-26）。
- **★ 车型/条数**：LBX 8 · UX 5 · NX 11 · RZ 7 · RX 6 · ES 3 · LM 2 = **42 条 / 7 车系**。
- **★ 取价源**：官方接口 `from.list`，官网说明为 OTR，含 **20% VAT、首年 VED、Delivery fee、Licence Plate、Registration fee**，不含选装/车漆/个性化。`list` 与 `listWithDiscount` 相同，非促销价；官网最低 From 与接口最低价一致。
- **年款**：配置器显式 `ModelYear` 原值；LBX/NX/RZ/RX = 2026，UX/ES 原值 MY26、表内统一 2026，LM = 2023（依据里保留 MY26 原文）。
- **燃油**：HEV 23 · PHEV 9 · BEV 10。NX 350h 页面动力名虽含 Plug-in Hybrid，但官方类别为 HEV；NX 450h+/RX 450h+ 官方类别 PHEV。
- **边界**：UX 300e 与未来 TZ 无官方价格，不纳入；RC F 只在旧 modelmap，不在当前导航。
- **交付结果**：`Lexus_UK_官网价_20261126.xlsx`，**42 条 / 7 车系**；£29,995–£117,645；HEV 23 · PHEV 9 · BEV 10；年款 2026 40 · 2023 2。
- **实测**：2026-11-26
- **来源**：`https://cocadap.toyota-europe.com/lexus/gb/en/modelmap`；`https://cocadap.toyota-europe.com/lexus/gb/en/comparegradespecsv2/<UUID>`；官方配置器 `dxp-webcarconfig.lexus-europe.com`
- **原文**：`from.list`；`ModelYear`；官网 OTR 说明 `20% VAT … Vehicle Excise Duty … Delivery fee … Licence Plate … Registration fee`

---

### Renault（UK 英国 `www.renault.co.uk`：**乘用车用官网版本卡/官方 eGuide 补贴前 RRP；LCV 含 dealer delivery，不得与 PV 同表混价**）⚠️ 部分待复核

- **可达性**：`www.renault.co.uk` 与 `uk.co.rplug.renault.com` 直连；车型页/配置器可读（2026-11-26）。
- **⚠ 关键修正（2026-11-26 复核）**：rplug `pricelist/BACWj` 的 **PVCEL 是旧价**：Clio 返回 19,875 / 22,375 / 23,875，而官网当前版本卡是 **20,995 / 23,495 / 24,995**。同批 R5/R4/Megane/Scenic/Twingo 的官网卡片价与 live versions 一致，但与旧 PVCEL 不一致。**乘用车用官网 `show cash price starting from £X` 版本卡或当前 live versions（minPrice）取版本与官网显示价，不能直接取 PVCEL；EV 车型还需按官方 eGuide 还原补贴前 RRP（见下条）。**
- **★ 当前乘用车起价（MSRP＝补贴前 RRP，取官方 Price eGuide）**：R5 **22,995** · R4 **27,395** · Clio **20,995** · Captur **22,595** · New Megane **32,195** · Symbioz **27,795** · Scenic **36,995** · Austral **35,695** · Rafale **38,495** · Twingo **18,495**。
- **★ 条数/年款**：131 条 / 18 车系；MY27 106 · MY26 17 · 官网无年款 8（R4/Twingo 无 MY）；c2gMillesime 不作年款。
- **★ 燃油**：BEV 36 · Diesel 73 · HEV 15 · Gasoline 5 · MHEV 2。
- **★ LCV**：取官方 Van Price eGuide（`prices valid from 3 November 2026`）的 total retail（VAT 20% 含、含 dealer delivery，不含 registration/VED）；Kangoo/Kangoo E-Tech/Trafic/Master 系列共 84 条，与旧 PVCEL 不混用。**这 84 条与乘用车 47 条 SRP/RRP 不同口径，不得在同一张表都写数字价；标准 MSRP 交付中 LCV 写 `未核实`，或按用户明确要求另做 LCV 专项。**
- **⚠ grant 口径（2026-12-01 修正）**：车型页 `show cash price starting from £X *Electric Car Grant included`（R5/R4/Megane/Scenic/Twingo）是**扣掉 ECG 后的价格，不能当 MSRP**。改用官方 Car Price eGuide（`prices valid from 20 November 2026`）的 `Total retail "on the road" R.R.P.`（补贴前）：R5 22,995 / 27,795 / 29,795 / 31,095（ECG 1,500 / 3,750 / 3,750 / 3,750）；R4 27,395–33,295；Twingo 18,495–21,395；Scenic 36,995–41,995；Megane 32,195 / 35,195。非 EV 官网卡片价＝RRP，与 eGuide 一致（Clio 20,995 / 23,495 / 24,995、Symbioz 27,795–34,195 已核对）。PCP/月供/deposit 不采。
- **交付结果（待重出）**：`Renault_UK_官网价_20261126.xlsx` 131 行中，47 条乘用车可按官网 RRP 出数字价；84 条 LCV 因含 delivery、与 PV 不同口径，标准 MSRP 表中应写 `未核实`，不得把 LCV total retail 与 PV RRP 混为同一价格区间。
- **实测**：2026-11-26（EV 补贴口径 2026-12-01 复核）
- **来源**：`https://www.renault.co.uk/hybrid-cars/clio.html` 等各车型页版本卡；`uk.co.rplug.renault.com` live versions；官方 `https://cdn.group.renault.com/ren/gb/transversal-assets/brochures/car-ebrochures/RENAULT-Car-Price-eGuide.pdf`（prices valid from 20 November 2026）；官方 LCV `https://cdn.group.renault.com/ren/gb/transversal-assets/brochures/van-ebrochures/Renault-Van-Price-eGuide.pdf`
- **原文**：`show cash price starting from £20,995 * CLIO generation full hybrid E-Tech 145 MY27`；`PVCEL VEC260_GRBR=19875`（旧价，不采）；`*Electric Car Grant included`；`Total Manufacturer's "on the road" R.R.P.* £22,995 | Electric Car Grant (ECG)# £1,500 | RRP incl. ECG# £21,495`；`The Government Electric Car Grant up to £3,750 ... Renault 4, Renault 5, Scenic and Megane`；`prices valid from 3 November 2026`（Van eGuide）
- **跨市场差异**：ES/FR 的 rplug 端点与价格分组不同，不能复用；UK 的 PVCEL 已滞后，必须用 UK 前台版本卡/官方 eGuide，PV 与 LCV 分批处理。

---

### Lotus UK（`www.lotuscars.com/en-GB`：**GB 产品树 19 版本；定价 API retailPrice；Evija 无价**）✅

- **可达性**：`www.lotuscars.com/en-GB` curl 200；`configurator.prd.configurator.eu.lotuscars.com/products/products/GB` 与 `ruler/pricing/<MODEL>/GB/<MHP_CODE>` 直连（2026-11-26）。
- **★ 车型/版本（4 车系 19 版本）**：Emira 6 · Emeya 6（含 Emeya 600）· Eletre 6 · Evija 1。GB 产品树**无 Eletre X**（与 NO 不同）。
- **价格**：取 `retailPrice`；Emira £79,500–£105,900；Emeya/Eletre £84,990–£139,990；Evija API 空 body + 车型页无价 → `官网无价格`。**`retailPrice` 未标 TTC/HT/VAT/delivery，按“官网未标注税价”处理，不推断含税；交付说明必须保留此不确定性。**
- **年款**：产品树/API/车型页无 MY → 全部 `官网无年款`。
- **燃油**：Emira Gasoline 6；Emeya/Eletre/Evija BEV 13。
- **交付结果**：`Lotus_UK_官网价_20261126.xlsx`，**19 条 / 4 车系**。
- **实测**：2026-11-26
- **来源**：`https://www.lotuscars.com/en-GB/`；`https://configurator.prd.configurator.eu.lotuscars.com/products/products/GB`；`https://configurator.prd.configurator.eu.lotuscars.com/ruler/pricing/<MODEL>/GB/<MHP_CODE>`
- **原文**：`{"currency":"GBP","wholeSalePrice":84990,"retailPrice":84990,"transferPrice":84990}`；`Emeya 600`；`Emira 420 Sport`；Evija 定价 API 200 空 body
- **跨市场差异**：NO 产品树有 Eletre X，UK 没有；FR 对同一 API 已注明税价未标注，UK 同样不得把 `retailPrice` 当成确认含税 MSRP。

---

### Suzuki UK（`cars.suzuki.co.uk`：**版本层在配置器 JS 包里，4 车系 22 版本；车系页 grade 卡只到 grade 且含已不可配置的 Ultra 2WD**）✅

- **可达性**：`www.suzuki.co.uk` 跳 `cars.suzuki.co.uk`；本机 curl 需 `--ssl-no-revoke`（否则 schannel 报 `CRYPT_E_NO_REVOCATION_CHECK`）；`configurator-live.suzuki.zlthunder.net` 同样要加该参数（实测 2026-12-01）。
- **★ 取价源**：车型页内嵌 iframe `https://configurator-live.suzuki.zlthunder.net/?model=<evitara|swift|s-cross|vitara>`；该 app 的 `/assets/animations-<hash>.js`（hash 会变，现取）里有 `bf=JSON.parse('[{"id":"s_cross","grades":[{"variants":[{"price":22999,"smallPrint":"*Includes £5,050 customer saving","prCode":"SISR14MT15HPTM"}]}]}]')` —— 一次给出 4 车系 22 版本的 price / specs / capCode / prCode，无需真浏览器。
- **★ 版本层 = grade × 变速箱 × 驱动（× e Vitara 电池）**：S-Cross 6 · Swift 5 · Vitara 6 · e Vitara 5。**只按 grade 出表会少一半以上行。**
- **⚠ 促销还原**：变体 `price` 是含 customer saving 的促销价；Swift £3,500 / S-Cross £5,050 / Vitara £5,300 → MSRP = price + saving；e Vitara `smallPrint` 为空 = 无 saving，price 即 MSRP。
- **⚠ 车系页 grade 卡不可信**：Vitara Ultra 卡 `From £23,699`（capCode `SIVI14UL15EPTM  3`，2WD）、S-Cross Ultra 卡 `From £25,499`（`SISR14UL15HPTM`，2WD）在配置器数据包和 `GradeVariant` 列表里都不存在 → 以配置器为准（Ultra 只有 ALLGRIP 4WD）。
- **交叉核对**：车型页 `__NEXT_DATA__` 的 `GradeVariant`（带 `capcode`）与配置器变体一一对应；其 `price` 字段是 grade base 的加价（0/1,600/1,750/1,800/2,000/3,000/3,400/5,000），**不是整车价**，别直接当 MSRP。
- **年款**：pageTitle `2026 Suzuki S-Cross` / `Suzuki Swift Hybrid 2026` / `Suzuki Vitara Hybrid 2026` → 2026；e Vitara 页只有报价有效期（`Valid from 1st October 2026 and 31st December 2026`、`Ordered & registered by 31st December 2026`）→ `官网无年款`。
- **燃油**：Swift/S-Cross/Vitara specs 为 1.2/1.4-Litre Mild Hybrid → MHEV 17；e Vitara specs `49kWh/61kWh, Electric` → BEV 5。
- **不入表**：Across / Ignis / Jimny / Swace / Swift Sport 车型页 200 但无当前新车价（只剩二手车与存档内容）。
- **交付结果**：`Suzuki_UK_官网价_20261201.xlsx`，**22 条 / 4 车系**；BEV 5 · MHEV 17。
- **实测**：2026-12-01（2026-11-26 首次只按 grade 卡出 10 条 Ultra 2WD 价，已作废）
- **来源**：`https://cars.suzuki.co.uk/new-cars/{e-vitara,swift,s-cross,vitara}/`；`https://configurator-live.suzuki.zlthunder.net/assets/animations-DqEgI_jf.js`
- **原文**：`"price":22999 ... "smallPrint":"*Includes £5,050 customer saving"`；`e VITARA MOTION ALLGRIP-e AUTOMATIC`；`"specs":"49kWh, Electric, Automatic, 2WD"`；`"capCode":"SIVI14UL15EPTM4 3"`；`2026 Suzuki S-Cross`
- **跨市场差异**：FR 记录全部 `官网无年款`；UK 页面明确 `2026 Suzuki …`，按 UK 原文采 2026。UK 价格为“促销价 + 官方 saving”还原，交付说明必须标注还原口径。

---

### Leapmotor UK（`www.leapmotor.net/en-gb`：**curl schannel TLS 失败，Node fetch/浏览器可开；零售商规格表给 MRRP，网站 OTR 含 LEAP-GRANT 不采**）✅

- **可达性**：curl 报 `SEC_E_UNSUPPORTED_FUNCTION`；Node `fetch` 200、浏览器正常。车型页与 `/docs/.../price---spec-guides/*.pdf` 可下（2026-11-26）。
- **★ 车型/动力版本（6 车型 / 7 版本）**：B03 · T03 · B03X · B05 · B10 · C10 BEV · C10 Hybrid EV（Range Extender）。C10 两种动力必须分行，不能把全系写成 BEV。
- **★ MRRP（取 Total OTR，不取 LEAP-GRANT 后价）**：T03 £16,295（MY27；grant 后 £13,795）· B05 £30,495（£28,995）· B10 £32,495（£30,995）· C10 BEV £36,500（£33,750）。B03/B03X 车型页与 brochure 无价格/价目表 → `官网无价格`；C10 Hybrid EV 页面标 `Hybrid EV - Stock Only`、未给可直接采用的 OTR → `未核实`。
- **年款**：仅 T03 规格表标题 `LEAPMOTOR T03 - MY27` → 2027；其余无 MY → `官网无年款`。
- **交付结果**：`Leapmotor_UK_官网价_20261126.xlsx` 应出 **7 条 / 6 车系**；4 条 BEV 有价、2 条 BEV `官网无价格`、1 条 C10 Hybrid EV `未核实`；燃油 BEV 6 · REEV 1。
- **实测**：2026-11-26
- **来源**：`https://www.leapmotor.net/en-gb/models/{b03,t03,b03x,b05,b10,c10}`；`/docs/lpmiwebsiteengblibraries/price---spec-guides/{stel_12563480_q4_26_leapmotor_spec_sheet_t03_retailer,stel_12563480_q4_26_leapmotor_spec_sheet_b10_retailer,stel_12563480_q4_26_leapmotor_spec_sheet_c10_-_c10hev_retailer}.pdf`；`/docs/lpmiwebsiteengblibraries/price---spec-guides/1782890526442b05_q3.pdf`
- **原文**：`LEAPMOTOR T03 - MY27`；`Total OTR price £16,295`；`Total OTR price £30,495`；`Total OTR price £32,495`；`Total OTR price £36,500`；`LEAP-GRANT saving`；`On the Leapmotor website our OTR pricing also includes all available customer savings.`；`Hybrid EV - Stock Only`；`The Hybrid EV uses advanced Range Extender technology`
- **跨市场差异**：FR/其他市场若只列 C10 BEV，不得套用到 UK；UK 官网明确提供 C10 Hybrid EV REEV，虽为 Stock Only 也必须纳入并标 `未核实`。

---

### Mazda UK（`www.mazda.co.uk`：**配置器 payload 里每个 grade 的 `engines[]` 必须全量展开 → 10 车系 66 版本；只取默认动力会漏 21 行**）✅

- **可达性**：`www.mazda.co.uk/cars/` 200；配置器 `/configurator/<MODEL>/<BODY>/` 200（本机 curl 需 `--ssl-no-revoke`）；`MAZDA_MX-5/2DR` 是无效组合（页面回落到车型选择），真实 body 是 `2DR.OPEN`（软顶）与 `2DR.OPEN.RHT`（RF）（实测 2026-12-02）。
- **★ 取数（不用浏览器）**：页面内联 `window.mxp.data.push(JSON.parse('{"type":"carConfigurator",…}'))`，全量在 `props.preselectedOptions.car.bodyStyles[0].grades[*].engines[*]`：每个 engine 有 `name / transmission.description / drive.description / motor.type / fuel.type / newPrice.priceValue / id`；`car.year` 即年款。
- **★ 版本层 = grade × engine（发动机×功率 × 变速箱 × 驱动）**：CX-30 17 · Mazda3 10 · CX-60 9 · CX-80 8 · CX-5 6 · Mazda2 Hybrid 4 · MX-5 4 · MX-5 RF 4 · 6e 2 · CX-6e 2。**只取每个 grade 的默认引擎会漏 21 行**（CX-30 5→17、Mazda3 5→10、CX-5 4→6、MX-5 2×3→4×2）。
- **命名**：`{model} {grade} {engine.name} {FWD/RWD/AWD} {transmission.description}`；驱动缩写取 `drive.description` 括号内原文 —— **6e / CX-6e 是 RWD，不能一律写 FWD**。
- **价格口径**：`newPrice.priceValue = rawPrice`、`rebatePriceValue = 0`（2026-12-02 全系无 Customer Saving）；页面脚注 `Recommended On The Road (OTR)*, accurate on 02/12/2026`。
- **年款**：`car.year` = 2026（Mazda2 Hybrid / CX-5 / 6e / CX-6e）/ 2025（CX-60）/ 2024（CX-30 / CX-80 / MX-5 / MX-5 RF）/ 2023（Mazda3）。
- **燃油**：按 `motor.type` 映射 MHYB→MHEV、HEV→HEV、PHEV→PHEV、BEV→BEV、STD+CE→Gasoline。**CX-60/CX-80 的 3.3L e-SKYACTIV D 站内标 MHYB（Mild Hybrid Electric Vehicle），按混动优先记 MHEV，不再记 Diesel**（与 JP 段同一判据）。
- **交付结果**：`Mazda_UK_官网价_20261202.xlsx`，**66 条 / 10 车系**；MHEV 41 · PHEV 9 · Gasoline 8 · HEV 4 · BEV 4。
- **实测**：2026-12-02（2026-11-26 的 45 条只取了每个 grade 的默认动力，已作废）
- **来源**：`https://www.mazda.co.uk/configurator/{MAZDA2_Hybrid/5HB,MAZDA3/5HB,MAZDA_6e/5HB,MAZDA_CX-30/5WGN,MAZDA_CX-5/5WGN-5S,MAZDA_CX-6e/5WGN,MAZDA_CX-60/5WGN,MAZDA_CX-80/5WGN,MAZDA_MX-5/2DR.OPEN,MAZDA_MX-5/2DR.OPEN.RHT}/`
- **原文**：`"engines":[{"name":"186ps e-SKYACTIV X","transmission":{"description":"6-speed Automatic"},"drive":{"description":"All-Wheel Drive (AWD)"},"motor":{"type":"MHYB"},"newPrice":{"priceValue":39600}}]`；`"year":2024`；`Recommended On The Road (OTR)*, accurate on 02/12/2026`

---

### Morgan UK（`morgan-motor.com`：**curl 被 WAF 403 拦，Node fetch 可读；版本价走官方配置器 API，4 车系 7 版本**）✅

- **可达性**：curl（任何 UA/Referer）返回 `403 Request forbidden by administrative rules`；Node `fetch`（undici）200。深页 `/models/super-3/origins/`、`/models/super-3/malle-rally-special/`、`/models/past-models/` 与 `/wp-content/uploads/*.pdf` 对本机一律 403，Chrome 打开也触发人机验证（`无法完成验证`）→ 这些页无法取证（2026-12-02）。
- **★ 取价源（API）**：配置器 `https://webapi.morgan-motor.com/getmodels.aspx`，POST multipart：`regionCode=gb`、`languageCode=en`、`hash=md5(region+lang+"2vxB82739K67gVF")`（密钥硬编码在 `MorganSuperSport-bundle.js` 的 `MD5_SECRET_KEY`）；返回 `modelName / currencyCode / price`。
- **★ 版本（4 车系 5 在售 + 2 停销）**：Plus Four Manual £69,995.00 · Plus Four Automatic £74,406.49 · Super 3 £39,995.00 · Supersport £105,723.00 · Supersport 400 £135,558.00；Plus Six £91,488.40、Plus Six Touring £92,995.00（`/models/past-models/plus-six/` 链接 + API 有价 → 停销=是）。
- **Plus Four 例外**：`getmodels` 返回 `price:-1`，改取车型页两个 tab 的明码 `Plus Four Manual FROM £69,995.00 (UK price incl. VAT)`、`Plus Four automatic FROM £74,406.49 (UK price incl. VAT)`。
- **口径**：UK price incl. VAT；配置器脚注 `On the road and registration costs are subject to additional charges and may differ by region` → 不含 OTR/上牌。Supersport 配置器合计 `£107,350.30` = base `£105,723` + metallic `£1,627.30`，可反查 base 价。
- **年款**：全系无车辆年份；页脚 `© Morgan Motor Company 2026`、价目表文件名 `Plus-Four-Price-List-GBP-2026-003-1.pdf` 都只是版权年/版本号，不作 MY → `官网无年款`。
- **燃油**：全系汽油（2.0 turbo / 3.0 six-cylinder，页面给 `Fuel Economy (Combined): 40mpg`，无柴油/混动/纯电标识）→ Gasoline 7。
- **未纳入**：Midsummer Coupé（commissions 限量 9 台、官网无价，非车型序列）；Super 3 Origins / Malle Rally Special 子页被 403+人机验证拦截，未能取证，且不在配置器模型列表。
- **交付结果**：`Morgan_UK_官网价_20261202.xlsx`，**7 条 / 5 车系**（Plus Six 两条标 停销=是）。
- **实测**：2026-12-02
- **来源**：`https://morgan-motor.com/models/`；`https://morgan-motor.com/models/plus/plus-four/`；`https://morgan-motor.com/models/super-3/`；`https://webapi.morgan-motor.com/getmodels.aspx`；`https://configure.morgan-motor.com/supersport/?country=GB`
- **原文**：`Plus Four Manual FROM £69,995.00 (UK price incl. VAT)`；`Plus Four automatic FROM £74,406.49 (UK price incl. VAT)`；`£39,995 (UK price incl. VAT)`；`{"modelName":"Supersport","currencyCode":"£","price":105723}`；`{"modelName":"Supersport 400","currencyCode":"£","price":135558}`；`{"modelName":"Plus Six","currencyCode":"£","price":91488.4}`

---

### Maserati UK（`www.maserati.com/gb/en`：**Akamai 拦 curl/WebFetch，Node fetch 关证书校验可读；OTR=carGrid `general.price`+`otherCosts`；车型页 trim 卡比导航多 Grecale Modena V6**）✅

- **可达性**：`curl`（含 `--ssl-no-revoke`）与 `WebFetch` 均 Akamai 403；`chrome --headless=new --dump-dom` 输出空 DOM；Node `fetch` 报 `UNABLE_TO_VERIFY_LEAF_SIGNATURE`，**设 `NODE_TLS_REJECT_UNAUTHORIZED=0` 后 200**（2026-12-02）。
- **★ 价格源**：配置器 API `https://www.configurator.maserati.com/ccbe/public/api/carGrid/81/<modelCode>`（GB country id=81，取自 `/ccbe/public/api/country/list`）。`general.price` 是裸车基价，**官方 headline OTR = `price` + `general.otherCosts` 四项之和**（DELIVERY_COSTS + REG_FEES + ROAD_FUND_LICENSE + SUBS_TRACK_SYSTEM）：54,950+5,040=59,990；121,450+6,470=127,920；127,975+1,630=129,605。取 OTR，不取裸车价。
- **★ 全集（导航 modelCode ≠ 全部 trim）**：导航/配置器共 13 个 modelCode；Grecale 车型页 `trim-comparator` 另有 **New Grecale Modena V6 £85,395（390 HP Petrol，无 modelCode，但页内仍有 “Configure and buy” CTA）** → 主表 16 行。**只按导航 modelCode 展开会漏这一条**（与 Suzuki/Mazda 同类的“卡片/导航不是全集”坑）。
- **交付结果**：`Maserati_UK_官网价_20261202.xlsx`，**16 条 / 7 车系**：GRECALE 5（59,990 / 75,040 / 85,395 / 106,045 / 86,695）· GRANTURISMO 3（127,920 / 151,680 / 129,605）· GRANCABRIO 3（136,920 / 160,680 / 138,605）· MCPURA 1 / MCPURA CIELO 1 / GT2 STRADALE 1（全 `官网无价格`）· QUATTROPORTE 2（Trofeo 142,745 / Modena 113,970，停销=是）。
- **无价与停销**：MCPURA/Cielo/GT2 的 `general.price` 为空字符串、车型页也无价 → `官网无价格`；Ghibli / Levante / MC20 / MC20 Cielo 官网仅 `Stay in touch` 且全链路无价 → **不入表**（交付说明列名）；Quattroporte 页面仍给 `Price starting from` → 入表标 停销=是。
- **年款**：carGrid `general.modelYear` = **2027**（Grecale / GranTurismo / GranCabrio / MCPURA / GT2），Quattroporte = **2023**。
- **燃油**：Grecale 300/Modena 页写 `MILD HYBRID` → MHEV；三款 Folgore → BEV；其余 `PETROL` → Gasoline。
- **实测**：2026-12-02
- **来源**：`https://www.maserati.com/gb/en`；`/gb/en/models/{grecale,granturismo,grancabrio-2027,mcpura,mcpura-cielo,gt2-stradale,quattroporte}`；`https://www.configurator.maserati.com/ccbe/public/api/carGrid/81/{7825150,7828680,7829150,7827680,8503220,8503900,8398830,8509380,8507510,8392610,8411210,8412460,8414910,8569630}`
- **原文**：`Price starting from £ 59,990.00`；`New Grecale Modena V6 … PETROL … 390 HP … £ 85,395.00`；`"price":"54950.00"`、`"otherCosts":{"DELIVERY_COSTS":1380,"REG_FEES":55,"ROAD_FUND_LICENSE":3420,"SUBS_TRACK_SYSTEM":185}`、`"modelYear":2027`；`DISCOVER QUATTROPORTE TROFEO … Price starting from £ 142,745.00`

---

### McLaren UK（`cars.mclaren.com/gb-en`：**CMS mainnav 12 项，排除 4 个 customer racing，保留 8 个公路车型；全链路 0 价**）⚠️ 无价格出表

- **可达性**：`cars.mclaren.com/gb-en` 302 → `www.mclaren.com/cars/uk_en`（Cloudflare）；curl 需 `-L` + cookie jar 才 200（无 cookie 只回 302）。
- **★ 车型全集（12 项 → 8 个公路车型）**：`https://mclaren-cms.production.aws.mclaren.com/api/mainnav?site=2`（UK site id=2，来自 `/api/sites`；必须带 `Origin: https://www.mclaren.com` + `Referer`，否则 403 `Invalid origin`）返回 12 项。**主表只保留 8 个公路车型：Artura / Artura Spider / 750S / 750S Spider / 788HS / 788HS Spider / GTS / W1。** 4 个 customer racing 车型 **GT3 EVO / Artura GT4 / Artura Trophy EVO / MCL-HY GTR** 不属于乘用车 MSRP，明确不纳入。
- **★ 无价证据**：8 个公路车型 `/api/page?slug=cars/uk_en/...` JSON 中 **0 个 price / £ / GBP 字段**；下载物只有 PRODUCT BROCHURE / FEATURES & OPTIONS GUIDE，无 price list；sitemap 293 条 UK URL 无 price/pricing 页。
- **★ 配置器取证**：`configurator.mclaren.com/mclaren-ui/?model/artura`。CAL 接口在 `.../configuration/ajaxStartConfiguration.do`（不是 `/CAServer` 或 `/WebConf`，这两个 404）；start 返回 `windowId`，**后续请求必须带 header `WINDOWSTORE: CWINDOWID=<windowId>`**，否则 `ajaxGetInitialData.do` 报 `ConfigurationTimeoutException`。GB 的 `profileInfo`：`country=GB`、`webui.showPriceSummary=false`、`webui.showPricesByCountry=false`、`webui.showValuePricesInLangName=false` → 价格被服务端显式关闭（与 JP/TH 同策）。
- **年款**：车型页 JSON、配置器 `profileInfo`、下载物均无 `modelYear` / `Model Year` → `官网无年款`；排除版权年。
- **燃油**：8 个公路车型：Artura / Artura Spider = PHEV（V6 hybrid）；W1 = HEV（High-Performance Hybrid V8，非插电）；750S / 750S Spider / 788HS / 788HS Spider / GTS = Gasoline（V8）。
- **未纳入**：GT3 EVO / Artura GT4 / Artura Trophy EVO / MCL-HY GTR 为 customer racing，非乘用车 MSRP，不进入主表。
- **交付结果**：`McLaren_UK_官网价_20261202.xlsx`，**8 条 / 8 车型**，全 `官网无价格`、`官网无年款`、停销全 `否`；PHEV 2 · HEV 1 · Gasoline 5。
- **实测**：2026-12-02
- **来源**：`https://cars.mclaren.com/gb-en`；`https://mclaren-cms.production.aws.mclaren.com/api/mainnav?site=2`；`/api/page?slug=cars/uk_en/{artura,artura-spider,750s,750s-spider,788hs,788hs-spider,gts,W1}`；`https://configurator.mclaren.com/configuration/{ajaxLandingPageData.do,ajaxStartConfiguration.do,ajaxGetInitialData.do}`
- **原文**：`{"model_title":"Artura","primary_slug":"cars/uk_en/artura"}`…8 个公路车型；`"identifier":"webui.showPriceSummary","value":"false"`；`"identifier":"webui.showPricesByCountry","value":"false"`；`"country":"GB"`；`CONFIGURE FROM RECOMMENDED` / `CONFIGURE FROM BASE MODEL`（配置器首屏无任何 £ 价格）
- **跨市场差异**：JP/TH/RU 的 McLaren 站点结构与价格策略不同；UK 以 `site=2` 的 8 个公路车型为准，customer racing 不与其他市场乘用车 lineup 混用。
