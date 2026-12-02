---
name: vehicle-price-research
description: 车型官网价格调研与采集。当用户要求"查某品牌某市场官网的价格/MSRP/价格表/价目/Excel/是否停售/车型清单"，或发来某品牌官网链接（如 xxx.es / xxx.gr / xxx.co.nz）时使用。覆盖多市场官方 MSRP 采集、价格口径核对、反爬站点绕过、统一格式 XLSX（8 列含燃油分类）交付。数据源必须为官方。
---

# 车型官网价格调研

> 知识库版本：2026-12-02 · 19 市场 / 205 段（计数以 `node scripts/check_sites.js` 输出为准）

为「某品牌 × 某市场」官网抓取全部在售车型**官方建议零售价（MSRP）**，交付统一格式 **XLSX（8 列，含燃油分类）**。

## 何时使用

- 用户发来汽车品牌官网 URL（`xxx.es` / `xxx.gr` / `xxx.co.nz` / `xxx.com.ph` …），默认意图 = 采该站在售车型官方价。
- 用户提到：查 MSRP / 价格表 / 价目 / 是否停售 / 生成 Excel / 核对车型清单。
- 用户说"下一个""继续"并给了新品牌链接 → 延续同一套规则。

---

## 一、输出格式（最高优先级，必须逐字遵守）

> 📂 **拿不准格式长什么样，先打开 `examples/`**：13 份真实交付过的成品 = **6 份现行规范**（`CUPRA_BE` 93 行、`Subaru_BE` 13 行、`Kia_AU` 98 行、`Mazda_FR` 123 行、`Mercedes-Benz_BR` 36 行、`Kia_UK` 122 行，8 列 + 年款依据双 sheet）+ **7 份历史单 sheet**（在 `examples/legacy/`，只看主表写法）。`examples/README.md` 说明了每份「要你看什么」，末尾 6 条反面教材。
> ⚠️ `legacy/` 里的只有一张表、sheet 名也不是「官网价」，**不要照抄结构**；新交付一律 2 张表（官网价 + 年款依据 7 列），口径写交付说明。

**只交付 XLSX，固定 8 列（2026-09-30 起生效；CSV 已取消）：**

```
品牌 | 官网车型名称 | 官网型号名称 | 年款 | 官网MSRP | 是否停销 | 数据日期 | 燃油分类
```

| 列 | 写法 |
|---|---|
| **品牌** | 品牌名（Dacia / DS Automobiles / Nissan …） |
| **官网车型名称** | 车系名（SANDERO / DUSTER / DS 3 / N°4） |
| **官网型号名称** | 官方完整版本名，**发动机/动力必须并入此列**，用官网原始写法 |
| **年款** | **只写一个值**：官网把年份绑定到**具体车辆/版本/价格**就采（`MY` / `Model Year`、配置器 `modelYear`、俄语 `год выпуска` / `2026 г.в.` / `2026 года производства`、价目表年款列等）；`ano/modelo` 双年份取**第二个**（`26/27→2027`）；小数年款原样照写（`2027.25`）。没有车辆年份才写「官网无年款」，**严禁把版权年、价格生效日、活动期、奖项年、文件名 MY 当年款**。禁止 `/`、空值；双年份原文逐字放副表（判定见 §四「年款怎么来」） |
| **官网MSRP** | 数字按**该市场货币的原生千分位写法**格式化为文本（不是浮点数），**不带货币符号**（只留数字，不写 €/$/£/฿）；单元格设为**文本格式**<br>· 欧元区：**点号千分位**（`28.220,00`）<br>· 美元 / 英镑：**逗号千分位**（`102,700` / `31,870`）<br>· 泰铢 / 韩元 / 印度：**逗号千分位**（`1,229,000` / `36,170,000`；印度另有 lakh 分组 `2,11,29,000`）<br>· 澳元（drive-away 含分时）：**逗号千分位 + 两位小数**（`106,230.27`；整数价写作 `49,990.00`，与官网显示一致）<br>· 挪威 / 俄罗斯等空格分组市场：**空格千分位**（`630 500` / `2 559 900`，生成时传 `--money space`）<br>· **官网列了车型但全站无任何官方价格**：写 `官网无价格`（文本），**照常出表**，不得因缺价跳过品牌 |
| **是否停销** | 在售=`否`；已停售/下架=`是` |
| **数据日期** | 抓取当天，YYYYMMDD |
| **燃油分类** | 取「海外燃料分类」**英文原名**（见下表）；无法判定写「未标注」 |

**三档"没有值"的写法（不得混用，2026-10-30 明确）：**

| 标记 | 用在哪列 | 判据 |
|---|---|---|
| `官网无价格` | 官网MSRP | **该车型**在官方链路（车型页 + 配置器 + 官方 PDF）全链路 0 个价格字段，或官网写明价格由经销商确定 |
| `未核实` | 官网MSRP | 同一官网有价格体系，但**这一条**读不到或口径确认不了（接口该字段缺省、PDF 打不开、只有截图） |
| `未标注` | 燃油分类 | 页面文案 / 燃油字段 / 动力字段三处都判不出动力类型 |

> 三档都**照常逐版本出行**，不跳过；`官网无价格` 与 `未核实` 的区别是「品牌/车型层面没价」vs「这一条拿不到价」。
> MSRP 统一按市场规则格式化（不带货币符号）；官网原文写法只用于回查核对，不直接入表。
> **空结果 ≠ 无价格（2026-11-03 补）**：接口/页面返回空时**先怀疑自己的 key**（modelname、slug、地区/邮编参数），换 key 重试并记下试过哪些 key。只有在官网自己的车型全集里确认该车型存在、且车型页＋配置器＋官方 PDF 三处都无价，才写 `官网无价格`；拿不准就写 `未核实` 并附试过的 key。实例：Hyundai AU 查 `sonata` 得空 → 误记「官网无价格」，正确 key 是 `sonata n line`，官网其实有价。

**发动机并入型号名称的正确写法（用户明确要求，踩过坑）：**

```
✔ Dacia|DUSTER|DUSTER expression tribrid 150 4*4|MY2024|28.220,00|否|20260917|HEV
✘ Dacia|DUSTER|DUSTER expression|MY2024|28.220,00|否|20260917|HEV|三擎混动 150 4x4   ← 错误：单独占列 + 中文翻译 + 4x4 写法

✔ INEOS|Grenadier Station Wagon|Grenadier BMW 3.0L Turbo-Benziner, Reihensechszylinder|MY2027|72.640,00|否|20261026|Gasoline
✘ INEOS|Grenadier Station Wagon|Grenadier 3.0L Turbo-Benziner|MY2027|72.640,00|否|20261026|Gasoline   ← 错误：删掉了 BMW 前缀和 , Reihensechszylinder 后缀
```

