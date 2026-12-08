# 智利 CL — 站点坑位详段

> 市场码 CL · 19 段 · 品牌：Opel / Mitsubishi / MG / Maxus / DEEPAL / DFSK / Hyundai / CUPRA / SEAT / Volvo / Subaru / KGM / Škoda / Shineray / SWM / GWM / Changan / Dongfeng / Chevrolet / Citroën
> 返回索引 [../sites.md](../sites.md)（含通用方法 / 止损判定 / 集团级套路）
> 最后实测：2026-12-02 · 文中 snapshotVersion / token / 车型 id 均为当时实测值，必须现取

---

### Opel（CL 智利：Stellantis，curl 被拦但 Playwright 可通）

| 项 | 内容 |
|---|---|
| **curl** | 403 `errors.edgesuite.net`（Akamai） |
| **Playwright** | ✅ **可通**（`locale='es-CL'` + 常规 Chrome UA 即可，无需特殊处理） |
| **报价站陷阱** | `cotizador.opel.cl` 被 Cloudflare 拦（"Cybersecurity Policy Violation"），**不可用**；但主站车型页已有价格，无需它 |
| **车系路径** | `/coches/corsa-models/new-corsa/overview-features.html`、`/coches/mokka.html`、`/coches/crossland.html`、`/coches/grandland.html`、`/coches/modelos-combo-/combo/resumen.html` |
| **关键手法** | 车型页价格区**懒加载** → 必须 `mouse.wheel(0,1200)` 滚动 6–8 次触发，否则 body 只有 800–2400 字符且无价格 |
| **价格提取** | 用 `pg.evaluate` 遍历所有元素取 `innerText`，筛含 `$[\d\.]{6,}` 且长度 <400 的容器 |
| **价格格式** | 智利比索 `$13.990.000`（点号千分位，无小数）；另有 `PIE + 25 CUOTAS DE $193.990` = **分期月供，非车价，勿采** |
| **型号名结构** | `<车系> \| <配置等级> <燃油> <马力>HP <变速箱> \| PRECIO DESDE \| <价格>`，如 `CORSA \| Edition Gasolina 100HP MT` |
| **年款** | 官网未标 MY → 写「官网无年款」 |
| **世代混用** | Grandland 有老款（`GRANDLAND GS Gasolina 130HP MT` 19.990.000）与新款（`NEW GRANDLAND ...` 27.490.000）并存，车系名不同须区分 |
| **无公开价** | `Combo` 为商用车（Cargo van），页面仅 "¡Cotiza ahora!" 询价，**无公开 MSRP** |
| **在售车系** | CORSA / NEW MOKKA / NEW CROSSLAND / NEW GRANDLAND / GRANDLAND；Combo 无价 |

### Mitsubishi CL（`www.mitsubishi-motors.cl`：**WordPress；WP REST 给 6 车系全集；价格取版本块 `Precio sin bono`（不取含 bono 促销价）→ 20 版本**）✅

- **可达性**：curl 200（`--ssl-no-revoke`），无需浏览器；WordPress 站。
- **★ 车型全集**：`/wp-json/wp/v2/modelos?per_page=100` 返回 6 条：New Outlander PHEV / Destinator / L200 / Outlander / Outlander PHEV / Outlander Sport。
- **★ 版本价**：每个版本一个 “Condiciones Comerciales” 块，原文形如 `Precio corresponde a Modelo DESTINATOR GL. Precio sin bono: $23.990.000. Precio $20.990.000 incluye bono marca, bono retoma…`。**取 `Precio sin bono` = 无补贴/无金融返利的官方价**，不取含 bono 的 `$20.990.000`。
- **★ 型号名取可见版本表**：用 `COMPARA SUS VERSIONES` 的 `<div class="nombre">` / 版本卡 `<h4>` 原文 —— `GL 4X2`、`GLX 4X2`、`GLS 4X2`、`4x2 AT GL`、`4X4 AT GLS LIMITED`、`L200 KATANA XM (4x2)`、`L200 DAKAR XRL AT (4X4)`。**不要用金融条款里的 `Precio corresponde a Modelo … EURO 6C` 内部名**：`EURO 6C` 只是排放标准，会丢掉 4x2/4x4、MT/AT 这些真正的版本区分。
- **去重**：L200 KATANA XR 有「红/普通」两段同价（30.990.000）→ 按版本名去重，L200 保留 8 个版本（XM/XR/XRM/XRT/DAKAR XR MT/DAKAR XRL AT/DAKAR XR AT/DAKAR XR AT GLS PLUS）。
- **年款**：仅 Outlander Sport `GLS 4X2` 与 Outlander `4X4 AT GLS` 的金融条款原文带 `(MY27)` → 记 2027；其余无车辆年份 → `官网无年款`。`EURO 6C` 是排放标准，不是年款。
- **燃油**：L200 = `2.4 Biturbo Diesel` → Diesel；Outlander Sport 文案 `bencina 93 octanos` → Gasoline；Destinator 1.5L 直喷 / Outlander 2.4L / Outlander Sport 1.5L 为汽油；两款 PHEV → PHEV。
- **交付结果**：`Mitsubishi_CL_官网价_20261202.xlsx`，**20 条 / 6 车系**（Destinator 3 · L200 8 · New Outlander PHEV 1 · Outlander PHEV 1 · Outlander Sport 3 · Outlander 4）。
- **实测**：2026-12-02
- **来源**：`https://www.mitsubishi-motors.cl/wp-json/wp/v2/modelos?per_page=100`；`/modelos/{destinator,l200,new-outlander-phev,outlander-phev,outlander-sport,outlander}/`

### MG CL（`www.mgmotor.cl`：**PHP SSR；14 个官方车型页 + 官方价目表复核 = 31 版本；取 `Precio lista`，不取 bono 后 `Desde`**）✅

