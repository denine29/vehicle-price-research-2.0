# 新西兰 NZ / 菲律宾 PH / 全球 — 站点坑位详段

> 市场码 GLOBAL · 6 段 · 品牌：Mercedes-Benz / Aston Martin / IM Motors 智己 / Rolls-Royce 劳斯莱斯 / Lamborghini
> 返回索引 [../sites.md](../sites.md)（含通用方法 / 止损判定 / 集团级套路）
> 最后实测：2026-12-02 · 文中 snapshotVersion / token / 车型 id 均为当时实测值，必须现取

---

### Mercedes-Benz（NZ 新西兰：Akamai 按数据中心 IP 拦，仅部分 overview 页有价）

| 项 | 内容 |
|---|---|
| **市场** | NZ |
| **坑** | Akamai 按数据中心 IP 拦截（403）；只有 WebFetch 类外部节点可读 |
| **可用** | 部分车型 overview 页 SSR 带 `Estimated Drive Away Price`；无价车型需配置器 |

---

### Aston Martin（官方不公布 MSRP → 按 `官网无价格` 规则出表）

| 项 | 内容 |
|---|---|
| **表现** | 官网 `astonmartin.com`、配置器 `configurator.astonmartin.com`、经销商站三层**均无官方建议零售价** |
| **配置器接口** | `configurator.astonmartin.com`（MHP 提供，Angular SPA）<br>`GET /models/products/{COUNTRY}` → 车型清单（**无价格**）<br>`GET /models/products/{ID}/details` → 相机/环境/动画（**无价格**）<br>`GET /rules/configuration/{ID}?options=...&country=ES` → 完整配置树（**无价格**） |
| **证据** | 三个接口全量 JSON 中 `price`/`amount`/`currency`/`total` 字段**一个都没有**；配置器 UI 从选车到 "Review & Proceed" 全程不显示任何金额 |
| **官方口径** | 配置器免责声明原文：*"This configurator is not an offer to sell... Any purchase is subject to the terms and conditions of sale (**including price**) issued by the particular dealer."* |
| **经销商站陷阱** | `astonmartinmadrid.com` 等经销商站的价格标 **"Vehicles in stock"**，含 `Vendido`(已售)/`Reservado`(已订)/里程/年份 → **库存车单车标价，不是 MSRP，严禁采集** |
| **可比参照** | 同属"官方不公布售价"阵营；自 2026-10-28 起按规则**仍出表**，MSRP 列填 `官网无价格`（DE 已交付 24 行），不再以"无法采集"为由跳过 |
| **技术备注** | 市场清单 `GET /data/api/country-list` 返回 59 个市场（含 ES/GB/US 等）；`/models/products/ES` 可正常返回，证明 ES 市场有效，但同样无价 |

---

### IM Motors 智己（全球站 `www.immotors.com/global/`：站点全通，但**官网不公开价格**）❌

**结论：Next.js 站点、API 全部打通，但**全站 0 价格字段**——配置器只有规格表，没有金额。**