要点：
- 用**官网原始动力写法**（`4*4` 不写成 `4x4`；`eco-G 120 auto` 保留大写 G）
- **禁止缩写/改写**：品牌前缀、技术后缀、标点一个都不能删。`BMW 3.0L Turbo-Benziner, Reihensechszylinder` ≠ `3.0L Turbo-Benziner`。**长度不是删词的理由**，觉得太长就照原样留着。
- **多字段版本名**：官网把「版本」和「动力」拆成两个字段时（如配置器 `Version:` + `Motor`），按 `{版本} {动力}` **原文照搬、一个空格连接**，不裁剪、不翻译、不调序。
- **动力名权威源**：以官网**配置器里选择动力的那个字段**为准（Ineos = 第 01 步 `Motor` 单选组）；价目 PDF 只供价格，PDF 的表头/行文不作为动力名依据，两者冲突用配置器。
- 不额外增加"发动机/动力"中文列
- 拼接顺序：`{版本名} {动力}`

### 燃油分类对照表（该列取「海外燃料分类」英文原名）

| 海外燃料分类 | 中文名 | 官网常规分类 |
|---|---|---|
| Gasoline | 汽油 | gasoline / petrol / benzine / essence |
| Diesel | 柴油 | diesel |
| MHEV | 轻混 | hybrid（官网常逐字写 m-HEV / mild / 48V / 微混） |
| FCV | 燃料电池 | hydrogen / fuel cell（也常写 Fuel Cell Electric） |
| LPG | 液化石油气 | LPG / CNG（液化石油气 / 压缩天然气） |
| BEV | 纯电 | electric / elektrisch / EV / 纯电 |
| Dual Fuel | 双燃料 | 汽油+燃气/CNG 两套燃料（**不是混动**，别归 hybrid） |
| PHEV | 插电式混合动力 | hybrid（逐字写 plug-in / iV / 插电 / rechargeable） |
| HEV | 非插电式混合动力 | hybrid（只写混动，且上面几类字样都不出现） |
| REEV | 增成型电动 | hybrid（逐字写 range extender / 增程） |

> 该列是**封闭词表**：只能填 `Gasoline / Diesel / MHEV / HEV / PHEV / REEV / BEV / FCV / LPG / Dual Fuel` 之一，不写中文、不自造值；页面文案、燃油字段、动力字段三处都判不出时写 `未标注`。
> 「官网常规分类」列只说明官网通常怎么写（`hybrid` 一带四），**不能反查**；落名按下面顺序**逐字命中即停**：
> ① `plug-in` / `iV` / `插电` / `rechargeable` → PHEV　② `range extender` / `增程` → REEV
> ③ `m-HEV` / `mild` / `48V` / `微混` → MHEV；或官网给出驱动电机且**全站无纯电续航/纯电模式**（辅助型电机，如 Subaru e-BOXER 12,3 kW）→ MHEV，依据里逐字引该参数
> ④ 只有 `Hybrid` / `Hybride` / `híbrido` 等混动字样 → HEV　⑤ 连混动字样都没有 → 按「官网常规分类」归大类

**交付物**：XLSX（MSRP 单元格**文本格式**，冻结首行，加自动筛选）。
**命名**：`<品牌>_<市场>_官网价_YYYYMMDD.xlsx`，写入**当前环境的工作区目录**（以实际可写且用户能取到文件的目录为准，不要硬编码 `/workspace`）。

### 年款依据副表（每个工作簿必带，2026-10-27 起）

工作簿固定 **2 个 sheet**：`官网价`（8 列，格式不变）+ **「年款依据」7 列**（下表）。这张副表只回答一件事：**年款是怎么得出来的**。

> 口径说明（价格取哪一层、哪些版本没纳入、是否含税）**写在交付说明文字里**，不进工作簿。
> 只有在用户**明确要求**把口径写进表时，才**追加第三张「口径与依据」5 列**（`口径项 | 覆盖行数 | 判定依据 | 官网逐字证据 | 来源 URL`）——前两张表的结构与生成逻辑一概不动。

| 列 | 写法 |
|---|---|
| 品牌 | 与主表一致 |
| 官网车型名称 | 与主表一致 |
| 年款 | **单一值**，与主表逐字一致：`2026` / `2027.25` / `MY2027` / `官网无年款`；**不得含 `/`**（`26/27`、`2026/2027` 这类双年份是证据，放「官网原文」列） |
| 覆盖型号数 | **工具自动统计**主表同组行数；全部相加必须 = 主表行数 |
| 年款依据（判定过程） | 一句话说明年份如何绑定车辆（如 `配置器 MODEL YEAR 2026`、`金融示例 TENET T7 2026 г.в.`、`价目表 на автомобили 2026 года производства`、`PDF 年款列 2025`、`查过三处无车辆年份`） |
| 官网原文（逐字） | **粘贴完整语义原文**，保留大小写/标点/引号，不改写（如 `TENET T7 2026 г.в. комплектации Актив … 2 680 000 руб.`、`Год выпуска 2023`、`<meta name="modelYear" content="">`） |
| 来源位置 | URL + 具体位置（车型下拉项 / PDF 页码或抬头 / JSON 路径） |

要点：
- **按 `品牌 + 车型 + 年款` 分组**，一行一组，不逐型号重复。
- 采集时就把依据记下来（与价格同批抓），写成 `year_basis.json`；**不要事后回忆**，更不许拿自己写的 `sites.md` 当证据（自证循环）。
- `官网无年款` 也必须有依据：写明查过哪些位置无 MY，并**明确排除版权年**（`© MINI 2026`）、价格生效日期、以及只是产品/版本代号的 `millesime`（Alpine A110 的 `millesime_2015` 即是，不是年款）。
- 生成：`node write_xlsx.js rows.json <前缀> --date YYYYMMDD --money euro --year-basis year_basis.json`（脚本见 `scripts/write_xlsx.js`；**exceljs 已内置在 `scripts/node_modules`，无需 npm**；只有该目录被清理时才需要 `npm i exceljs`）。主表有分组未被依据覆盖时工具会输出 `[WARN]`，必须补齐后再交付。

---

## 二、价格口径（2A 规则）

- 采**不带折扣的官方建议零售价（MSRP）**，含税，**不含选装**。
- **促销价 / 折扣价 / 政府补贴价一律不采**（西班牙 `totalAmount`、希腊 `με προωθητική ενέργεια` 等）；只在说明里备注原价。
- **官网起价脚注写「补贴已含」时，该起价就是补贴价**（2026-12-01 Renault UK 勘误）：`starting from £X *Electric Car Grant included`、`*ECG included`、`bonus écologique déduit`、`nach Förderung` 等，均须回到官方价格表取**补贴前 RRP**（UK 价格表的 `Total retail "on the road" R.R.P.` 列；不要取 `RRP incl. ECG`）。实测 Renault UK R5 evolution 页面 21,495 实为 22,995 − £1,500 ECG，techno+ 24,045 实为 27,795 − £3,750；同批 R4 / Megane / Scenic / Twingo 同样中招。只有补贴前价在官方链路确实不存在时，才可采补贴后价并在交付说明标注「官网仅给补贴后价」。
- 仅"颜色/轮毂等配置差异"导致的多价，取最低。
- `cash price`（现金价）一般不采；**只有官网唯一报价是现金价时才采**并备注。
- 每条数据必须可回溯到来源 URL。
- **上路价（OTR / drive-away）**：只在用户明确要求、或官网唯一报价形态就是上路价时采；采了必须在交付说明写明包含项（注册 / CTP / 印花税 / dealer delivery）与所用邮编或地区，**不得与裸车 MSRP 混在一张表里当同一口径比较**。
  > AU 注意：sites/au.md 里大量「邮编 2000 / drive-away」是 2026-11 那批任务的**指定口径**，不是该市场默认；日常 AU 任务默认取官网 MSRP/RRP，除非用户明确要上路价。