- **可达性**：curl 200，SSR；车型全集页 `/todos-los-modelos` 给 14 个 `/model/<slug>`。
- **★ 版本价**：每个 `article.model-version` 内 `<h3>版本名</h3>` + `<li>Precio lista: <strong>$X</strong></li>` + `price-version">Desde: $Y`。**取 Precio lista（MSRP）**，`Desde` 是扣 Bono MG + Bono Santander 后的促销价，不采。
- **重复页处理**：`MG-4` 页含 `MG 4 XPOWER (AWD)`，同时另有独立 `MG-4-XPOWER` 页同车同价 → 以独立页为准，父页去掉；`MG-4-URBAN-EV` 页含 `Special Edition`，独立 `MG4-URBAN-SPECIAL-EDITION` 页同价 → 同理去重。
- **Cyberster 两台电机两版本**：版本区写 `CYBERSTER 77 kWh 2WD … Precio: $59.990.000` 与 `CYBERSTER 77 kWh AWD … Precio: $67.990.000`；只解析一处会漏 AWD。
- **★ 官方价目表（复核用）**：页脚 `Lista de Precios` → `mgmotors-prod-s3…/CL/menu/2026/11/cl_20261102_171834_menu_lista-de-precios_menu.pdf`，逐版本列 `PRECIO LISTA PUBLICO C/IVA`；其中 **MG MARVEL R DLX $40.990.000** 只在价目表、已无车型页/配置器 → 入表标 `停销=是`。
- **年款**：全站无 MY；`/model/NEW-MG-ZS/2025` 的 2025 是页面路由/报价 slug，不是车辆年款 → 全部 `官网无年款`。
- **燃油**：MG 3 HEV / HS HEV / ZS HEV → HEV；MG 4 / XPOWER / Urban EV / Cyberster / ZS EV / S5 EV / MARVEL R → BEV；MG ONE / ZX / NEW MG 3 / NEW MG ZS → Gasoline。
- **交付结果**：`MG_CL_官网价_20261202.xlsx`，**31 条 / 15 车系**（含 Cyberster 2WD/AWD；MARVEL R 标停销）。
- **实测**：2026-12-02
- **来源**：`https://www.mgmotor.cl/todos-los-modelos`；`/model/{…}` 14 页；官方价目表 PDF `…/cl_20261102_171834_menu_lista-de-precios_menu.pdf`

### Maxus CL（`maxus.cl`：**Akamai 403 拦 curl、Node fetch 200；Liferay；12 个在售车型 27 版本；取 `Precio lista`**）✅

- **可达性**：curl → Akamai `Access Denied`（358 B）；**Node fetch 200**（无需浏览器）。
- **★ 车型全集不能只信 `/modelos`**：该页给的是旧 slug（`maxus-d60`、`maxus-new-t60`、`maxus-t90`、`maxus-t90-ev-1` 全 404），但**同车在售页是短 slug**。逐一探测 `/w/<slug>` 得到 12 个 live 页：`d90`、`all.new-t90`、`t90-ev`、`d60`、`t70`、`g90`、`deliver-9-minibus`、`g10-cargo`、`g10-minibus`、`new-t60-max`、`t60-dx`、`t60-gl-glx`。**只按首页导航 8 个会漏 D60 / T90 EV / T70 / G90**。
- **★ 版本价**：`article.maxus-versions__card` → `<h3 class="maxus-versions__name">` + `<dt>Precio lista</dt><dd>$X + IVA</dd>`；`A partir de $Y` 是扣 bono 后价，不采。
- **价格口径**：**D60 标 `IVA Incl.`**，其余车型（T90 EV / T70 / G90 / D90 / T60 等）标 `+ IVA`；表内按 `Precio lista` 原值入表，交付说明注明税基差异（不自行 ×1.19）。
- **年款**：仅 D60 `Luxury 7DCT 2025` 版本名带 2025 → 记 2025；其余无车辆年份 → `官网无年款`（T70 的 `E6` 是排放标准）。
- **燃油**：D60 `Turbo Gasolina 1.5L` → Gasoline；T90 EV 双电机 → BEV；T70 `Turbo Diésel 2.5L`、G90 `Turbo Diesel 2.0L`、D90 技术 PDF `DIESEL`、Deliver 9 / G10 / New T60 MAX / T60 GLX `Turbo Diesel` → Diesel；T60 DX 首版 `Motor Gasolina 2.4L` → Gasoline。Gasoline 3 · BEV 2 · Diesel 22。
- **交付结果**：`Maxus_CL_官网价_20261202.xlsx`，**27 条 / 12 车系**（D90 3 · T90 2 · T90 EV 2 · D60 2 · T70 4 · G90 1 · Deliver 9 2 · G10 Cargo 1 · G10 Minibús 1 · New T60 MAX 2 · T60 DX 4 · T60 GLX 3）。
- **实测**：2026-12-02
- **来源**：`https://maxus.cl/`；`/w/{d90,all.new-t90,t90-ev,d60,t70,g90,deliver-9-minibus,g10-cargo,g10-minibus,new-t60-max,t60-dx,t60-gl-glx}`；D90 技术 PDF `MAXUS_FT-D90.pdf`

### DEEPAL CL（`www.deepalautos.cl`：**3 车系 4 版本；每版本同时给 `Precio desde`（扣 Bono）与 `Precio Lista`，取 `Precio Lista`**）✅

- **可达性**：curl 200，SSR；车型 `/vehiculo/{s05,s07,g318}`。
- **★ 版本价在 hero 右侧价格块**：`Versión: S05 REEV … Precio desde: $24.990.000 … Precio Lista: $29.990.000 … Bono Marca: $3.100.000 … Bono Financiamiento: $1.900.000`。**`Precio desde` 是扣双 Bono 后的促销价，必须取 `Precio Lista`**。
- **四版本列表价**：S05 REEV `$29.990.000`（desde 24.990.000）· S07 REEV `$32.990.000`（28.990.000）· S07 BEV `$37.990.000`（35.990.000）· G318 REEV `$45.990.000`（41.990.000）。S07 BEV 也有独立块，不存在“无价”。
- **年款**：全站无 MY → `官网无年款`。
- **燃油**：S05/S07 REEV/G318 REEV → REEV；S07 BEV → BEV。
- **交付结果**：`DEEPAL_CL_官网价_20261202.xlsx`，**4 条 / 3 车系**（S05 1 · S07 2 · G318 1）。
- **实测**：2026-12-02
- **来源**：`https://www.deepalautos.cl/vehiculo/{s05,s07,g318}`；`/formulario/cotizacion?id_modelo=…`

### DFSK CL（`www.dfsk.cl`：**Inchcape / Umbraco；sitemap 5 车系；版本块同时给 `Precio de Campaña` 与 `Precio Lista`，取 `Precio Lista` → 12 版本**）✅