| 项 | 内容 |
|---|---|
| 连通性 | ✅ `https://www.immotors.com/global/landing` 200（阿里云 WAF `yundunwaf4.com`，`47.110.174.185`）|
| 站点性质 | **Next.js**（`portal-cdn-prd.immotors.com/global/_next/...`），页面数据全在 `<script id="__NEXT_DATA__">` |
| **★ 车系（4 款）** | `l6_detail`（IM L6 / SEO 写 "IM5"）· `l7_detail`（IM L7）· `ls6_detail`（IM6）· `ls7_detail`（IM LS7）|
| **★ 配置器** | `/global/vehicle_config/<carType>`，carType ∈ `l6` `l7` `ls6` `ls7` |
| **★ 配置器数据接口（两大真源）** | ① `GET /global/api/portal-international/page/c/v1/query?name=kvVehicleConfig_<carType>ConfigTable&type=function&offset=0&limit=10` —— **返回规格表**（Editor.js JSON，表格结构，含版本列名 + 全部参数）<br>② `GET /global/api/app/generalParameters/v3/getGeneralParameter?key=OfficialInternationalVehicleKv_carTypeList` —— 车型下拉列表 |
| **⚠ 直连 API 会被 WAF 拒** | curl 直接打 ① 返回 `{"resultCode":"10003","message":"错误请求"}`（117 B）——**必须带 `Referer: https://www.immotors.com/global/vehicle_config/<carType>`**，且 WAF 认浏览器 TLS 指纹；**最稳是用 Playwright 页内请求** |
| **★ 价格字段** | 规格表 JSON + 全站 7 个页面（含 contact_us / about_im）**money 正则 0 命中、price/msrp 关键词 0 命中** |
| **★ 版本列表（无价）** | L6: Max Standard / Max Tech / Max Long Range / Max Ultra Long Range / Max Extreme Performance（5）<br>L7: Ultra Long Range / Long Range Performance / Long Range Flagship（3）<br>LS6: Max Standard / Max Long Range / Max Ultra Long Range / Max Extreme Performance（4）<br>LS7: Urban Fit / Urban Fit Pro / Elite RWD / Elite AWD / Lux RWD / Lux AWD / Pro AWD（7）|
| **★ 无购买入口** | 全站 `a[href]` 里**没有任何 buy/order/price/book/reserve 链接**，唯一外链是 Facebook/Instagram；购车只能走 `contact_us` 找经销商 |
| 内网 API 域名 | Next.js host 配置里有 `apiHost:"http://galaxy.immotors.com"` → **curl 000 不通**（内网域名，非公网）|
| **结论** | **官网不公布 MSRP**（海外市场由经销商报价）。取证：`ConfigTable` 规格 JSON 无任何金额字段 + 全站无购买链接 |

> **与 Maserati / McLaren 归为一类**：**「官网不公开价格」**。IM Motors 的取证特点是"**规格给得很全、价格一个字都没有**"——连 `showPrice` 之类的开关都不存在，直接没有该功能。

---

### 其它市场速记（无独立详段）

> 本表只放**没有单独段落**的站点。其余站点的坑位见下方同名详段，按市场的快速索引见文首「0. 站点速查」。

| 站点 | 关键坑 | 价格在哪 |
|---|---|---|
| 领克 lynkco.com | 按出口 IP 地理跳转 .com.cn | 需海外代理 |
| 本田/标致 NZ | Cloudflare 拦截直连 | 车型页 From + ORC |
| 保时捷 NZ | 无价目表 PDF | 车型总览页 astro-island JSON（`modelCards` → `price.formattedValue`） |
| 大众 NZ | 价格只在各车型页 | 每车型页 `Download specs` PDF（含多配置 MRP） |
| BYD NZ | 有官方价格表 | BROCHURE 按钮 → price-list PDF |
| Fiat/Jeep PH | JS 渲染 | 官方导航数据区 `STANDARD MODELS` |
| BMW PH | 车型页无价，藏在 PDF | `BMW Price List` 按钮 → S3 上的价目 PDF（**沙箱封 `*.s3.amazonaws.com`**） |
| 法拉利（全球） | 官方从不公布售价 | 仅经销商询价，**无法采集 MSRP** |
| Aston Martin（全球含 ES / DE） | 官方从不公布售价；配置器全链路无价格字段 | 仅经销商报价；**仍出表**，MSRP 填 `官网无价格`（DE 24 行已交付，详见下） |

---

### Rolls-Royce 劳斯莱斯（全球 `www.rolls-roycemotorcars.com`：官网**全站不公布售价**；沙箱出口被 302 到中国站）⚠️ 无价格出表

