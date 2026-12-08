#!/usr/bin/env node
/*
sites 知识库一致性检查（无需依赖）
用法: node check_sites.js

校验:
  1) 索引里能定位到「站点速查」与「数据源定位」两个标题，且解析出 ≥1 个市场块
     —— 定位不到就 FAIL，绝不允许「0 段也 PASS」的闸门空转
  2) 索引每个市场都有「详段」指向，且声明段数 == 市场文件实际段数
  3) 市场文件里每个 ### 段都能被该市场的索引行覆盖（防止孤儿段）
  4) 每个文件代码围栏成对（防止 markdown 渲染被吞）
  5) _map.json 必须覆盖每个市场；段数、哈希条数都要等于文件实际段数；每段哈希一致
     —— map 里缺市场/缺段不再静默跳过
  6) 证据欠账（缺「实测/日期」、缺「来源」）不得超过 _map.json 里记录的基线（只许减不许增）
退出码: 0 全过 / 1 有错误
*/
const fs = require('fs');
const path = require('path');
const { normBody, sha, bodyOf, hasMeasured, hasSource } = require('./sites_lib');

const REF = path.resolve(__dirname, '..', 'references');
const SITES = path.join(REF, 'sites.md');
const DIR = path.join(REF, 'sites');
const FENCE = String.fromCharCode(96).repeat(3);
const isRow = l => l.startsWith('|') && !l.startsWith('|---') && !l.startsWith('| 品牌');

const norm = s => s.replace(/（[^）]*）/g, '').replace(/[（）()]/g, '').replace(/[\s🇬🇧]/g, '').toLowerCase();
const splitBrands = s => s.split('/').map(x => norm(x)).filter(Boolean);
const ALIAS = { dsde: 'dsautomobiles', kgmobility: 'kgm', 'kgm/kgmobility': 'kgm' };
const hashed = b => sha(normBody(b));