- **可达性**：curl 200（`--ssl-no-revoke`），SSR；`/es/sitemap.xml` 只列 5 个车型页，与首页导航一致。
- **车型/版本**：600 PHEV 2（SUV 600 PHEV ELITE / ELITE PRO）· E5 PLUS 1 · NEW PICK UP D1 3（4X2 MT / 4X4 MT / 4x4 AT）· NEW PICK UP Z9 3（4x2 MT / 4x4 MT / 4x4 AT）· SUV 500 3（1.5L Comfort / Luxury / Luxury CVT SK）。
- **★ 取价字段**：每版本块原文 `Version X · Precio de Campaña $Y · Cuota Referencial $Z · Precio Lista $L · Bono Directo $A · Bono Amicar/Financiamiento $B`。**`Precio de Campaña` 是扣 Bono 后的促销价，必须取 `Precio Lista`**；可用 `Lista − Bono Directo − Bono Financiamiento = Precio con bono` 反算（D1 20.456.100 − 3.332.000 − 1.071.000 = 16.053.100）。
- **税基**：D1 / Z9 的 `Precio de Campaña` 明写 `+ IVA`，表内 `Precio Lista` 按官网原值；SUV 500 / 600 PHEV / E5 PLUS 未标 +IVA（含税口径）。
- **年款**：SUV 500 的 `og:description` 写 `SUV 500 2025` → 2025；其余 4 车系无车辆年份 → `官网无年款`（促销期 2026、版权年 2026 不采）。
- **燃油**：600 PHEV / E5 PLUS 页写 `híbrido enchufable` → PHEV；D1 / Z9 用 M9T 2.3T、D1 配置表有 `Botón de regeneración forzada DPF` → Diesel；SUV 500 `SFG15A 1.498 CC` → Gasoline。
- **交付结果**：`DFSK_CL_官网价_20261202.xlsx`，**12 条 / 5 车系**（PHEV 3 · Diesel 6 · Gasoline 3）。
- **实测**：2026-12-02
- **来源**：`https://www.dfsk.cl/`；`https://www.dfsk.cl/es/sitemap.xml`；`/pasajeros/vehiculo/{600-phev,e5-plus,new-pick-up-d1,new-pick-up-z9,suv-500}/`；规格 PDF `ficha-new-d1.pdf`、`ficha_tecnica-z9.pdf`、`ficha_tecnica-suv500-2025-web.pdf`

---

### Hyundai CL（`www.hyundai.cl`：**车型页版本卡分 `Precio desde`（含金融补贴）与 `Precio lista`，取 Precio lista；17 车系 46 版本**）✅

- **可达性**：`www.hyundai.cl` curl 200；`/nuestros-modelos/<cat>/<model>/` 均 200（2026-12-02）。
- **★ 车型/版本（17 车系 46 版本）**：GRAND i10 Hatchback 3 · i20 3 · GRAND i10 Sedan 2 · The New ACCENT 3 · ACCENT 2 · New CRETA 4 · All New VENUE 4 · New CRETA Grand 2 · TUCSON 4 · KONA Híbrido 2 · TUCSON Híbrido 3 · SANTA FE Híbrido 3 · PALISADE Híbrido 3 · INSTER 2 · STARIA 3 · STARIA Furgón 1 · PORTER 2。
- **★ 价格口径**：版本卡 `Precio desde` 是扣 `Bono financiamiento` 后的金融价（例 Tucson GO：desde 20.790.000 / lista 24.390.000 / bono 3.600.000）→ **取 `Precio lista`**（含 IVA，未扣金融补贴）。CLP 点千分位、无小数。
- **年款**：版本名/页面无 MY 字段 → 全部 `官网无年款`。
- **燃油**：Gasoline 27 · HEV 11 · Diesel 6 · BEV 2。Kona Eléctrico 页面与 Kona Híbrido 同内容（重复页）不纳入；PALISADE 非混动无独立页，只保留 PALISADE Híbrido。
- **⚠ 版本计数核对**：官网 `N versiones disponibles` 与实际渲染卡有差异（Grand i10 Hatchback 声明 4/渲染 3、i20 4/3、Grand i10 Sedan 3/2）；**ACCENT 的 5 = 两个并行车系之和（The New ACCENT 3 + ACCENT 2），不是同一页缺 3 个**。本表只收可见且有 `Precio lista` 的卡，未编价。
- **交付结果**：`Hyundai_CL_官网价_20261202.xlsx`，**46 条 / 17 车系**；$10.790.000–$66.990.000。
- **实测**：2026-12-02
- **来源**：`https://www.hyundai.cl/nuestros-modelos/...`（各车型页）
- **原文**：`Precio desde: $20.790.000` / `Precio lista: $24.390.000` / `Bono financiamiento: $3.600.000`；`4 versiones disponibles`

---

### CUPRA CL（`www.cupraofficial.cl` + LMS 配置器：**5 车系 13 版本；取配置器 `public_price_civa`（含 IVA、未扣 bonos）；颜色加价版剔除**）✅

- **可达性**：官网 curl 200；配置器数据 `https://lms.cotizadoronline.cl/versions/2321gjhg12/20` 与 `/wsleads/get/models/123456/20` 可直接 curl（2026-12-02）。
- **★ 车型/版本（13）**：
  - Leon（3）：1.5 TSI mHEV AT **29.990.000** · 2.0 TSI AT VZ **40.490.000** · VZ Tribe Edition 2.0 TSI AT **43.490.000**
  - Formentor（3）：2.0 TSI AT 204HP 4Drive **36.990.000** · 2.0 TSI AT VZ 333hp 4Drive **44.990.000** · VZ Tribe Edition 2.0 TSI AT 4Drive **47.990.000**
  - Formentor e-Hybrid（1）：1.5 TSI e-Hybrid **40.990.000**
  - Terramar（4）：1.5 TSI mHEV AT **39.990.000** · High 1.5 TSI mHEV AT **43.990.000** · VZ 2.0 TSI AT 4Drive **45.990.000** · VZ Tribe Edition **47.990.000**
  - Tavascan（2）：Adrenaline 82 kWh 286hp **50.990.000** · Extreme 82 kWh **53.990.000**
- **★ 口径**：配置器 `public_price_civa` = Precio Lista（含 IVA），不取 `precio_menos_bonos`；`Colores Mate` 是车漆加价版（同配置 +3.000.000），已剔除。
- **⚠ 配置器 vs 官网表**：Tavascan **Extreme** 不在 LMS 配置器（只有 Adrenaline），取自官网 Precios y Bonos 表并备注；其余 12 版以配置器为准。
- **年款**：无 MY → `官网无年款`。
- **燃油**：Leon 1.5 mHEV / Terramar 1.5 mHEV = MHEV；Leon/Formentor/Terramar 2.0 TSI（含 VZ/Tribe）= Gasoline；Formentor e-Hybrid = PHEV；Tavascan = BEV。
- **交付结果**：`CUPRA_CL_官网价_20261202.xlsx`，**13 条 / 5 车系**；$29.990.000–$53.990.000。
- **实测**：2026-12-02
- **来源**：`https://lms.cotizadoronline.cl/versions/2321gjhg12/20`；`https://lms.cotizadoronline.cl/wsleads/get/models/123456/20`；官网 5 个车型页
- **原文**：`"version":"2.0 TSI AT VZ","public_price_civa":"40490000"`；`"direct_bonus":"1500000"`；`"precio_menos_bonos":37990000`；`Precio Lista Sugerido $ 40.990.000`