- **可达性**：`curl` 对 `/`、`/en_US/home.html` 均 **000**（一次 25 s 无响应、一次 `curl exit 92` HTTP/2 流被断）；`openssl s_client` 握手正常、证书 `CN=www.rolls-roycemotorcars.com` 由 Let's Encrypt 签发 → **Akamai 拦非浏览器指纹**。真浏览器 200，但**按出口 IP 302 → `www.rolls-roycemotorcars.com.cn/zh_CN/`**（指定 `/en_GB/`、`/en_US/` 路径也照样跳中国站）
- **★ 取价结论：官网不标价**。三类证据同时成立：① 中国站 7 个车型页全文 `¥/￥/RMB/价格/指导价` **0 命中**（唯一 `万` 出现在「万境归臻」「万象息声」等营销文案）；② 英美站（WebFetch 外部出口）showroom / 配置器入口 / 车型页均**无任何金额**；③ 购车 CTA 只有 `Enquire`、`Find a dealer`、`Commission`，配置器页逐字「**This is to only be used as a guide and we advise to confirm your design with your local dealership.**」
- **在售范围**：`/showroom` 导航 7 项 = Phantom · Phantom Extended · Spectre Series II · Ghost · Ghost Extended · Cullinan · Black Badge；Black Badge 族下 3 款（**Black Badge Spectre Series II / Black Badge Ghost / Black Badge Cullinan**）→ 主表 9 行（车型级；官网无 trim 概念，全走 Bespoke 定制）
- **年款**：全站 `Model Year` / `MY2x` / `modelYear` **0 命中**；`Spectre` 的 `Series II` 是产品代号不是年款 → 全部「官网无年款」
- **燃油**：车型页 WLTP 段逐字可判 —— Phantom「Fuel consumption: 17.8-18.2 mpg / 15.9 -15.5 l/100km；CO2 emissions: 361-351 g/km」→ **Gasoline**；Spectre「Electric range: 390–362 miles, 628–582 km；CO2 emissions: 0g/km」→ **BEV**（Black Badge 款沿用母车型动力）
- **坑**：① 无 `configurator.` 子域（DNS 不存在），配置器就是 `/bespoke/configure-your-rolls-royce.html` 一个引导页，**全程不显示金额**；② 别把 dealer 站的「现车价」当 MSRP；③ `/en_US/showroom/spectre/spectre-in-detail.html` 这类拼出来的路径是 404，正确形式是 `/showroom/spectre-in-detail.html`
- **实测**：2026-11-16（2026-11-11 首次）
- **来源**：`https://www.rolls-roycemotorcars.com/en_GB/showroom.html`（车型全集）、`…/en_GB/showroom/{phantom,ghost,cullinan,spectre}.html`（WLTP + CTA）、`…/en_US/bespoke/configure-your-rolls-royce.html`（配置器免责声明）、`https://www.rolls-roycemotorcars.com.cn/zh_CN/showroom/*.html`（0 价格复核）
- **原文**：`Enquire` · `WLTP combined: CO2 emissions: 361-351 g/km; Fuel consumption: 17.8-18.2 mpg / 15.9 -15.5 l/100km.` · `Electric range: 390–362 miles, 628–582 km. CO2 emissions: 0g/km.` · `Can you give me the prices of your models? The prices of our model range would depend on the specification.`
- **交付结果**：`Rolls-Royce_GLOBAL_官网价_20261116.xlsx`，**9 条**，MSRP 全填 `官网无价格`；燃油 **Gasoline 7 · BEV 2**（仅 Spectre Series II 与 Black Badge Spectre Series II 为 BEV）；年款全「官网无年款」。

---

### Lamborghini（全球 `www.lamborghini.com/en-en`：**官网不公布 MSRP；Range 3 车系 6 车型全部入表，MSRP 全 `官网无价格`；ENQUIRE 表单逐字 2027**）⚠️ 无价格出表