const L = fs.readFileSync(SITES, 'utf8').split(/\r?\n/);
const h2 = [], h3 = [];
L.forEach((l, i) => { if (/^## /.test(l)) h2.push(i + 1); if (/^### /.test(l)) h3.push(i + 1); });

const errors = [], warns = [];
const start = h2.find(n => /站点速查/.test(L[n - 1]));
const stop = h2.find(n => n > (start || 0) && /数据源定位/.test(L[n - 1]));
if (start === undefined) errors.push('索引里找不到「## …站点速查…」标题——闸门无法定位市场块');
if (stop === undefined) errors.push('索引里找不到「## 数据源定位…」标题——闸门无法确定市场块结束位置');
const blocks = (start !== undefined && stop !== undefined)
  ? h3.filter(n => n > start && n < stop).map(s => {
    const e = (h3.find(n => n > s) || stop) - 1;
    return { s, e, title: L[s - 1].replace(/^### /, '') };
  })
  : [];
if (start !== undefined && stop !== undefined && !blocks.length) errors.push('解析到 0 个市场块——闸门空转，已中止');

const marketFiles = fs.readdirSync(DIR).filter(f => f.endsWith('.md') && !f.startsWith('_')).length;
if (blocks.length !== marketFiles) warns.push('索引市场块数=' + blocks.length + ' ≠ 市场文件数 ' + marketFiles);

const mapPath = path.join(DIR, '_map.json');
const map = fs.existsSync(mapPath) ? JSON.parse(fs.readFileSync(mapPath, 'utf8')) : { markets: {} };
let totalSections = 0, coveredSections = 0, noMeasured = 0, noSource = 0;

for (const b of blocks) {
  const title = b.title;
  const m = /([A-Z]{2})$/.exec(title.replace(/\s+/g, ' ').trim());
  const key = m ? m[1].toLowerCase() : 'global';
  const rows = [];
  let pointer = null;
  for (let n = b.s; n <= b.e; n++) {
    const l = L[n - 1];
    if (isRow(l)) rows.push(l.split('|')[1].trim());
    const pm = /详段：sites\/([a-z]+)\.md（(\d+) 段）/.exec(l);
    if (pm) pointer = { file: pm[1], count: +pm[2] };
  }
  if (!pointer) {
    if (fs.existsSync(path.join(DIR, key + '.md'))) errors.push(`[${key}] 索引缺「详段：sites/${key}.md（N 段）」`);
    else warns.push(`[${key}] 仅有索引、暂无详段文件（新市场首次采集前可接受）`);
    continue;
  }
  if (pointer.file !== key) warns.push(`[${key}] 详段指向 ${pointer.file}.md，与市场码不一致`);

  const fp = path.join(DIR, pointer.file + '.md');
  if (!fs.existsSync(fp)) { errors.push(`[${key}] 详段文件不存在: sites/${pointer.file}.md`); continue; }
  const FL = fs.readFileSync(fp, 'utf8').split(/\r?\n/);
  const hs = [];
  FL.forEach((l, i) => { if (/^### /.test(l)) hs.push(i + 1); });
  if (hs.length !== pointer.count) errors.push(`[${key}] 段数不符: 索引 ${pointer.count} ≠ 文件 ${hs.length}`);
  let f = 0; FL.forEach(l => { if (l.startsWith(FENCE)) f++; });
  if (f % 2) errors.push(`[${key}] 代码围栏不成对（${f} 个）`);

  const indexBrands = new Set();
  rows.forEach(r => splitBrands(r).forEach(x => indexBrands.add(x)));
  hs.forEach((s, i) => {
    totalSections++;
    const body = bodyOf(FL, hs, i);
    if (!hasMeasured(body)) noMeasured++;
    if (!hasSource(body)) noSource++;
    const t = FL[s - 1].replace(/^### /, '');
    if (/其它市场速记/.test(t)) { coveredSections++; return; }
    const parts = splitBrands(t.split('（')[0]).map(x => ALIAS[x] || x);
    const hit = parts.some(p => [...indexBrands].some(ib => ib.includes(p) || p.includes(ib)));
    if (hit) coveredSections++;
    else errors.push(`[${key}] 孤儿段（索引里没有对应品牌）: ${t.slice(0, 48)}`);
  });

  // _map.json：缺市场 / 段数不符 / 哈希条数不符 / 哈希不一致 一律报错，不再静默跳过
  const mk = map.markets[pointer.file];
  if (!mk) {
    errors.push(`[${key}] _map.json 缺该市场（跑 node scripts/update_sites_meta.js 重建）`);
  } else {
    const nSec = (mk.sections || []).length;
    if (mk.count !== hs.length) errors.push(`[${key}] _map.json 段数 ${mk.count} ≠ 文件 ${hs.length}`);
    if (nSec !== hs.length) errors.push(`[${key}] _map.json 哈希条数 ${nSec} ≠ 文件 ${hs.length}（跑 update_sites_meta 重建）`);
    hs.forEach((s, i) => {
      const [a, e] = [s, i + 1 < hs.length ? hs[i + 1] - 1 : FL.length];
      const h = hashed(FL.slice(a - 1, e));
      if (!mk.sections || !mk.sections[i]) errors.push(`[${key}] _map.json 缺第 #${i + 1} 段哈希`);
      else if (h !== mk.sections[i].sha256) errors.push(`[${key}] 段 #${i + 1} 内容与 _map.json 不符（被改动过？）`);
    });
  }
  console.log((errors.length ? '… ' : '[OK] ') + key.padEnd(7) + ' 索引行 ' + String(rows.length).padStart(2) + ' · 段 ' + hs.length + ' · ' + FL.length + ' 行');
}

const noDetail = [];
for (const b of blocks) {
  const key = (/([A-Z]{2})$/.exec(b.title.replace(/\s+/g, ' ').trim()) || [, 'global'])[1].toLowerCase();
  let n = 0;
  for (let i = b.s; i <= b.e; i++) if (isRow(L[i - 1])) n++;
  if (n) noDetail.push(key + ':' + n);
}
console.log('\n索引品牌行: ' + noDetail.join(' '));

// 证据欠账棘轮：基线写在 _map.json，只许减不许增
const debt = map.debt || null;
if (!debt) {
  warns.push('_map.json 没有 debt 基线（跑 node scripts/update_sites_meta.js 写入）');
} else {
  if (noMeasured > debt.noMeasured) errors.push(`缺「实测/日期」的段数 ${noMeasured} > 基线 ${debt.noMeasured}（新段必须带实测日期）`);
  if (noSource > debt.noSource) errors.push(`缺「来源」的段数 ${noSource} > 基线 ${debt.noSource}（新段必须带来源 URL）`);
}
console.log('证据欠账: 缺实测/日期 ' + noMeasured + (debt ? '（基线 ' + debt.noMeasured + '）' : '') + ' · 缺来源 ' + noSource + (debt ? '（基线 ' + debt.noSource + '）' : ''));
console.log('段覆盖: ' + coveredSections + '/' + totalSections);
warns.forEach(w => console.log('[WARN] ' + w));
if (errors.length) { console.log('\n[FAIL] ' + errors.length + ' 项:'); errors.forEach(e => console.log('  - ' + e)); process.exit(1); }
console.log('[PASS] 索引 / 段数 / 围栏 / 哈希 / 证据欠账 全部一致');