### SEAT CL（`www.seat.cl/quiero-un-seat/lista-de-precios`：**官方 Lista de precios；2 车系 2 版本；取 Precio Lista Sugerido**）✅

- **可达性**：curl 200；`/quiero-un-seat/lista-de-precios`（2026-12-02）。
- **★ 版本/价**：Ibiza FR 1.0 TSI AT **23.990.000** · Nuevo Arona FR 1.0 TSI AT **24.990.000**。
- **年款**：无 MY → `官网无年款`。燃油均 Gasoline。
- **交付结果**：`SEAT_CL_官网价_20261202.xlsx`，**2 条 / 2 车系**。
- **实测**：2026-12-02
- **来源**：`https://www.seat.cl/quiero-un-seat/lista-de-precios`
- **原文**：`SEAT Ibiza* FR 1.0 TSI AT Precio Lista Sugerido $ 23.990.000`；`Nuevo SEAT Arona* FR 1.0 TSI AT Precio Lista Sugerido $ 24.990.000`

---

### Volvo CL（`www.volvocars.com/cl`：**Akamai 403 拦 curl/WebFetch；内建浏览器可开；8 车系 22 版本（level×Transmisión），全站不标价 → 22 条全 `官网无价格`**）⚠️ 无价格出表

- **可达性**：curl/WebFetch 均 403 `Access Denied`；Qoder 内建浏览器（`@qoder-space/in-app-browser`）可正常打开车型页（2026-12-02）。
- **★ 车型/版本（8 车系 22 版本）**：EX60 Plus/Ultra（2027）· EX90 Plus/Ultra（2025）· EX30 Core/Plus/Ultra（2026）· XC40 Core/Plus（2027，Mild Hybrid）· XC60 Core/Plus/Ultra/Polestar Engineered（2026，PHEV）· XC90 Core/Plus/Ultra（2026，PHEV）· EX40 Core/Plus/Ultra（2026）· EC40 Core/Plus/Ultra（2026）。
- **★ 无价证据**：8 个车型页 0 个 `$`/金额；购买 CTA 只有 `Obtener un presupuesto` / `Configura el tuyo`；首页逐字 `Consulta con tu ejecutivo por la disponibilidad de modelos y precios vigentes` → 22 条 MSRP 全 `官网无价格`，不采经销商/第三方价。
- **年款**：从车型页 `Año del modelo`/trims 前年份取：EX60 2027、EX90 2025、EX30 2026、XC40 2027、XC60 2026、XC90 2026、EX40 2026、EC40 2026。
- **燃油**：BEV 13 · PHEV 7 · MHEV 2。
- **★ 配置器动力核对（`/cl/build/<slug>/` 逐 level 点选后读 `Transmisión` fieldset）**：
  - EX30（`ex30-electric`，my=2026）：Core = `Single Motor`（EM-L）；Plus / Ultra = `Single Motor Extended Range`（EL-L）。
  - EX40 / EC40（`ex40-electric` / `ec40-electric`，2026）：Core / Plus = `Single Motor`；Ultra = `Twin Motor Performance`。
  - EX90（`ex90-electric`，2025）：Plus = `Twin Motor`；Ultra = `Twin Motor Performance`。
  - XC40（`xc40`，2027，ICE 等级）：Core / Plus 均 `B4 Mild Hybrid`。
  - XC60（`xc60-hybrid`，2026，4 个 level 含 Polestar Engineered）与 XC90（`xc90-hybrid`，2026，3 个 level）：全部 `T8 AWD Plug-in Hybrid`。
  - EX60（`ex60-electric`，2027）：build 页无 level 可选（跳转 `/cl/build/` 通用页，仅新闻订阅），无 `Transmisión` 数据，型号名不追加引擎后缀。
  - 所有 build 页价格字段为空；主表型号名按「车系 + level + Transmisión」拼接（EX60 除外）。
  - **读取注意**：`input[name=levels-section]` 点击后至少等 4s 再读 `legend=Transmisión` 所在 fieldset；直接读 `[data-testid=radio-card-title]` 或 `powertrain-stage-radio-group` 会间歇读到上一 level 的残值（EX90 Ultra 曾误读为 `Twin Motor`，实为 `Twin Motor Performance`）。
- **交付结果**：`Volvo_CL_官网价_20261202.xlsx`，**22 条 / 8 车系**；MSRP 全 `官网无价格`。
- **实测**：2026-12-02
- **来源**：`https://www.volvocars.com/cl/cars/{ex60-electric,ex90-electric,ex30-electric,xc40,xc60-hybrid,xc90-hybrid,ex40-electric,ec40-electric}/`；配置器 `https://www.volvocars.com/cl/build/{ex30-electric,ex40-electric,ec40-electric,ex60-electric,ex90-electric,xc40,xc60-hybrid,xc90-hybrid}/`
- **原文**：`Niveles de equipamiento`；`2026 /Año del modelo`；`Obtener un presupuesto`；`Consulta con tu ejecutivo por la disponibilidad de modelos y precios vigentes`

---

### Subaru CL（`www.subaru.cl`：**curl 首页通、车型页 TLS 时断；内建浏览器读版本卡；取 `Precio Lista`，不取 `Precio de campaña`**）✅