- **可达性**：`curl --ssl-no-revoke` 直通 200（Next.js）；`configurator.lamborghini.com` 200，但按出口 IP 自动带 `lang/country`（本机默认跳 `country=jp&lang=jpn`，中文 cookie 横幅）；要拿英文证据显式加 `?lang=eng&country=us`（2026-11-20）。
- **★ 在售全集（Range 3 车系 / 6 车型）**：**Temerario**（Temerario · Temerario Spyder）· **Revuelto**（Revuelto · Revuelto SV）· **Urus**（Urus SE · Urus SE Performante）。配置器 intro 的 3 页逐项对应；车型页 `/en-en/models` 的 Range 轮播亦为这 3 族。
- **⚠ 不入表**：`Urus SE Tettonero Capsule` 是配置器里的特别版 capsule（FR 记录同样排除 capsule/one-off）；`Revuelto Miura 60° Homage`、`Temerario Tettonero Capsule`、`Temerario Spyder` 以外的概念/限量（Asterion / Estoque / Terzo Millennio / Sian / Countach LPI 800-4 / Fenomeno）均不纳入。
- **★ 价格结论：官网不公布**（三类证据同时成立）：① 6 个车型页 JSON-LD（`Vehicle`/`Car`）无 `offers` / `price` 字段，全文 money 正则只命中 cookie/免责声明；② 配置器从 intro → `Start configuration` → 配置项 → `YOUR CAR` 摘要，全程 0 个 €/USD/amount，只有配置代码与 `ENQUIRE`；③ 无任何官方价目表/PDF。→ **6 行 MSRP 全填 `官网无价格`**，不拿意大利/美国新闻稿或 dealer 报价冒充。
- **年款**：逐车型在配置器点 `ENQUIRE`，表单 `SELECTED CAR` 逐字给出 `2027 Lamborghini <车型> | <颜色> | <配置码>` → **全部 2027**（6 个车型逐一取证，见交付表副表）。
- **燃油**：6 款均为 `High Performance Electrified Vehicle (HPEV)`（V8/V12 + 三电机或电机）→ **PHEV**。
- **⚠ 未开售标注**：Temerario / Temerario Spyder / Revuelto SV / Urus SE Performante 的配置器页逐字 `The vehicle is not yet offered for sale and is therefore not subject to Directive 1999/94/EC.`；按「官网列了车型但无价 → 照常出表」规则仍入表，`是否停销` 填 `否`，交付说明标注「官网标未开售」。
- **交付结果**：`Lamborghini_GLOBAL_官网价_20261120.xlsx`，**6 条 / 3 车系**，MSRP 全 `官网无价格`；年款 2027 ×6；燃油 PHEV 6。
- **实测**：2026-11-20
- **来源**：`https://www.lamborghini.com/en-en/models`；`https://www.lamborghini.com/en-en/models/{temerario-models/temerario,temerario-models/temerario-spyder,revuelto-models/revuelto,revuelto-models/revuelto-sv,urus/urus-se,urus/urus-se-performante}`；`https://configurator.lamborghini.com/configurator/model/{32007-20111/MBV-20007-2027,32007-20111/MBV-23127-2027,32006-20111/MBV-21707-2027,32006-20111/MBV-21717-2027,32005-20111/MBV-24717-2027,32005-20111/MBV-24727-2027}?lang=eng&country=us`（ENQUIRE）
- **原文**：`2027 Lamborghini Temerario | Giallo | ALQORF`；`2027 Lamborghini Temerario Spyder | Arancio Egon | ALZLI7`；`2027 Lamborghini Revuelto | Arancio Apodis | ALXFIK`；`2027 Lamborghini Revuelto SV | Azzurro Thetys | ALSFNX`；`2027 Lamborghini URUS SE | Arancio Egon | ALX5VJ`；`2027 Lamborghini URUS SE Performante | Giallo Crius | ALL2WC`；`The vehicle is not yet offered for sale and is therefore not subject to Directive 1999/94/EC.`
- **与 FR 差异**：FR（2026-11-16）配置器只有 5 个车型（无 Temerario Spyder）；本次 en-en 已新增 **Temerario Spyder**（Range hero 首屏、`Under approval, not available for sale`）并纳入第 6 行；价格策略不变（全无价），年款均 2027，燃油均 PHEV。