- **官网没标注含税性时**：价格照采照出表，但依据副表必须逐字记下官网对税价的全部表述（如只有 `Aanbevolen catalogusprijs`，或只写 `exclusief leveringskosten en milieubijdrage` 而没提 BTW/VAT）；**不得推断"含税/不含税"**，也不得用价格换算反推（没有 excl./incl. 双列时）。实例：Škoda BE 的 `modelPrice` 官网未标 BTW，双列的 Prijslijst PDF 下载返回 401 → 依据里写"官网未标注"。
- **官方授权经销商/进口商 ≠ 厂商官网**：其页面可用来证明车型存在或 CTA 不标价，但库存价、成交价、普通展示价不得直接冒充厂商 MSRP。只有厂商明确标注的 RRЦ / МРЦП / RRP 且无折扣、无置换、无选装时才可采；否则写 `未核实` 或 `官网无价格`，并在交付说明写清来源性质。

### ⚠️ 关键坑：目录价 vs 促销价（Stellantis 系）

DS/Citroën/Peugeot 在线商店的 GraphQL `prices.cash` 同时返回两个价：

```
catalogAmount: 35500.01   ← 官方目录价（MSRP，未折扣）✔ 采这个
totalAmount:   33752.96   ← 促销后价 ✘ 不采
discountAmount: 1747.05   ← 折扣额
```

**一律取 `catalogAmount`（= `baseCatalogAmount`）。**

---

## 三、查价优先级（冲突裁决）

1. **配置器**（配置器基础配置 / 其背后的官方价格 API）
2. 车型型号页 From 卡
3. **官方价格表**（prijslijst / price list / 车型页 Download specs·Brochure·Download price → 常为含全版本的 PDF）
4. 官网新闻稿定价
5. 第三方（必须注明"非官网"，且优先不用）

> **优先级说明（2026-10-26 调整）**：配置器是实时报价，排第一；From 卡次之。前两级只给车系起价或配置器为纯壳时，**用官方价格表补全变体级价格**并备注来源 —— 价格表仍是最全的兜底源，不要因为排第三就跳过。
>
> **冲突裁决：配置器 vs 价格表不一致时，以配置器为准**（配置器是实时报价，价格表可能旧版/口径不同）。配置器未收录的版本才用价格表价并备注来源。
>
> **⚠ 库存/现车页 ≠ 起价页（2026-11-05 补，CUPRA AU 踩过）**：`/stock`、`Find a dealer's inventory`、`Available now` 这类页面给的是**已经配好选装的实车价**，既按代理浮动、又**高于**官网起价（CUPRA 实测：配置器 `LEON VZX SPORTSTOURER 245KW AWD MY26 = 72,490`，而库存卡最低 73,110）。所以**版本名与起价一律以配置器为准**（名称要用它 `SELECT YOUR VARIANT` 那一屏的全名，常带电池容量/驱动形式，如 `… 210KW / 77KWH RWD …`，库存卡上的短行会把这些信息丢掉）；库存页只用来补**配置器里已经下架的年款**（清库 MY24/MY25 这类），并按实车口径备注最低/最高与卡数。
>
> **⚠️ From 卡可能是折后价（2026-10-30 补充）**：车型页/总览页的 `From` / `Vanaf` / `Catalogusprijs` 若脚注写 `na aftrek van commerciële kortingen`、`after discounts`、"含置换补贴"之类，它就是**折后展示价，不是 MSRP**。
> 1. From 卡与配置器目录价**并存** → 一律取配置器，From 只作对齐参考；
> 2. 两者价差 ≥ 3% 时，依据副表**必须**逐字引那句折扣脚注，并写明取的是哪一层；
> 3. 只有配置器无变体价、官网唯一公开粒度就是 From 时，才用 From 出车系级表，并在交付说明标注"官网展示价（可能已扣商业折扣）"。
>
> 实测（2026-10-29）：Škoda BE 车型页 Karoq 24 740 vs 配置器 34 490（差 28%）；Peaq 49 490 = 配置器 49 490（无折扣）。
>
> **⚠️ 出表行数 = 车系页 grade 卡数 = 危险信号（2026-12-01 补，Suzuki UK 踩过）**：很多厂牌车系页只列 Motion / Ultra / Kuro 三张 grade 卡，而配置器的真实粒度是 **grade × 变速箱 × 驱动（电动车再 × 电池容量）** —— Suzuki 4 车系卡片只有 10 行、配置器有 22 个可配置版本。更糟的是**卡片 `From` 价可能指向一个配置器与 `GradeVariant` 都不再提供的变体**（Vitara Ultra 卡 `From £23,699` / capCode `SIVI14UL15EPTM  3` 是 2WD Ultra，配置器 Ultra 只有 ALLGRIP 4WD £25,499）→ 照卡片出表会**同时漏行又错价**。动作：先用配置器的变体全集定行数，再用卡片 `From` 只做「最低配是否吻合」的对齐校验。

**价格数字格式统一**：按市场货币原生写法（**不带货币符号**）—— 欧元区用点千分位 `28.220,00`；美元/泰铢/英镑用逗号千分位 `102,700`；澳元上路价保留分用 `106,230.27`（`--money comma2`）；挪威/俄罗斯等市场用空格千分位 `630 500`（`--money space`）。
工具函数：
```python
def eurofmt(p):
    s = f'{float(p):.2f}'
    ip, dp = s.split('.')
    return f'{int(ip):,}'.replace(',', '.') + ',' + dp
# 28220.0 -> '28.220,00'
```

---

## 四、执行流程

1. **探测站点**：可达性、车型导航、价格入口、下载按钮/价格表 PDF。先 `curl` 试；403 后按 §五环境适配走 `node scripts/triage.js` / browser MCP / Playwright，不要在同一路径反复重试。
2. **定位价格源**：先抓配置器网络请求定位价格 API；配置器不可用或只到车系起价时，看车型页 From 卡；再用官方 PDF/价格表补全变体与缺价版本。
3. **采集**：逐版本采集，记录来源 URL 与口径。
4. **交叉验证**：至少用两个来源核对（如配置器 API vs 页面显示价），冲突时按第三节裁决。
5. **生成 XLSX（8 列，含燃油分类）** 到**当前工作区目录**（以环境实际可写、用户可取到的目录为准）。
6. **交付说明**：数据表 + 口径 / 缺价车型 / 边界说明。
7. **回写知识库**（按 §五「维护」+ 质量闸）：本次坑位写进 `sites/<market>.md`，索引加行 → `update_sites_meta` → `check_sites`；没验证的放 `_pending.md`。