- **可达性**：首页 curl 200；`/vehiculos/<slug>/` 随后 curl exit 35 / Node fetch failed（TLS/SNI RST），Qoder 内建浏览器可稳定读取（2026-12-02）。
- **★ 车型/版本（9 车系 21 版本）**：Impreza 3 · Crosstrek 4 · Crosstrek Híbrido 1 · Forester 4 · Forester Strong Hybrid 2 · All New Outback 2 · WRX Sedán 2 · Evoltis 2 · All New Trailseeker 1。
- **价格口径**：版本卡同时给 `Precio de campaña` / `Precio Lista` / `Bono Directo` / `Bono Financiamiento`；**取 `Precio Lista`**（例 Impreza 2.0I AWD CVT：Lista 23.890.000，campaña 21.790.000 = Lista − 1.000.000 − 1.100.000）。首页 `Desde` 均为 campaña 价，不可当 MSRP。
- **年款**：Impreza 2026（`Impreza 2026`）、WRX Sedán 2026（`WRX sedán 2026`）、Evoltis 2026（`este auto o SUV 2026`）；其余仅 © 2026 → `官网无年款`。
- **燃油**：Gasoline 17 · HEV 3（Crosstrek Híbrido 1 + Forester Strong Hybrid 2）· BEV 1（Trailseeker）。
- **交付结果**：`Subaru_CL_官网价_20261202.xlsx`，**21 条 / 9 车系**；CLP 23.890.000–53.990.000。
- **实测**：2026-12-02
- **来源**：`https://www.subaru.cl/vehiculos/{all-new-impreza,all-new-crosstrek,all-new-crosstrek-hibrido,all-new-forester,all-new-forester-hibrido,all-new-outback,all-new-wrx-sedan,subaru-evoltis,all-new-trailseeker}/`
- **原文**：`Precio Lista $23.890.000`；`Precio de campaña $21.790.000`；`Bono Directo $1.000.000`；`Bono Financiamiento $1.100.000`；`2.5 HEV AWD CVT SPORT ES`；`100% eléctrico`

---

### KGM（原 SsangYong）CL（`ssangyong.cl` → `www.kgmauto.cl`：**WP 车型页内嵌 VersionsCarousel JSON；取 `priceReal`，不取 `priceLabel`；Musso 必须按 `modelLabel` 分 Large/Short**）✅

- **可达性**：`ssangyong.cl` 301 → `www.kgmauto.cl`；curl 200。版本数据在 `<VersionsCarousel data-props='{...}'>` 的 JSON（`items[]`）。
- **★ 车型/版本（8 个车型页 / 10 个车型标签，28 版本）**：New Tivoli 2 · Torres 3 · Actyon 3 · Rexton 5 · Torres Híbrido 1 · Actyon Híbrido 1 · **Musso Large 5 / Musso Short 3** · **New Musso Large 4 / New Musso Short 1**。
- **⚠ Musso 车身尺寸（2026-12-02 补）**：JSON 的 `title` 只写 `Musso Grand LX…`/`Musso GLX…`，真正的尺寸标签在 **`modelLabel` = `Musso Large` / `Musso Short`（New Musso 同）**；大型（Grand）与短轴是两套车身，必须分行标注，不能只写 `LX 2.2TD 6MT 2WD`。表内 model 列用 modelLabel，version 保留官方 `Grand …` 前缀。
- **价格口径**：`priceReal` = Precio lista（MSRP）；`priceLabel` = 扣 `priceBonusSantander` + `priceBonusBrand` 后的活动价（例 Tivoli 1.5T 6MT：Lista 18.990.000，label 15.990.000 = 18.99 − 1.0 − 2.0）。**取 priceReal**。
- **年款**：JSON 与页面无 MY/年份字段，仅页脚 © Copyright 2026 → 全部 `官网无年款`。
- **燃油**：Gasoline 8 · Diesel 18 · HEV 2（Torres/Actyon `HEV DLX 1.5T 2WD`）。
- **交付结果**：`KGM_CL_官网价_20261202.xlsx`，**28 条 / 10 个车型标签**；CLP 18.990.000–49.190.000。
- **实测**：2026-12-02
- **来源**：`https://www.kgmauto.cl/modelos/{tivoli,torres,actyon,rexton,torres-hibrido,actyon-hibrido,musso,new-musso}/`
- **原文**：`"price":"15990000","priceReal":"$ 18.990.000","priceBonusSantander":"$ 1.000.000","priceBonusBrand":"$ 2.000.000","priceLabel":"$ 15.990.000"`；`"title":"Musso Grand LX 2.2TD 6MT 2WD","version":"LX 2.2TD 6MT 2WD","modelLabel":"Musso Large"`；`© Copyright 2026 . Derechos reservados`

---

### Škoda CL（`www.skoda.cl`：**车系全集以 `cotizadoronline.cl/skoda` 配置器为准；价格取车型页 `Precio Lista`，不取 Bono 后价**）✅

- **可达性**：curl 200（单页 ~0.4–0.5 MB，groupcms）。配置器 `cotizadoronline.cl/skoda` 为 Vue 页，经 `src/php/api_bridge.php?url=lms.cotizadoronline.cl/wsleads/get/models/123456/6` 取车系全集（直接调 versions 接口会 `Permisos no Validos!`，需浏览器内点选）。
- **⚠ 车系全集坑（2026-12-02 复核）**：官网导航只链 7 车系，**配置器有 9 车系**——漏了 **Karoq**（`/karoq/karoq`）和 **Octavia vRS**（`/octaviaPI/informacion-general`）。车系全集必须先过配置器/车型选择器，再看官网导航。
- **★ 车型/版本（9 车系 11 版本）**：Fabia 1.0 TSI AT - Design 26.290.000 · Scala FL 1.5 TSI AT - Design 27.290.000 · New Octavia 1.5 MHEV AT - Design 31.690.000 · New Octavia 2.0 TFSI - RS 40.990.000 · Kamiq FL 1.5 TSI AT - Design 27.290.000 · Karoq 1.5 TSI AT - Selection 29.240.000 / 1.5 TSI AT - Design 36.240.000 · New Kodiaq 1.5 TSI MHEV - Selection 38.190.000 / 2.0 TSI 4x4 - Design 45.590.000 · Elroq 60 - Sportline 36.990.000 · Enyaq 85 - Design 43.990.000。
- **价格口径**：表头 `Lista de precios | Precio Lista* | Bono Directo* | Precio con Bono Directo* …`；取第 2 列 `Precio Lista`（`Precio con/final` 是扣 bono 后价）。配置器只给 `desde ... *`（含 bono），仅用于发现车系/版本，**不作价格**（例 vRS 配置器 36.490.000，价格表 Lista 40.990.000）。
- **年款**：无车辆 MY；页面只有 `Precios y Bonos válidos desde el 1 hasta el 31 de Diciembre de 2026`（活动期）→ 全部 `官网无年款`。
- **燃油**：Gasoline 6 · MHEV 2 · BEV 2。⚠ 配置器把 Octavia vRS 列成独立车系；其版本名 `Vrs 2.0 Tfsi`，价格表名 `New Octavia 2.0 TFSI - RS`，取价格表写法。
- **交付结果**：`Skoda_CL_官网价_20261202.xlsx`，**11 条 / 9 车系**；CLP 26.290.000–45.590.000。
- **实测**：2026-12-02
- **来源**：`https://www.skoda.cl/{fabia/fabia,scala/scalaFL,octavia/octavia,octaviaPI/informacion-general,kamiq/KamiqFL,karoq/karoq,kodiaq/Nuevo-kodiaq,elroq-sportline/elroq-Sportline,enyaq/enyaq}`；配置器 `https://www.cotizadoronline.cl/skoda/`
- **原文**：`Lista de precios | Precio Lista* | Bono Directo*`；`Karoq 1.5 TSI AT - Selection $29.240.000`；`New Octavia 2.0 TFSI - RS $40.990.000`；`New Kodiaq 1.5 TSI MHEV - Selection $38.190.000`；`Precios y Bonos válidos desde el 1 hasta el 31 de Diciembre de 2026`

