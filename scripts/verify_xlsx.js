#!/usr/bin/env node
/*
交付前回读校验：直接读成品 XLSX，核对结构 + 与源数据逐行比对。
用法:
  node verify_xlsx.js <xlsx> [rows.json] [--basis year_basis.json] [--money <模式>] [--date YYYYMMDD] [--skip-sheet2]
  不给 rows.json 时只做结构校验（适合检查别人/COM 生成的表）
退出码: 0 全过 / 1 有错误

⚠ 独立性原则（2026-12-08）：
  本文件**只**从 write_xlsx.js 引入纯常量 YEAR_OK / MONEY_MODES，
  价格解析、价格形态、燃油期望全部在这里另写一套。
  原因：如果校验器直接用生成器的 fmtPrice / fuelClass 算期望值，
  它验证的只是「生成器写进去的 == 生成器算出来的」，两边同时错时闸门必然全绿
  （实测：价格列把「未核实（仅 Retail 27,155）」写成 27,155、显式 fuel 被版本名覆盖成 PHEV，
  旧版校验器都报 PASS）。两套实现不一致时以本文件为准并人工复核。
*/
const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');
const { YEAR_OK, MONEY_MODES } = require('./write_xlsx');

const HEADER = ['品牌', '官网车型名称', '官网型号名称', '年款', '官网MSRP', '是否停销', '数据日期', '燃油分类'];
const H2 = ['品牌', '官网车型名称', '年款', '覆盖型号数', '年款依据（判定过程）', '官网原文（逐字）', '来源位置'];
const FUELS = ['Gasoline', 'Diesel', 'MHEV', 'HEV', 'PHEV', 'REEV', 'BEV', 'FCV', 'LPG', 'CNG', 'Dual Fuel', '未标注'];
const MARKS = ['官网无价格', '未核实'];
const MODES = [...MONEY_MODES].join('|');
// 各模式在单元格里的**文本形态**（marks 除外），独立于生成器的格式化实现
const SHAPE = {
  euro: /^\d{1,3}(\.\d{3})*,\d{2}$/,
  comma: /^\d{1,3}(,\d{3})*$/,
  comma2: /^\d{1,3}(,\d{3})*\.\d{2}$/,
  lakh: /^(?:\d{1,2}(?:,\d{2})*,\d{3}|\d{1,3})$/,
  space: /^\d{1,3}( \d{3})*$/,
  dot: /^\d{1,3}(\.\d{3})*$/,
};

const argv = process.argv.slice(2);
const opts = {}, pos = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a.startsWith('--')) { const v = (i + 1 < argv.length && !argv[i + 1].startsWith('--')) ? argv[++i] : true; opts[a.slice(2)] = v; }
  else pos.push(a);
}
const xlsxPath = pos[0];
const rowsPath = pos[1] || null;
const basisPath = opts.basis || null;
const money = opts.money || null;
const wantDate = opts.date || null;
const skipSheet2 = !!opts['skip-sheet2'];
if (money && !MONEY_MODES.has(money)) { console.error('[FAIL] --money 不支持: ' + money + '（可选 ' + MODES + '）'); process.exit(1); }
if (!xlsxPath) { console.error('用法: node verify_xlsx.js <xlsx> [rows.json] [--basis b.json] [--money ' + MODES + '] [--date YYYYMMDD] [--skip-sheet2]'); process.exit(1); }

const errs = [], warns = [];
const add = (m) => errs.push(m);
const cellText = c => {
  const v = c.value;
  if (v === null || v === undefined) return '';
  if (typeof v === 'object') {
    if (v.richText) return v.richText.map(x => x.text).join('');
    if (v.text) return String(v.text);
    if (v.result !== undefined) return String(v.result);
    if (v.hyperlink) return String(v.text || v.hyperlink);
  }
  return String(v);
};
const autoRange = ws => {
  const a = ws.autoFilter;
  if (!a) return null;
  if (typeof a === 'string') return a;
  const f = a.from, t = a.to;
  if (!f || !t) return null;
  const L = n => String.fromCharCode(64 + n);
  return `${L(f.column)}${f.row}:${L(t.column)}${t.row}`;
};