**采集失败时怎么办**（踩过：SEAT BE 全站封锁、Hyundai BE 价格 API 被 SNI 封锁）：
- **不要直接说"采不到"就收工** —— 先分级：是「零数据」还是「部分数据」。
- 若主站可通、只是完整价格拿不到（如 Hyundai BE），**把已得的官方可采数据（车系起价 `Vanaf`）出一份表交付**，并明确标注粒度与缺口，再给出后续选项。
- 优先按 `references/sites.md` 的「止损判定」快速定性，**不要在一棵树上反复调 UI 超过 3 轮**。
- 失败原因写进对应市场文件 `references/sites/<market>.md`，并在 `references/sites.md` 索引加一行，供下次直接复用。

**年款怎么来（先问：这个年份修饰的是「车」，还是「网页/文件/活动」？）**：
- **定义**：年款 = 官网用来标识「这辆车/这套版本/这个价格属于哪一年」的车辆年份。看**语义绑定**，不要只搜索 `Model Year` 或 `MY` 字样。
- **要采（年份绑定车辆）**：
  1. `MY` / `Model Year` / `Modelljahr` / `modèle` / `año modelo` / `модельный год`；配置器 `modelYear` / `marketing-model-year` / `millesime` 只有在表示在售年款时采，产品/版本代号不采。
  2. **俄语零售的 `год выпуска` / `2026 г.в.` / `2026 года производства`**：只要出现在具体车型、trim、金融示例或库存车字段，就是该车年份 → `2026` / `2023`。不要因为没写 “MY” 就判「官网无年款」。
  3. 价目表用 **2025 / 2026 分列**同一车型 → 逐年出行；PDF 内文 `MY25` / `Model Year 2026` / `〈年份〉〈品牌〉〈车型〉` 抬头同样有效。
  4. `ano/modelo` 双年份取第二个（`26/27→2027`、`26/26→2026`），两位补四位；小数模型年按官网原样照写，允许 `2027.25` / `2027.5` / `26.50` / `MY2027.5` / `MY25.5` / `25.5MY` 等单一值形态。主表和副表年款列都不得含 `/` 或为空。
- **不采（年份修饰网页/文件/活动）**：版权年、`Prisliste fra` / `gjeldende fra` / `Price valid from`、`as at`、活动期、奖项年、WLTP 数据年、`2026 KGM range`、PDF 文件名/DAM 路径里的 MY、`Edition 30` / `25VER` / `c2gMillesime` 这类版本代号。
- **边界**：`Price applicable for 2026 build vehicle` 若只是文档级建造年说明、没有绑定具体车型行，不采；若它是价目表中某一车型/版本行的年份，则采。
- **查证顺序**：车型页/库存字段 → 配置器 → 规格表/价格表 PDF **内文**。三处都没有“车辆绑定年份”才写「官网无年款」；文件名 MY 只作旁证；图片型 PDF 无法抽字则写明证据不足。
- **依据写法**：`官网原文` 必须保留完整语义（例如 `TENET T7 2026 г.в.`、`Рекомендованная … на автомобили 2026 года производства`、`Год выпуска 2023`），不要只摘孤立 `2026`；判定过程写“绑定到车型/trim/价格”。
- **真实校准**：Tenet RU 金融示例 `TENET T7 2026 г.в.` → 2026；Avatr RU 价格表 `… на автомобили 2026 года производства` → 2026；Yangwang RU 库存车 `Год выпуска 2023` → 2023；Soueast S07 价目表 `2025 2026` 两列 → 分行；JAC NO `Gjeldende fra Januar 2026` 只是生效日 → 官网无年款；Lotus NO 的 `MY26` 只在图片名 → 官网无年款；Subaru UK Price Breakdown 无年份 → 官网无年款；Škoda UK `Edition 30` 是 trim 名 → 官网无年款。
- **多年款并售时**：逐年标注，且各年款车型清单可能不同（Cadillac US：Escalade 有 MY2027+MY2026，XT4 只有 MY2025），缺的不要编。

**年款证据管线（实验性，可选；当前不得作为唯一交付依据）**：
- 稳定模式下，年款由 agent 按上述规则人工复核后写入 `rows.json`，并人工编写 `year_basis.json`；`verify_xlsx.js` 负责结构、覆盖和逐行一致性校验。
- `collect_year_evidence.js` / `build_year_basis.js` 仅用于辅助抽候选和交叉检查，**修复并完成真实样本回归前，不进入强制交付路径，也不能替代人工复核**。
- 实验脚本格式与命令见 `references/year-evidence.md`；改脚本后可跑 `node scripts/selftest_year_evidence.js`，但它不属于当前稳定交付硬门槛。

---

## 五、反爬与解析（按症状查表）