---

### Shineray / SWM CL（`www.shineraychile.cl`：**官网 MODELOS/配置器只列 6 个商用车；SWM G03F/G05 仅存直达页，按下架标「是」**）✅

- **可达性**：curl 200；模型卡在首页 `/modelos/` 的 `<card-grid :version :price>`；逐版本价在 `/precios/` 页 `Versiones` 表。
- **⚠ 官网车在哪（2026-12-04 澄清）**：`MODELOS → /modelos` 与 `/cotizar` 配置器**只列 6 个商用车**（X30 / T30 / T32 / T50 / T52 / X30L EV）；**SWM G03F / G05 Pro 不在车型总览与配置器里**，只能从 sitemap/新闻页拿直达 URL（`/modelos/swm-g03f/precios/`、`/modelos/swm-g05/precios/`）。两页仍有官方价格与 `Cotizar` 链接，但按「官网总览已不列」标 `是否停销=是`，便于与在售车型区分。
- **★ 车型/版本（6 在售 + 2 下架 = 8 车型，10 版本）**：SWM G03F 1.5 MT Comfort E6E/E6B 均 13.390.000（停销）· SWM G05 Pro 2.0L Elite 14.990.000 / 1.5T DCT Elite 16.990.000（停销）· Shineray X30 1.5 5MT ELT E6C 12.126.100 · T30 Mini Truck CS 1.6 5MT ELT E6C 11.055.100 · T32 CD 1.6 5MT ELT E6C 12.245.100 · T50 CS 1.6 5MT STD E6C 12.840.100 · T52 CD 1.6 5MT STD E6C 14.030.100 · X30L EV **`官网无价格`**（车型页仅 Cotiza）。
- **价格口径**：版本表 `Precio lista | Bono directo | Bono financiamiento Amicar | Precio con financiamiento Amicar`；取 `Precio lista`（例 X30 lista 12.126.100 vs 融资后 6.990.000）。
- **⚠ 坑**：X30L EV 的 `/precios/` 页错误复用 T30 表格（显示 T30 数据），**不可用**；其 EV 车型页只有 `Cotiza aquí`。
- **年款**：无 MY；仅 © GRUPO Grupo Shineray 2026 与促销有效期 28 de febrero 2026 → 全部 `官网无年款`。
- **燃油**：Gasoline 9 · BEV 1（X30L EV）。
- **交付结果**：`Shineray_CL_官网价_20261202.xlsx`，**10 条 / 8 车型（2 个停销）**；CLP 11.055.100–16.990.000（X30L EV 无价）。
- **实测**：2026-12-02（车系可见性 2026-12-04 复核）
- **来源**：`https://www.shineraychile.cl/modelos/`（仅 6 商用车）；`.../modelos/vehiculos-comerciales/{shineray-x30,shineray-t30,shineray-t32,shineray-t50,shineray-t52}-con-a-c/precios/`；`.../modelos/vehiculos-comerciales/shineray-x30l-ev/`；下架直达页 `.../modelos/swm-g03f/precios/`、`.../modelos/swm-g05/precios/`
- **原文**：`Version Precio lista Bono directo Bono financiamiento Amicar`；`X30 1.5 5MT ELT E6C $12.126.100`；`SWM G05 Pro 1.5T DCT Elite $16.990.000`；`Furgón Shineray X30L EV … Cotiza aquí`

---

### GWM CL（`www.gwm.cl`：**与 Changan/Subaru 同款 Inchcape `passenger-vehicles` 组件；16 车系 50 版本；取 `Precio lista`（含 IVA），不取 `Precio desde`**）✅

- **可达性**：curl 200；`/es/sitemap.xml` 恰 16 个 `/vehiculo/` 车型页（与首页卡片一致）。
- **价格口径**：版本块 `Precio desde | Precio lista | Bono marca | Bono financiamiento`；块内金额**已含 IVA**（首页 `Desde $X + IVA` 是未税口径，例 P500 首页 47.990.000 + IVA ↔ 块内 Precio lista 57.108.100 = ×1.19）。取 **`Precio lista` 含税值**。
- **⚠ 官网两处价格拼写错误（已按 `desde + bono marca + bono financiamiento` 还原）**：H7 MAX PHEV `$34.1900.000` → **34.190.000**；H7 `4x2 DELUXE HÍBRIDA` `$31.6900.000` → **31.690.000**。
- **★ 车型/版本（16 车系 50 版本）**：POER P500 1 · Poer Plus 5 · Poer Mecánica 4 · Wingle 7 4 · H7 MAX 2 · H7 3 · H6 GT 2 · H6 6 · Jolion Híbrido 2 · Jolion Max 3 · Jolion Pro 4 · Jolion 4 · Tank 500 1 · Tank 300 1 · ORA 5 6 · ORA 03 2。
- **年款**：仅促销有效期 `1 al 31 de Diciembre de 2026` → 全部 `官网无年款`。
- **燃油**：Gasoline 22 · Diesel 11 · HEV 9 · PHEV 4 · BEV 4。
- **交付结果**：`GWM_CL_官网价_20261204.xlsx`，**50 条 / 16 车系**；CLP 17.600.100–57.108.100。
- **实测**：2026-12-04
- **来源**：`https://www.gwm.cl/es/sitemap.xml` 与 `/vehiculo/{poer,haval,tank,ora}/…/`
- **原文**：`Precio desde $46.398.100 Precio lista $57.108.100 Precio incluye Bono marca $8.330.000 Precio incluye Bono financiamiento $2.380.000`；`Precios y bonos válidos desde el 1 al 31 de Diciembre de 2026`

---

### Changan CL（`www.changan.cl`：**TLS 仅内建浏览器可开；Changan/Deepal/Avatr 20 车型页 / 22 车型名 / 47 版本；取 `Precio Lista`，不取 `Precio desde`**）✅