// ===== 独立实现：价格文本 → 数值 =====
function parseMoney(s) {
  const t = String(s).trim();
  if (MARKS.includes(t)) return { mark: t };
  if (!/^[\d.,\s]+$/.test(t)) return { err: '含非数字字符' };
  const d = t.replace(/\s+/g, '');
  const hasC = d.includes(','), hasD = d.includes('.');
  let norm;
  if (hasC && hasD) norm = d.lastIndexOf(',') > d.lastIndexOf('.') ? d.replace(/\./g, '').replace(',', '.') : d.replace(/,/g, '');
  else if (hasC) norm = (/^\d{1,3}(,\d{3})+$/.test(d) || /^\d{1,2}(,\d{2})+,\d{3}$/.test(d)) ? d.replace(/,/g, '') : d.replace(',', '.');
  else if (hasD) norm = /^\d{1,3}(\.\d{3})+$/.test(d) ? d.replace(/\./g, '') : d;
  else norm = d;
  const n = Number(norm);
  if (!Number.isFinite(n)) return { err: '无法解析为数字' };
  return { num: n };
}

// ===== 独立实现：燃油期望（规则同 SKILL.md 对照表，实现不与生成器共用） =====
const FUEL_DIRECT = {
  gasoline: 'Gasoline', petrol: 'Gasoline', benzine: 'Gasoline', essence: 'Gasoline', gas: 'Gasoline', 汽油: 'Gasoline',
  diesel: 'Diesel', 柴油: 'Diesel',
  mhev: 'MHEV', 'mild hybrid': 'MHEV', 轻混: 'MHEV',
  hev: 'HEV', hybrid: 'HEV', hybride: 'HEV', híbrido: 'HEV', 非插电式混合动力: 'HEV',
  phev: 'PHEV', 'plug-in hybrid': 'PHEV', 'plug in hybrid': 'PHEV', 插电式混合动力: 'PHEV',
  reev: 'REEV', erev: 'REEV', 'range extender': 'REEV', 增成型电动: 'REEV',
  bev: 'BEV', electric: 'BEV', elektrisch: 'BEV', ev: 'BEV', 纯电: 'BEV',
  fcv: 'FCV', hydrogen: 'FCV', 'fuel cell': 'FCV', 燃料电池: 'FCV',
  // CNG 与 LPG 是两种燃料，不互相折叠（印度纯 CNG 车型不能写成 LPG）
  cng: 'CNG', 压缩天然气: 'CNG',
  lpg: 'LPG', 液化石油气: 'LPG',
  'dual fuel': 'Dual Fuel', 'bi-fuel': 'Dual Fuel', 双燃料: 'Dual Fuel',
};
function inferFuel(text) {
  const s = String(text || '');
  if (!s.trim()) return null;
  if (/dual[\s-]?fuel|bi[\s-]?fuel|双燃料/i.test(s)) return 'Dual Fuel';
  if (/plug[\s-]?in|\bphev\b|rechargeable|插电/i.test(s) || /\biV\b/.test(s) || /\bTSI\s+IV\b/i.test(s)) return 'PHEV';
  if (/range[\s-]?extender|\breev\b|\berev\b|增程/i.test(s)) return 'REEV';
  if (/\bm-?hev\b|\bmild\b|\b48\s?v\b|微混|轻混/i.test(s)) return 'MHEV';
  if (/hybrid|hybride|híbrido|\bhev\b/i.test(s)) return 'HEV';
  if (/\bbev\b|electric|elektrisch|纯电/i.test(s)) return 'BEV';
  if (/hydrogen|fuel[\s-]?cell|燃料电池/i.test(s)) return 'FCV';
  if (/\bcng\b|压缩天然气/i.test(s)) return 'CNG';
  if (/\blpg\b|液化石油气/i.test(s)) return 'LPG';
  if (/diesel|柴油/i.test(s)) return 'Diesel';
  if (/petrol|benzine|gasoline|essence|汽油/i.test(s)) return 'Gasoline';
  return null;
}
const BASE_FUEL = new Set(['Gasoline', 'Diesel']);
function expectedFuel(r) {
  const raw = r.fuel ? String(r.fuel).trim() : '';
  const ex = raw ? (FUEL_DIRECT[raw.toLowerCase()] || inferFuel(raw) || (raw === '未标注' ? '未标注' : null)) : null;
  const fromVer = inferFuel(r.version);
  if (ex && ex !== '未标注' && !BASE_FUEL.has(ex)) {
    if (ex === 'HEV' && fromVer && ['PHEV', 'REEV', 'MHEV'].includes(fromVer)) return fromVer;
    return ex;
  }
  if (fromVer && !BASE_FUEL.has(fromVer)) return fromVer;
  return ex || fromVer || '未标注';
}
const yearOf = r => String(r.year || '官网无年款').trim();