> **排查顺序**：A 判断能不能采 → B 找数据源 → C 校价格口径 → D 解解析 → E 确认是否该止损。
> 完整坑位与实测字段见 `references/sites.md`（索引）→ `references/sites/<market>.md`（详段）。
>
> **环境适配（2026-10-30）**：下面的 Playwright 代码块需要 Python + Playwright。只有 Node 的环境（如 Windows 本机）改用 `node scripts/triage.js <url>` 分诊、`curl --ssl-no-revoke` 直连、browser MCP 的页面内 `fetch` 抓 XHR/PDF；没有 `pdfinfo`/`tesseract` 时，PDF 版本看 `pdftotext` 首尾页文本，图片型 PDF 直接判"不可解析"并换源。
>
> **知识库结构（2026-10-30 起）**：`references/sites.md` 只是**索引 + 通用方法 + 止损判定**；每个市场的坑位详段在 `references/sites/<market>.md`，市场清单与段数以 `references/sites/_map.json` 和 `node scripts/check_sites.js` 为准，不在正文手写枚举。
> **用法**：先定位 `sites.md` 的目标市场块与通用方法 → **只读对应市场文件中命中的品牌段**（`grep -n "<品牌>"`）。不要整读索引或市场文件，也不要只看索引就动手——字段名、正则、坑都在详段里。
> **大文件分段读（2026-11-10）**：市场文件 >150 行时（`be`/`jp`/`au` 都 >200 行），先 `grep -n "^### "` 取段标题与行号，再 `sed -n 'a,bp'` **只读命中的那一段**；不要整读，也不要把整页 HTML / 完整 rows.json 打印进对话。
>
> **维护（交付后必做，不是可选）**：
> 1. **新站（市场文件已存在）**：追加到 `sites/<market>.md` 末尾（模板 `sites/_template.md`），并在 §0 对应市场表加一行。
> 2. **新市场（文件不存在）**：复制 `_template.md` → `sites/<cc>.md` 填头 → 在 `sites.md` §0 新建 `### <国家> <CC>` 表 + 表末 `> 详段：sites/<cc>.md（N 段）`。
> 3. 跑 `node scripts/update_sites_meta.js`（重数段数/品牌/哈希）→ `node scripts/check_sites.js` 必须 PASS。
> 4. 把本次「交付结果」写进对应段（文件名、条数、价格区间、未纳入）。
>
> **回写质量闸（防止把错知识写进库）**：
> 1. 只写本次**亲自验证过**的事实：必须有 官网 URL + 逐字原文 + 实测日期；推断、猜测、失败尝试一律不写。
> 2. 拿不准的写进 `sites/_pending.md`（待复核区，不参与索引与校验），确认后再合并到正式市场文件。
> 3. 每条新增段至少含：`实测：YYYY-MM-DD`、`来源：URL`、`原文："…"`；缺证据视为未完成。
> 4. 交付说明里列出「本次回写了哪些段」，便于人工复核。
> 5. **同品牌跨市场一致性**：给一个已有别市场记录的品牌写新段前，先 grep 该品牌名（references/sites/*.md）看其他市场怎么判（尤其燃油、价格口径、接口端点），并在新段里**显式写出差异**（例：e-BOXER 在 BE=MHEV、JP=HEV；Škoda 的 GetTrimlinesPrices 在 BE 是促销价禁用、AU 是 MRDP）。不写差异，下一个人会套错。

### A. 站点打不开 → 先判封锁级别

| 症状 | 判断与做法 |
|---|---|
| **`/robots.txt` 都 403** | 整站 IP 级封锁。换 UA / 浏览器 / IPv6 / 其他市场域都是徒劳 → **立即止损**（SEAT BE） |
| **Akamai 403**（`errors.edgesuite.net`、固定字节错误页） | 先分两种：① **真浏览器能通** → 只拦无指纹（`xvfb-run` + `headless=False` + 去 `navigator.webdriver`）（Volvo TH）；② **有头仍 403** → 出口 IP 黑名单，无解（Tesla TH）。佐证：同域其他子域是否 200。**反向例外**：`maserati.com` curl/WebFetch 全 403、headless `--dump-dom` 空，但 Node `fetch` 报 `UNABLE_TO_VERIFY_LEAF_SIGNATURE` 后设 `NODE_TLS_REJECT_UNAUTHORIZED=0` 即 200（证书链问题，不是 IP 封锁）；遇到同款证书报错先关校验试一次 |
| **Cloudflare Error 1009** | **国家级封锁**，页面会写明 `banned the country ... (CN)` → 无解（Tata TH） |
| **TLS 握手立即 RST**（`openssl s_client` → `read 0 bytes`；浏览器 `net::ERR_CONNECTION_CLOSED`） | **SNI 级封锁**（TCP 通、TLS 被断）→ 该 API 无解，退回主站粗粒度数据。配置器在 `#/trims`/`#/error` 间乱跳也是这个原因，别反复调 UI |
| **curl 000 但 TLS 握手成功**（`HTTP/2` 已建流，随后 `INTERNAL_ERROR (err 2)`） | Akamai **HTTP/2 层拒 bot**；`--http1.1` 也是 000，别试 → 直接有头浏览器（MINI IN） |
| **`getent hosts` 只有 IPv6、curl 静默 000** | 该站 v6 不通 → 先 `getent ahostsv4` + `curl -4`；v4 仍时通时断（Akamai 多边缘）就直接 Playwright（BMW IN） |
| **Cloudflare 托管挑战 / `Just a moment`** | 有解但碰运气：stealth context + **`wait_until='commit'`**（`networkidle` 会被挑战页打断）+ 等 15–25s + 仍失败就 `reload()`，通常第 2 轮通过（VinFast IN）。脚本要带重试 |
| **按 IP / 出口国家跳站**（curl 302 → 他国站） | **先别止损**：curl 被国家跳转 ≠ 整站封锁，真实浏览器常能正常打开（Polestar DE：curl 任意路径 302 到 `.cn`，浏览器 `/de/` 全可采）。先用真浏览器复核同一路径；浏览器仍跳 → 才需海外出口或请用户截图 |

### B. 站能开，但不知道价格在哪

| 症状 | 做法 |
|---|---|
| **官网有独立价格总表页**（`/prices/`、`pricelist`、`prijslijst`） | 配置器拿不到变体级时**优先找它** —— 通常一张表全系全配置，SSR 直读（Force Motors）。⚠ 车系名 = 表内**单列行**，别向前找 heading（会串 `Disclaimer:`） |
| **车型页有 `Download specs` / `Brochure` / `Price List` 按钮** | 下载 PDF，常含全部版本 + MSRP（Ford UK `/cars/<model>/pricelist`、Škoda BE） |
| **北美官网 Build & Price 配置器** | **优先用配置器 API，而不是页面 "From" 价** —— 给「trim × 驱动 × 含目的地运费」，更细更权威。抓 `/p/v1/trim` 响应的 `data.trimList`。⚠ 含运费，与页面 MSRP 口径不同，交付须写明（Cadillac US） |
| **价格纯 JS 渲染** | Playwright 渲染；同时**查 SEO/JSON 数据区**（`modelCards`、`formattedValue`、`STANDARD MODELS`）—— 往往比 DOM 好抓 |
| **Next.js / CRA，HTML 里价格零散** | 挖 `/api/`：`grep -ohE '"/api/[a-zA-Z0-9_/-]{3,60}"' <chunk>` → 逐个 curl（常无鉴权）。⚠ 先看分层：后端只回起价 = 官网不公开变体价，别硬挖（Honda IN） |
| **AEM + feature-app 微前端**（`id="XXX"` 锚点 + `CmsFeatureAppLoader` + 永远 "Loading"） | 变体价在**懒加载 BFF**：滚动触发 + **拦截 `*.feature-app.io/bff/*` 响应**。⚠ BFF 需平台注入 token，**手拼 URL 必失败**（VW IN 的 MOFA） |
| **API 域被 WAF 拦 curl**（`.safeline` 拦截页 / curl 000 但浏览器能通） | **改用「浏览器内 fetch」**：Playwright 打开同站主页建指纹，再在页面上下文 `pg.evaluate` 里 `fetch()` 那个 API。WAF 拦的是非浏览器特征，不是 URL（Toyota IN 拿到 89 条全变体价） |
| **页面被掐死但页面能开** | 「站点难进」≠「数据难拿」：**抓一次 XHR 清单，把 API 拎出来直连**（Mercedes IN：页面 403，`vmos-api` 直接 200） |
| **配置器点击失败**（`Element is outside of the viewport`） | 放弃 DOM，直接调 API |
| **配置器 API 要 token，手带反而 404** | token 有租户/路径校验 → **拦截页面自身的响应体**，别抄 token（Jeep IN） |
| **CAL/SCE 配置器 start 后 `ajaxGetInitialData.do` 报 `ConfigurationTimeoutException`** | 不是 session 丢了：start 返回的 `windowId` 要放在 header **`WINDOWSTORE: CWINDOWID=<windowId>`** 里，后续每个请求都带；接口前缀是 `.../configuration/`（McLaren；`/CAServer`、`/WebConf` 都会 404）。价格开关在 initialData 的 `profileInfo`：`webui.showPriceSummary` / `webui.showPricesByCountry` |
| **超大厂只给车系起价，但用户要变体级** | 别停在 models/summary：去**配置器后端**（Mercedes `owcc-backend/.../entry?proposedStep=MOTORIZATION&typeClass=<系列>`）。⚠ 不加 `proposedStep` 只回营销预置卡且会重复；参数大小写敏感 |
| **配置器页只有 20–30 KB 纯壳、等 10 秒无价格 XHR** | 官网公开粒度就只到车系起价，**车系级就是正确交付**（Hyundai UK） |
| **未知路径返回首页 HTML**（SPA fallback） | 别把 `/models` `/shop` 的 200 当有效页 —— **比字节数**，与首页同长即 fallback（Lotus US） |

### C. 找到价了，先确认口径对不对

| 症状 | 判断 |
|---|---|
| **同页同时有 `catalogAmount` 与 `totalAmount`** | 取 **`catalogAmount`**（未折扣目录价）；`totalAmount` 是促销价（Stellantis 全系） |
| **总览页写 `from £X`，但官方 PDF 更高** | 页面是 **Promotional Price**（文案含 `Promotional`/`Grant`/`Offer` 即促销）→ 采 PDF。校验法：找**无促销车型**（页面价 == PDF 价）先验口径（Ford UK） |
| **官网起价脚注含 UK `Electric Car Grant`（`*ECG included`）** | 起价 = 补贴后，不是 MSRP → 取官方 Price eGuide 的 `Total retail "on the road" R.R.P.`（补贴前）列，**不取** `RRP incl. ECG`。Renault UK 实测（2026-12-01）：R5 21,495 vs RRP 22,995 · R4 23,645 vs 27,395 · Megane 28,445 vs 32,195 · Scenic 33,245 vs 36,995 · Twingo 14,745 vs 18,495 |
| **同一品牌「配置器价」≠「车型页价」** | 多半是**配置器数据滞后**（未随调价同步）→ 3 个吻合、1 个差 1.5 Lakh 即锁定，滞后车型改以车型页为准（Jeep Wrangler） |
| **同一套配置器 API，不同国家字段含义不同** | Škoda：比利时 `modelPrice == priceOriginal`（纯车价）；**英国 `modelPrice` 是 OTR 价**（含 delivery + 首注册 + VED）。判别：拿官网 `From* £X` 去对，哪个字段等于 X 用哪个 |
| **官网把「原价」和「税制优惠后价」分开展示** | KGM `시작가격 ...부터(세제혜택 후)` 是**扣购置税优惠**的价；API/PDF 的 `차량공급금액` 才是原价 → 取原价 |
| **PDF 价目表列很多，不知取哪列** | Stellantis 英国 13 列 → 取 **「On The Road MRRP」**；**不取**「Electric Car Grant Deducted」（已扣 £1,500 补贴）。OTR Costs 按动力固定（汽油 1,570 / 混动 1,520 / 插混 1,230 / 纯电 1,125），可反推校验 |
| **车系表里大量「同配置但价格略高」** | 多为**车身颜色/内饰加价**（`[Pearl]`、`[Dual Tone]`、`+20,000`）→ 按关键词剔除，但**保留真实配置差异**（`[7S]`/`[8S]` 座位数、`[LE]` 特别版） |
| **印度价格格式对不上** | 两种：lakh 逗号 `15,70,522` / **空格分组** `₹ 18 19 000` → 正则 `₹\s*([0-9\s]{5,20})`。⚠ `₹39,999` 常是 **EMI 月供**，不是车价 |

### D. 价在里面，但取不出来

| 症状 | 做法 |
|---|---|
| **车型页只有一个起价，JSON 里有 N 个价** | 价是**变体级**：JSON 按序收价格 + **页面轮播标签**收变体名 → 顺序 zip。⚠ **先抽 3–4 个点击交叉验证顺序**再批量（Jeep IN） |
| **轮播/标签只渲染当前项** | DOM 永远只拿到 1 个 → 点一个读一个，或走 JSON。⚠ `locator.click(force=True)`；**去掉 `scroll_into_view_if_needed()`（常超时）**；JS `el.click()` 对 React 无效 |
| **配置器是云渲染 3D**（`Immersive Configurator`、`gorillastreaming`、WebRTC） | 永远渲染不出 → 反查后端 API（找 `pathSegments`/`BASE_URL`/`VITE_*_API_URL`）。⚠ 若 API 只有 `config` 无金额，说明价格在规则引擎里动态算，大概率拿不到（Lotus US） |
| **第三方云渲染配置器（WebRTC 画面抓不到，页面也看不到价）** | 别只盯 XHR：**全量 grade/variant/price 常内嵌在它的 JS bundle**（Suzuki UK：`configurator-live.suzuki.zlthunder.net` 的 `/assets/animations-<hash>.js` 里 `bf=JSON.parse('[{"id":"s_cross","grades":[…{"price":22999,"smallPrint":"*Includes £5,050 customer saving","capCode":…}]}]')`）→ curl 下 bundle + `JSON.parse` 即得 22 版本，无需浏览器。⚠ 同页 `__NEXT_DATA__` 的 `GradeVariant.price` 是 **grade base 的加价**（0/1,600/1,800/3,400），不是整车价 |
| **HTML 全是 `&quot;` 转义 + `"key":[0,value]` 二元组** | Qwik/Nuxt 序列化状态，**不能 `json.loads`** → `html.unescape` 后用「对象块」正则切卡片，再逐字段 `'"key":\[0,"([^"]*)"\]'`（Porsche IN） |
| **`£`/`₹` 遍地都是，分不清哪个是车型价** | 传统车企把全量 grade 内联进配置器页 → **必须以 `gradeName` 做锚点**：`"price":"(\d{4,7})"[^{}]{0,400}?"gradeName":"([^"]{1,40})"`，否则会把 `Fitted price: £1,800`（选装）一起抓进来（Honda UK：50+ 个 £，真 grade 只有 4 个） |
| **PDF 直链 curl 000，但浏览器能拿** | 浏览器内 `fetch` + base64 回传（代码见下）。⚠ **别用文件名判版本**：`..._october-2025.pdf` 的实际内容可能是 2026-08 版 → 读 `pdfinfo Title` |
| **`pdftotext` 只出页码，正文为空** | **图片版 PDF**（`pdfimages -list` 有大量 JPEG）→ `pdftoppm -r 200 -png` → **数每页 `£` 个数定位价格页**（配件表那页最多，别混）→ `tesseract --psm 6` → 用封面 `from £X` 交叉校验 |
| **同一厂商各车型价目表列数完全不同** | 找「恒为最后一个」的列：**On The Road 价恒为该行最后一个「带千分位逗号」的金额**（后面的 BIK `133.18`、CAP Code `57195`、CO2、VED 都不带逗号）。一条规则覆盖 10 份不同版式（Ford UK 129 条） |
| **PDF 里分组标题（trim 名）单独占一行** | 顺序扫描 + **继承状态**（`SWB`/`LWB` 改车身、`Zetec - 8 Seats` 改 trim、价格行归当前组）。⚠ 后半常混入**技术数据表**与特殊版延伸配置，必须**限定只扫主表区间**（Ford Tourneo Custom：52 页里主表只有 line 380-566） |
| **InDesign 在线文档 `inner_text`/`textContent` 取不到字** | 文字是**矢量 path**（`<text>` 节点数 0）→ 截图 + OCR。⚠ 先裁顶部 20% 找 `PRICE LIST` 定位页，别整本 OCR（Peugeot UK） |
| **OCR 表格列坐标因车型而异，硬编码必错** | 用**算术关系定位列**：`Basic + VAT = Total`、`Total + OTRcost = OnTheRoad`，滑窗找同时满足的连续 5 个金额；失败行裁横带放大 2× + `--psm 7`；仍失败取**行内最大金额** |
| **OCR 认不出 trim 标签**（`STYLE`/`GT` 常错位） | 用「**动力重复即新组**」切组；trim 名从 store 的 `configurationOptions.trims` 拿、按价格升序对应（PDF 恒按价格升序）。⚠ 组数必须 == trim 数 |
| **价格前带 `£` 导致正则全漏** | 正则写 `[£$]?\s?(\d{1,3}(?:,\d{3})+\.\d{2})` 并**取 group(1)**；`fullmatch` 直接匹配带符号串会失败 |

### E. 官网确实没有价 → 止损判定

| 情形 | 铁证（任一成立即止损） |
|---|---|
| **品牌已退出该市场** | 导航全是售后 + sitemap 无车型页 + 车型词全文 0 命中（Chevrolet TH、Ford IN）。⚠ 别把「配件调价页」当新车价页 |
| **超豪华品牌策略性不标价** | ① 车型页 `₹/£/$` 0 命中 ② 配置器 CTA 是 `Enquire to buy` ③ 配置器后端 `priceVersion: null`（Bentley IN、Maserati TH、McLaren、IM Motors） |
| **同一代码不同市场策略不同** | 做**对照实验**：`/en-GB` 有价而 `/en-US` 无价 → 是该市场经销商模式，不是工具问题（Lotus US），可放心判定「官网不标价」 |
| **配置器只是纯壳** | 见 B 组：体积 < 30 KB、无价格 XHR、车型页只有一个 `from £X` → **车系级就是终局** |

> **30 秒止损判定**（详见 `references/sites.md` 的「止损判定」段）：
> ① `curl <站>/robots.txt` → 403 即整站封锁；② 多市场域全 403 → 全球无解；③ `openssl s_client` 看 TLS 是否被 RST。

**突破 Akamai PDF 403 的关键代码**（在 Playwright 页面内同源 fetch）：
```python
res = pg.evaluate("""async (u)=>{
  try{
    const r = await fetch(u,{credentials:'include'});
    const b = await r.arrayBuffer();
    const bytes = new Uint8Array(b);
    let s=''; for(let i=0;i<bytes.length;i++) s+=String.fromCharCode(bytes[i]);
    return {ok:r.ok, status:r.status, len:bytes.length, b64:btoa(s)};
  }catch(e){return {err:String(e)}}
}""", url)
# Python 侧：base64.b64decode(res['b64']) 落盘
```

**Playwright 启动模板**（Akamai/Cloudflare 站点必须**有头**；纯 SSR 站可用 `headless=True` 提速）：
```python
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    br = p.chromium.launch(headless=False,   # 无显示器：xvfb-run -a 包一层
        args=['--no-sandbox','--disable-dev-shm-usage','--disable-blink-features=AutomationControlled'])
    ctx = br.new_context(locale='es-ES',   # 按市场改
        user_agent='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        viewport={'width':1440,'height':1000})
    ctx.add_init_script("Object.defineProperty(navigator,'webdriver',{get:()=>undefined})")
    pg = ctx.new_page()
```

---

## 六、交付前自检清单

**格式**
- [ ] **8 列**，无多余列（尤其**不能**把发动机单独占一列）
- [ ] 发动机/动力已并入「官网型号名称」，用官网原始写法（`4*4` 不写 `4x4`）
- [ ] **型号名逐字比对**：把每个去重后的「官网型号名称」拿去和抓取原文（配置器 `Version` + `Motor` 的快照）做**子串命中**，全部命中才算过；拼接式按 `{版本} {动力}` 两段分别命中。**不许拿自己写的 `sites.md` 笔记当证据**（自证循环）。
- [ ] **全集闸**：车型清单必须来自官网自有的全集来源（清单接口／导航下拉／sitemap 去重后逐个回页面确认），**不许按 URL 猜 key**；出表前核对「车型数」与「每车型版本数」两处都对得上，返回空的车型要么换 key、要么标「未核实 + 列出试过的 key」
- [ ] **粒度闸**：出表前确认配置器最细一层是什么（grade／grade×变速箱×驱动×电池）；**行数恰好等于车系页 grade 卡数时必须回配置器逐车型展开复核**，不能停在卡片级（Suzuki UK 2026-12-01 勘误：10 行 → 22 行，且两档 Ultra 价来自已不可配置的 2WD 变体）
- [ ] **动力全集闸**：接口/配置器里每个 grade 的 `engines[]` / `powertrains[]` / `variants[]` **必须逐条出行**，默认项只代表默认、不代表全部；核对「配置器该车型引擎条数 = 主表该车型行数」（Mazda UK 2026-12-02 勘误：只取默认引擎 45 行 → 66 行，CX-30 5→17）
- [ ] **trim 全集闸**：导航/配置器返回的 modelCode 清单**不是版本全集**；必须再逐车型页扫 trim 卡 / `trim-comparator`，**页面上有价但没给 modelCode 的 trim 也要出行**（Maserati UK 2026-12-02：导航 13 个 modelCode，Grecale 车型页多出 Modena V6 £85,395 → 16 行；漏掉则主表少一条且无法用 carGrid 反查）
- [ ] **字段闸**：车型名/型号名逐字取**界面渲染文本**；接口里带车身代号或内部码的 `name`（NX4／CN7／MX5／SKU 这类）只能进副表当反查键；界面名由多字段拼成时按界面层级顺序拼（版本组 + 动力 + 变速箱），并保留界面用来区分同名版本的词（如 `N Line Package`）
- [ ] **重复行闸**：唯一键 = `品牌 + 车型 + 型号名 + 年款`；同一型号跨不同年款可以并存，但**同年款同名不同价仍属重复**，必须补回官网区分词或标 `未核实`，不能静默去重
- [ ] 动力名取自**配置器里“选择动力”的那个字段**原文；价目 PDF 的表头/行文只供价格，不作为动力名依据
- [ ] 燃油分类只填对照表「海外燃料分类」列的英文值（10 个之一，判不出写「未标注」）；混动落名按 ①PHEV ②REEV ③MHEV ④HEV **逐字命中即停**，HEV 只是"只写了混动、拿不到插电/轻混证据"的兜底，不得因"看起来像普通混动"就直接写 HEV
- [ ] 千分位按市场原生写法（欧元点号 / 美元英镑逗号，**不带货币符号**），MSRP 单元格**文本格式**
- [ ] 冻结首行、加自动筛选
- [ ] 工作簿含**「年款依据」副表**（7 列，固定），覆盖型号数合计 = 主表行数（生成时无 `[WARN]`）；口径说明写在交付说明里
- [ ] 每条依据都有**逐字原文 + 来源位置**；`官网无年款` 写明查证范围并排除版权年/生效日期

**数据**
- [ ] **主表 品牌／官网车型名称／官网型号名称 三列不得为空** —— 映射表漏 key 会静默产出空白单元格，且「源数据空、回读比对也空」所以旧版校验照样 [PASS]（2026-11-03 Hyundai AU v1 有 17 行中招；`verify_xlsx.js` 已加空值拦截）
- [ ] 取的是**未折扣 MSRP**（Stellantis 取 `catalogAmount`；Ford 取 PDF 的 OTR，不取 `/cars` 促销价；UK 含 `Electric Car Grant included` 的起价是补贴后，取价格表 `R.R.P.` 补贴前列 —— Renault UK 2026-12-01 踩坑）
- [ ] 年款：**单一值**；先判年份修饰「车」还是「网页/文件」——车辆绑定年份（含俄语 `год выпуска` / `г.в.` / `2026 года производства`）必须采，版权年/生效日/活动期不采；多年款并售逐年标注；`ano/modelo` 取第二个；主表/副表均不得含 `/` 或为空；同批风格统一
- [ ] **年款格式白名单**：只接受单一模型年，不含 `/`、不为空。合法形态包括 `2026`、`2027.25`、`2027.5`、`26.50`、`MY2027`、`MY27`、`MY2027.5`、`MY25.5`、`25.5MY`、`官网无年款`；实现以 `scripts/write_xlsx.js` 的 `YEAR_OK` 为准（`verify_xlsx` / `verify_dir` 共用）
- [ ] **年款来源闸**：写「官网无年款」前，查车型页/库存字段、配置器、官方规格表/价目表 PDF 内文；除了 `MY` / `Model Year`，还要识别绑定到车型/trim/价格的 `год выпуска` / `г.в.` / `2026 года производства` 与价目表年款列；文件名/DAM 路径里的 MY 只作旁证；依据写清查过哪些位置及完整语义原文
- [ ] **年款证据管线（实验性，可选）**：稳定交付不依赖 `collect_year_evidence.js` / `build_year_basis.js`；如使用，只能辅助抽候选，最终年款与依据必须人工复核，且不得替代 `year_basis.json` 的逐字原文和来源要求
- [ ] **有官网报价**的停售/下架车型入表并标「是」；已停产且官网无价的老车型**不入表**，在交付说明里列名说明
- [ ] **未知价按三档填**（见第一节）：`官网无价格`（该车型在官方链路 0 个价格字段 / 官网写明经销商定价）· `未核实`（同一官网有价格体系但这一条取不到或口径确认不了）；三档都**照常逐版本出行**，不跳过；**不得**拿第三方/媒体/Wayback 归档价冒充官方 MSRP
- [ ] 数据日期列为 **`YYYYMMDD` 文本**（如 `20261030`，不是日期值、不是 `2026-10-30`），**全表同一值且与文件名日期一致、不得为空**（`verify_xlsx` 已加校验）
- [ ] 每条可回溯到来源 URL 或 PDF 版本（`pdfinfo Title`）

**交付**
- [ ] XLSX 写入**当前工作区目录**（以环境实际可写、用户可取到的目录为准），命名 `<品牌>_<市场>_官网价_YYYYMMDD.xlsx`
- [ ] **生成后回读校验**（不是看一眼就交）：重新打开成品，核对 ⑴ 行数 = 源数据行数 ⑵ 恰好 8 列 ⑶ E 列格式为 `@` ⑷ 首行冻结 ⑸ 自动筛选范围覆盖全表 ⑹ **逐行逐值与源数据比对，0 差异**（发现差异先查口径，不要直接改表）。可直接跑 `node scripts/verify_xlsx.js <xlsx> <rows.json> --basis year_basis.json --money euro --date YYYYMMDD` 一次完成 ⑴–⑹
- [ ] 交付说明写清：**价格口径**（OTR / Ex-showroom / 含税）、**粒度**（车系级 or 变体级）、未纳入车型及原因
- [ ] **知识回写 + 质量闸**：只写带 URL / 逐字原文 / 日期的已验证事实；不确定的进 `sites/_pending.md`；回写后 `update_sites_meta` + `check_sites` 全过；交付说明列出本次回写了哪些段（**没写回不算完成**）
- [ ] **改过生成器 → `node scripts/selftest.js` 全过；改过 sites → `node scripts/check_sites.js` 全过**（这是交付门槛，不是建议）
- [ ] **交付目录唯一性**：同一「品牌×市场」只留**一份**最终文件；`_v2/_v3`、同日两次抓取、独立「年款」单表一律视为中间态，移入 `_work/` 归档。跑 `node scripts/verify_dir.js <交付目录>`，同品牌×市场多文件 / 同市场行集包含（如集团汇总表 ⊃ 子品牌表）/ 非标准 sheet 均应 0 告警；不同市场的同品牌文件不算重复
- [ ] 中间文件已清理（只留最终 XLSX）

---

## 参考文件（本 skill 自包含，不依赖外部路径）

- `references/sites.md` — **索引 + 通用方法 + 止损判定**；详段在 `references/sites/<market>.md`，市场清单与段数以 `_map.json` 为准
- `references/workflow.md` — 详细工作流与可复制提示词模板（给不支持 skill 的 agent 用）
- `references/year-evidence.md` — **实验性**年款候选管线说明；当前不参与稳定交付硬门槛
- `scripts/triage.js` — **站点可达性分诊（Node 版，优先用这个）**；`triage.py` 是同上的 Python 版
- `scripts/fetch_pdf.py` — Akamai PDF 破封脚本（仅 Python 环境；Node 环境用 browser MCP 页面内 `fetch`）
- `scripts/write_xlsx.js` — **唯一生成器**：8 列 + 副表，`--money euro|comma|comma2|lakh|space`（exceljs 已内置在 `scripts/node_modules`）
- `scripts/selftest.js` — **生成器自测**：9 组夹具逐格比对，不需要 exceljs/网络；改完生成器先跑它
- `scripts/update_sites_meta.js` — **知识库元信息同步**：重数段数、重建品牌清单与 `_map.json` 哈希（不动正文）
- `scripts/check_sites.js` — **知识库一致性检查**：索引↔市场文件的段数/覆盖/围栏/哈希；改完 sites 先跑它
- `scripts/verify_xlsx.js` — **成品回读校验**：结构（8 列/@/冻结/筛选/日期/**年款白名单**/**品牌·车型·型号三列非空**）+ 与 rows.json 逐行比对；支持 `--money euro|comma|comma2|lakh|space`；不给 rows.json 时只做结构校验（`--skip-sheet2` 用于旧版副表）
- `scripts/verify_dir.js` — **交付目录级校验**：同品牌×市场多文件 / `_vN` 残留 / 独立「年款」单表 / 同市场行集包含导致的重复交付（如集团汇总表 ⊃ 子品牌表）/ 年款与日期格式；不同市场同品牌不误报；一个目录跑一次，逐文件细项仍用 `verify_xlsx`
- `scripts/collect_year_evidence.js` / `scripts/build_year_basis.js` / `scripts/selftest_year_evidence.js` — **实验性**年款候选工具；修复并完成真实样本回归前不得作为唯一交付依据
- `scripts/format_output.py` — **旧版**：只出单 sheet、只支持欧元格式，已被 `write_xlsx.js` 取代，不要用于交付