- **可达性**：curl/Node fetch 均 TLS fail（SNI 级），Qoder 内建浏览器可读；`sitemap.xml` 恰 20 个 `/vehiculo/` 页，与首页三品牌标签一致（Changan 15 / Deepal 3 / Avatr 2）。
- **价格口径**：版本块 `Precio desde | Precio Lista | Bono Directo | Bono Amicar`；取 **`Precio Lista`**（含 IVA；`Precio desde` 是扣两个 bono 后价）。全部 49 条已核对 `Lista = desde + Bono Directo + Bono Amicar`。
- **★ 车型/版本（20 车型页 / 22 车型名 / 49 版本）**：CS75 Plus 2 · Alsvin Plus 3 · CS35 Max 4 · New CS55 Plus 3 · 商用车 4（Star Truck Pickup 2 / Honor S / Cargo Box）· Lumin 1 · Eado Plus iDD 2 · UNI-K 2 · UNI-T 1 · X7 Plus 4 · CS55 Plus iDD 2 · Hunter 4 · Hunter REEV 2 · CS15 Plus 4 · **Alsvin 3（Comfort MT 10.490.000 / Luxury MT 10.890.000 / Elite AT 12.690.000）** · Deepal S05 2 · S07 2 · G318 1 · AVATR 07 2 · AVATR 11 1。
- **⚠ 版本全集闸（2026-12-04 复核）**：逐页比对 `button.passenger-vehicles__tab` 数 = `.passenger-vehicles__footer` 数。此前 Alsvin 只抓到 1 个 footer（Luxury MT），实际 3 个版本，已补 Comfort MT / Elite AT。其余 19 页 tab/footer 数一致。
- **年款**：页面 `<title>` 明确 `CS75 Plus 2026: SUV Familiar Espacioso de Changan` → **CS75 Plus 2026**（2026-12-04 按用户指出修正，标题年款属车辆年款）。其余车型标题无年款；`CS55 Plus iDD … Más Vendido 2026` 是奖项年、`5 diciembre 2026` 是活动期、版权年排除 → 其余 `官网无年款`。
- **燃油**：Gasoline 30 · PHEV 4 · Diesel 4 · REEV 7 · BEV 4。
- **交付结果**：`Changan_CL_官网价_20261204.xlsx`，**49 条 / 22 车型名**；CLP 10.490.000–66.990.000。
- **实测**：2026-12-04
- **来源**：`https://www.changan.cl/sitemap.xml`；`/vehiculo/{cs75-plus,alsvin-plus,cs35-max,cs55-plus,vehiculos-comerciales,lumin,eado-plus-idd,uni-k,uni-t,x7-plus,cs55-plus-idd,new-hunter,new-hunter-reev,new-cs15-plus,alsvin,deepal/s05,deepal/s07,deepal/g318,avatr/avatr-07,avatr/avatr-11}/`
- **原文**：`Precio desde $19.990.000 Precio Lista: $22.990.000 Bono Directo: $1.600.000 Bono Amicar: $1.400.000`；`S05 EV … 100% EV`；`G318 REEV`；`AVATR 11 … LUXURY EV`

---

### Dongfeng CL（`dongfeng.cl`：**Tattersall 经销商站；DF212 4 个版本；价格标 `+ IVA`（未税）**）✅

- **可达性**：curl 200；首页与 `/comparador` 同源，4 个 DF212 版本全在首页卡片；`/producto/*` 与 `/categoria/*` 均回落到首页（SPA/伪路由），不另给价格。
- **★ 车型/版本（1 车型 4 版本）**：DF212 PLUS Cabina simple **10.090.000** · DF212 Cabina Doble **9.290.000** · DF212 PLUS Cabina Doble **10.690.000** · NUEVO DF212 PLUS Diesel Cabina simple **13.390.000**。
- **价格口径**：官网逐卡标 `+ IVA`，为**未税价**（与 GWM/Changan 含税口径不同，横比需 ×1.19）；表内保留官网原值并在此注明。
- **燃油**：Diesel 1（`Línea Diesel` 明确）；其余 3 个按官网“非柴油线”归 Gasoline（官网未逐字写 Gasolina）。
- **年款**：无 MY/年份字段 → `官网无年款`。
- **交付结果**：`Dongfeng_CL_官网价_20261204.xlsx`，**4 条 / 1 车型**；CLP 9.290.000–13.390.000（未税）。
- **实测**：2026-12-04
- **来源**：`https://dongfeng.cl/`；`https://dongfeng.cl/comparador`
- **原文**：`DF212 PLUS Cabina simple $10.090.000 + IVA`；`DF212 Cabina Doble $9.290.000 + IVA`；`NUEVO DF212 PLUS Diesel Cabina simple $13.390.000 + IVA`

---

### Chevrolet CL（`www.chevrolet.cl`：**TLS 仅内建浏览器可开；26 车型 53 版本；乘用车 `Desde` 含税，皮卡/卡车 `+ IVA` 未税**）✅