(async () => {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(xlsxPath);
  const ws = wb.getWorksheet('官网价');
  if (!ws) { console.log('[FAIL] 找不到「官网价」工作表，实际: ' + wb.worksheets.map(w => w.name).join(', ')); process.exit(1); }
  if (!skipSheet2 && wb.worksheets.length !== 2) add(`工作表数 ${wb.worksheets.length} ≠ 2（应为 官网价 + 年款依据）`);
  const ws2 = skipSheet2 ? null : wb.getWorksheet('年款依据');
  if (!skipSheet2 && !ws2) add('缺「年款依据」副表');

  // ===== 结构 =====
  const last = ws.lastRow ? ws.lastRow.number : 0;
  const cols = ws.columnCount || 0;
  for (let c = 1; c <= 8; c++) {
    const got = cellText(ws.getCell(1, c)).trim();
    if (got !== HEADER[c - 1]) add(`表头第${c}列: "${got}" ≠ "${HEADER[c - 1]}"`);
  }
  if (cols !== 8) add(`列数 ${cols} ≠ 8`);
  const dataRows = last - 1;
  if (dataRows < 1) add('主表没有数据行');

  let frozen = false, af = null;
  const views = ws.views || [];
  if (views.some(v => v.state === 'frozen' && (v.ySplit || 0) >= 1)) frozen = true;
  if (!frozen) add('首行未冻结');
  af = autoRange(ws);
  const wantAf = `A1:H${last}`;
  if (!af) add('未设置自动筛选');
  else if (af !== wantAf) add(`筛选范围 ${af} ≠ ${wantAf}`);

  // 隐藏行硬闸（2026-12-08）：隐藏行仍会被 pandas / openpyxl 读出来，
  // 历史成品里出现过「把只有品牌+燃油的残缺行藏起来」的情况（Mercedes-Benz_UK 403 行里 369 行是隐藏空行），
  // 肉眼看着正常、程序读出来是垃圾。交付前必须删掉隐藏行，不能只隐藏。
  // 放在逐行检查**之前**报错：否则它会排在几百条「列为空」后面，被下面的 30 条打印上限截掉。
  const hiddenMain = [];
  for (let r = 2; r <= last; r++) if (ws.getRow(r).hidden) hiddenMain.push(r);
  if (hiddenMain.length) {
    const shown = hiddenMain.slice(0, 12).join('/') + (hiddenMain.length > 12 ? ' …' : '');
    add(`主表有 ${hiddenMain.length} 行被隐藏（第 ${shown} 行）——隐藏行仍会被 pandas/openpyxl 读出，交付前必须删除而不是隐藏`);
  }

  const mainRows = [];
  for (let r = 2; r <= last; r++) {
    const e = ws.getCell(r, 5);
    if (e.numFmt !== '@') add(`第${r}行 E 列格式 ${JSON.stringify(e.numFmt)} ≠ "@"`);
    const price = cellText(e).trim();
    if (!price) add(`第${r}行 MSRP 为空`);
    else if (!MARKS.includes(price)) {
      if (/[€$£฿¥]/.test(price)) add(`第${r}行 MSRP 含货币符号: ${price}`);
      else {
        const p = parseMoney(price);
        if (p.err) add(`第${r}行 MSRP 不是纯数字文本（${p.err}）: ${price}`);
        else if (money && !SHAPE[money].test(price)) add(`第${r}行 MSRP 不符合 --money ${money} 的写法: ${price}`);
      }
    }
    for (let c = 1; c <= 3; c++) if (!cellText(ws.getCell(r, c)).trim()) add(`第${r}行 第${c}列「${HEADER[c - 1]}」为空`);
    const fuel = cellText(ws.getCell(r, 8)).trim();
    if (!FUELS.includes(fuel)) add(`第${r}行 燃油分类取值非法: ${fuel}`);
    const d = cellText(ws.getCell(r, 7)).trim();
    if (!/^\d{8}$/.test(d)) add(`第${r}行 数据日期不是 YYYYMMDD 文本: ${d}`);
    else if (wantDate && d !== wantDate) add(`第${r}行 数据日期 ${d} ≠ ${wantDate}`);
    const year = cellText(ws.getCell(r, 4)).trim();
    if (!YEAR_OK.test(year)) add(`第${r}行 年款取值非法: "${year}"（只允许单一模型年，可带小数或 MY 前后缀；双年份须取模型年）`);
    mainRows.push({ r, brand: cellText(ws.getCell(r, 1)).trim(), model: cellText(ws.getCell(r, 2)).trim(), version: cellText(ws.getCell(r, 3)).trim(), year, date: d });
  }

  // 数据日期：全表一致，且与文件名日期一致
  const dates = new Set(mainRows.map(m => m.date).filter(Boolean));
  if (dates.size > 1) add('数据日期不统一，出现: ' + [...dates].join(' / '));
  const fnDate = /_(\d{8})(?:_v\d+)?\.xlsx$/i.exec(path.basename(xlsxPath));
  if (fnDate && dates.size === 1 && !dates.has(fnDate[1])) add(`数据日期 ${[...dates][0]} ≠ 文件名日期 ${fnDate[1]}`);
  const years = new Set(mainRows.map(m => m.year).filter(y => y && y !== '官网无年款').map(y => (/^MY/.test(y) ? 'MY' : 'plain')));
  if (years.size > 1) warns.push('年款风格混用（同表既有 2026 又有 MY2026），建议统一');

  // 重复型号行：品牌+车型+型号名+年款 必须唯一（同名跨年款可并存；同年款同名不同价应加后缀）
  const keyRows = new Map();
  for (const m of mainRows) {
    const k = m.brand + '|' + m.model + '|' + m.version + '|' + m.year;
    if (!keyRows.has(k)) keyRows.set(k, []);
    keyRows.get(k).push(m.r);
  }
  for (const [k, rs] of keyRows) if (rs.length > 1) add('重复型号行: ' + k + '（第 ' + rs.join('/') + ' 行）');

  // ===== 与源数据比对 =====
  if (rowsPath) {
    const rows = JSON.parse(fs.readFileSync(rowsPath, 'utf8').replace(/^\uFEFF/, ''));
    if (rows.length !== dataRows) add(`行数 ${dataRows} ≠ 源 ${rows.length}`);
    const n = Math.min(rows.length, dataRows);
    for (let i = 0; i < n; i++) {
      const r = rows[i], R = i + 2;
      const exp = [
        r.brand ?? '', r.model ?? '', r.version ?? '', yearOf(r),
        null,
        r.discontinued || '否',
        wantDate || cellText(ws.getCell(R, 7)).trim(),
        expectedFuel(r),
      ];
      for (let c = 1; c <= 8; c++) {
        if (c === 5) continue;
        const got = cellText(ws.getCell(R, c)).trim();
        if (got !== String(exp[c - 1])) add(`第${R}行第${c}列: "${got}" ≠ "${exp[c - 1]}"`);
      }
      const gotP = cellText(ws.getCell(R, 5)).trim();
      const g = parseMoney(gotP), s = parseMoney(r.price === undefined || r.price === null ? '' : r.price);
      if (g.err) add(`第${R}行 MSRP 无法解析: "${gotP}"（${g.err}）`);
      else if (s.err) add(`第${R}行 源数据 price 无法解析: "${r.price}"（${s.err}）`);
      else if (g.mark && s.mark) { if (g.mark !== s.mark) add(`第${R}行 MSRP: "${gotP}" ≠ "${s.mark}"`); }
      else if (g.mark || s.mark) add(`第${R}行 MSRP: "${gotP}" ≠ 源 "${r.price}"（一方是标记、一方是数字）`);
      else if (Math.abs(g.num - s.num) > 0.005) add(`第${R}行 MSRP 数值不符: ${gotP} vs ${r.price}`);
    }
  } else warns.push('未给 rows.json：只做了结构校验，未与源数据逐行比对');

  // ===== 副表 =====
  if (ws2) {
    for (let c = 1; c <= 7; c++) {
      const got = cellText(ws2.getCell(1, c)).trim();
      if (got !== H2[c - 1]) add(`副表表头第${c}列: "${got}" ≠ "${H2[c - 1]}"`);
    }
    if ((ws2.columnCount || 0) !== 7) add(`副表列数 ${ws2.columnCount} ≠ 7`);
    const l2 = ws2.lastRow ? ws2.lastRow.number : 0;
    const hiddenSub = [];
    for (let r = 2; r <= l2; r++) if (ws2.getRow(r).hidden) hiddenSub.push(r);
    if (hiddenSub.length) add(`副表有 ${hiddenSub.length} 行被隐藏（第 ${hiddenSub.slice(0, 12).join('/')}${hiddenSub.length > 12 ? ' …' : ''} 行）——年款依据不得靠隐藏行凑数`);
    let sum = 0;
    for (let r = 2; r <= l2; r++) {
      const n = Number(cellText(ws2.getCell(r, 4)));
      if (!Number.isFinite(n)) add(`副表第${r}行 覆盖型号数不是数字`);
      else sum += n;
      if (!cellText(ws2.getCell(r, 6)).trim()) add(`副表第${r}行 缺「官网原文（逐字）」`);
      if (!cellText(ws2.getCell(r, 7)).trim()) add(`副表第${r}行 缺「来源位置」`);
      const y2 = cellText(ws2.getCell(r, 3)).trim();
      if (!YEAR_OK.test(y2)) add(`副表第${r}行 年款取值非法: "${y2}"（不得含 /，双年份放「官网原文」）`);
    }
    const groupYears = new Map();
    for (let r = 2; r <= l2; r++) {
      const k = cellText(ws2.getCell(r, 1)).trim() + '|' + cellText(ws2.getCell(r, 2)).trim();
      if (!groupYears.has(k)) groupYears.set(k, new Set());
      groupYears.get(k).add(cellText(ws2.getCell(r, 3)).trim());
    }
    for (const m of mainRows) {
      const set = groupYears.get(m.brand + '|' + m.model);
      if (set && !set.has(m.year)) add('第' + m.r + '行 年款 ' + m.year + ' 与副表分组年款 [' + [...set].join('/') + '] 不一致');
    }
    if (sum !== dataRows) add(`副表覆盖型号数合计 ${sum} ≠ 主表行数 ${dataRows}`);
    if (basisPath) {
      const basis = JSON.parse(fs.readFileSync(basisPath, 'utf8').replace(/^\uFEFF/, ''));
      const groups = new Map();
      for (const r of (rowsPath ? JSON.parse(fs.readFileSync(rowsPath, 'utf8').replace(/^\uFEFF/, '')) : [])) {
        const k = [r.brand ?? '', r.model ?? '', yearOf(r)].join('||');
        groups.set(k, (groups.get(k) || 0) + 1);
      }
      const seen = new Set();
      for (const b of basis) {
        const k = [b.brand ?? '', b.model ?? '', yearOf(b)].join('||');
        if (seen.has(k)) add(`副表分组重复: ${k}`);
        seen.add(k);
        if (rowsPath && !groups.has(k)) add(`副表分组在主表不存在: ${k}`);
      }
      if (rowsPath) for (const k of groups.keys()) if (!seen.has(k)) add(`主表分组未被副表覆盖: ${k}`);
    }
  }

  console.log(`文件: ${path.basename(xlsxPath)}`);
  console.log(`主表: ${dataRows} 行 × ${cols} 列 · 冻结=${frozen} · 筛选=${af || '无'} · 副表=${ws2 ? (ws2.lastRow ? ws2.lastRow.number - 1 : 0) + ' 行' : '缺'}`);
  warns.forEach(w => console.log('[WARN] ' + w));
  if (errs.length) {
    console.log(`\n[FAIL] ${errs.length} 项:`);
    errs.slice(0, 30).forEach(e => console.log('  - ' + e));
    if (errs.length > 30) console.log(`  … 另有 ${errs.length - 30} 项未显示（先修上面这些，再重跑看剩下的）`);
    process.exit(1);
  }
  console.log('[PASS] 结构与数据一致');
})().catch(e => { console.error('[FAIL] ' + e.message); process.exit(1); });