- **可达性**：curl/Node fetch 均 TLS fail（SNI 级）；Qoder 内建浏览器可读。车型全集用 `sitemap.xml` + 首页导航交叉核对。
- **⚠ 卡车页要展开（2026-12-04 复核）**：`/camiones` 索引每个车系只给 1 个起价，但车型页（nkr/npr/nqr/nps/frr/fvr/fvz）各有 1–4 个版本，实际 **7 车系 18 版本**（例 NPR 718/818/818 AMT/818 DC）。只抓索引会漏 11 条。
- **⚠ 旧页**：`/autos-electricos/2024-equinox-ev` 是 2024 旧页、价格 `$41.290.000` 注明 `Válido hasta el 31 de julio de 2026`（已过期），当前在售为 Equinox EV `$39.990.000`，旧页**不入表**。
- **价格口径**：乘用车/SUV `DESDE / Desde`（含税，脚注 `Precios válidos desde 01/11/2026 hasta 30/11/2026`，无 bono）；Silverado / Colorado / Montana / N400 / Camiones 标 `+ IVA`（未税，横比需 ×1.19）。**2026-12-04 复采：官网仍挂 11 月价（30/11 截止），未发布 12 月价；数值与 12-04 早间一致。**
- **★ 车型/版本（26 车型 54 版本）**：Captiva PHEV 1 · Captiva EV 1 · Blazer RS EV 1 · Equinox EV 1 · Spark EUV 1 · **Traverse 2（Z71 $53.990.000 / Midnight $49.990.000）** · Suburban 1（Suburban Z71）· Tahoe 1（Tahoe Z71）· Onix 1 · Onix Sedán 1 · N400 Max 1 · Groove 3 · Silverado 3 · Captiva XL 2 · Tracker 2 · Colorado 5 · Montana 3 · Sail Hatchback 3 · Sail Sedán 3 · 卡车 7 车系 18 版本（NKR 2 / NPR 4 / NQR 1 / NPS 1 / FRR 4 / FVR 4 / FVZ 2）。
- **⚠ 型号名不是车系名（2026-12-04 修正）**：Tahoe / Suburban / Traverse 页面有 trim 标签 `Z71` / `Suburban Z71` / `Traverse Midnight`；型号列必须写 `Tahoe Z71`、`Suburban Z71`、`Traverse Z71`、`Traverse Midnight`，不能写 `Tahoe/Tahoe`。Traverse 起初只抓到页首 min 价（Midnight 49.990.000），漏了 Z71 53.990.000，已补。单配置车型按页面 `Exterior Interior` 选择器标签写型号：Captiva PHEV=`PHEV`、Captiva EV=`EV`、Blazer RS EV=`RS EV`、Equinox EV=`EV`、Spark EUV=`EUV`、N400 Max=`MAX`。
- **年款（2026-12-04 复核）**：配置器明确 `2026 Captiva EV` / `2026 Captiva Híbrida` → 这两款为 **2026**（配置器优先于手册“2025 至今”）。页面明确：Tracker 2026 · Spark EUV 2026 · Tahoe 2025 · Suburban 2025 · 卡车 2026。官网价格页无年款、按官方手册补：Equinox EV 2025 · Blazer RS EV 2026 · Groove 2026 · Captiva XL 2026 · Traverse 2026 · Colorado 2026 · Silverado 2026 · Montana 2027 · Onix 2027 · Onix Sedán 2027（Onix Plus 2027）。冲突保留页面值：Tracker（另有 MY2027 手册）、Tahoe/Suburban（另有 2026 手册），现售页分别写 2026/2025，本表不覆盖。Sail Sedán/Hatchback、N400 无明确车辆年款 → `官网无年款`。
- **燃油**：Gasoline 23 · Diesel 26（Silverado 3 + Colorado 5 + 卡车 18）· BEV 4 · PHEV 1。
- **交付结果**：`Chevrolet_CL_官网价_20261204.xlsx`（唯一最终版），**54 条 / 26 车型**；CLP 9.490.000–86.790.000。
- **实测**：2026-12-04
- **来源**：`https://www.chevrolet.cl/sitemap.xml`；`/autos/*`、`/suvs/*`、`/pickups/*`、`/vans/n400-van`、`/autos-electricos/*`、`/autos-hibridos/captiva-phev`、`/camiones/{nkr,npr,nqr,nps,frr,fvr,fvz}-camion`
- **原文**：`Tracker 2026`；`Tracker Premier Desde: $ 19.990.000 *`；`NKR 615 Desde: $ 30.750.000 + IVA *`；`Precios válidos desde 01/11/2026 hasta 30/11/2026`

---

### Citroën CL（`www.citroen.cl`：**Stellantis；cotiza 页同时给 `Precio de lista` 与 `Precio promocional`，取 Lista；10 车型 22 版本**）✅

- **可达性**：curl/Node fetch TLS fail；Qoder 内建浏览器可读。车型全集用 `sitemap.xml`：pasajeros 6（C3/C4/Basalt/C3 Aircross/C5 Aircross/Berlingo Multispace）+ utilitarios 4（Berlingo/Jumpy/Jumper/Spacetourer）。
- **价格口径**：每车型 `/cotiza.html` 的 Vue 页给 `Precio promocional` / `Precio de lista` / `Bono`；**取 `Precio de lista`**（例 C3 Live Pack：lista 12.890.000 vs promo 10.190.000，Bono 2.700.000）。**配置器 `configura.html` 与 cotiza 冲突时以配置器为准**。
- **⚠ Basalt 版本（2026-12-04 修正）**：`/basalt/cotiza.html` 仍挂旧款 `FEEL PACK GASOLINA 96HP MT`（lista 17.090.000），但车型页 `CONOCE LA VERSIÓN DISPONIBLE` 与配置器第 1 步都只有 **`SHINE GASOLINA 125HP AT`，Precio de Lista 15.690.000** → 表内用 Shine，不采 cotiza 旧页 Feel Pack。
- **⚠ 版本全集坑（2026-12-04 复核）**：`OTRAS VERSIONES` 下拉必须**取全部 li、不按关键词过滤**，且切换后轮询 `[data-testid=version-name]` 等名称变化再读价（Vue 渲染有延迟，先点后读会读到上一个版本）。此前按 `MT/AT/Gasolina` 过滤漏了 `Plus XL Diesel 130HP A8` 等，且 Jumper/Spacetourer 漏版本。
- **★ 车型/版本（10 车型 22 版本）**：C3 3 · C4 2 · **Basalt 1（SHINE GASOLINA 125HP AT 15.690.000）** · **C3 Aircross 3** · C5 Aircross 2 · **Berlingo Multispace 3**（Plus XL 130HP A8 25.090.000 / Plus XL 100HP M6 23.090.000 / Plus XL5 100HP M6 22.590.000）· Berlingo 2 · Jumpy 1 · **Jumper 3**（L2H2 30.790.000 / L3H2 31.890.000 / L4H2 32.890.000）· **Spacetourer 2**（8P 30.790.000 / 9P 30.890.000）。
- **年款**：无车辆 MY，仅促销期 `01–31 diciembre 2026` 与版权年 → 全部 `官网无年款`。
- **燃油**：Gasoline 9 · MHEV 2（C4 `tecnología híbrida 48V`）· Diesel 11（Berlingo Multispace 3、Berlingo 2、Jumpy 1、Jumper 3、Spacetourer 2）。
- **交付结果**：`Citroen_CL_官网价_20261204_v2.xlsx`（主文件被 Excel 占用，改出 v2），**22 条 / 10 车型**；CLP 12.890.000–33.490.000。
- **实测**：2026-12-04
- **来源**：`https://www.citroen.cl/sitemap.xml`；`/modelos/pasajeros/{c3,c4,basalt,c3-aircross,c5-aircross,berlingo-multispace}/cotiza.html`；`/modelos/utilitarios/{berlingo,jumpy,jumper,spacetourer}/cotiza.html`
- **原文**：`PRECIO PROMOCIONAL $10.190.000 / PRECIO DE LISTA $12.890.000 / BONO $2.700.000`；`tecnología híbrida 48V`；`PLUS XL DIESEL 100HP M6 ... $23.090.000`；`L4H2 DIESEL 140HP MT ... $32.890.000`；`9P DIESEL 180HP AT ... $30.890.000`
