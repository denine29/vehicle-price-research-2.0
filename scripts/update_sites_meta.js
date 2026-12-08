#!/usr/bin/env node
/*
重建 sites 知识库的「元信息」：市场文件头 / 索引里的「详段」行 / _map.json
用法:
  node update_sites_meta.js                      # 只同步段数与品牌清单、重建哈希与欠账基线
  node update_sites_meta.js --measured 2026-10-30  # 同时把市场文件的「最后实测」改成该日期
  node update_sites_meta.js --accept-debt        # 证据欠账确实补不出时，显式提升欠账基线
  node update_sites_meta.js --dry                # 只报告将要改什么，不落盘

只改三类元信息，**不动任何段落正文**：
  1. sites/<market>.md 头部：`> 市场码 XX · N 段 · 品牌：…`
  2. sites.md 里：`> 详段：sites/<market>.md（N 段）`
  3. sites/_map.json：段标题 / 行号 / sha256 / 证据欠账基线 debt
改完请跑 node check_sites.js 复核。

参数语义（2026-12-08 拆开）：
  --measured 只影响市场文件的「最后实测」行；
  SKILL.md / README.md 的「知识库版本」日期一律取 _map.json 的 generated（即本次同步日），
  不再跟着 --measured 走——否则「实测日」和「知识库版本日」会被一个参数绑成同一个值。
*/
const fs = require('fs');
const path = require('path');
const { normBody, sha, bodyOf, hasMeasured, hasSource } = require('./sites_lib');

const REF = path.resolve(__dirname, '..', 'references');
const DIR = path.join(REF, 'sites');
const SITES = path.join(REF, 'sites.md');
const MAP = path.join(DIR, '_map.json');

const argv = process.argv.slice(2);
const dry = argv.includes('--dry');
const mi = argv.indexOf('--measured');
const di = argv.indexOf('--date');
const newDate = mi > -1 ? argv[mi + 1] : (di > -1 ? argv[di + 1] : null);
if (di > -1 && mi < 0) console.log('[WARN] --date 已废弃，请改用 --measured（语义：市场文件「最后实测」日期）');

const cleanBrand = t => {
  let b = t.split('（')[0].replace(/🇬🇧/g, '').trim();
  b = b.replace(/\s*·.*$/, '');
  b = b.replace(/\s+[—–-]{1,2}\s.*$/, '');
  b = b.replace(/\s+(BE|DE|UK|IN|TH|FR|ES|GR|CL|KR|AU|JP|AR|NZ|PH|India|Bharat|EU\/DE)$/, '');
  return b.replace(/\s+/g, ' ').trim();
};
const clean = s => s.replace(/\s+$/, '');

const siteLines = fs.readFileSync(SITES, 'utf8').split(/\r?\n/);
const sitesNl = fs.readFileSync(SITES, 'utf8').includes('\r\n') ? '\r\n' : '\n';
const map = fs.existsSync(MAP) ? JSON.parse(fs.readFileSync(MAP, 'utf8')) : { markets: {} };
const files = fs.readdirSync(DIR).filter(f => f.endsWith('.md') && !f.startsWith('_'));
const changes = [];
const generated = new Date().toISOString().slice(0, 10);
const meta = { generated, source: 'references/sites.md', markets: {} };
let noMeasured = 0, noSource = 0;

for (const f of files.sort()) {
  const key = f.replace(/\.md$/, '');
  const fp = path.join(DIR, f);
  const raw = fs.readFileSync(fp, 'utf8');
  const nl = raw.includes('\r\n') ? '\r\n' : '\n';
  const L = raw.split(/\r?\n/);
  if (L[L.length - 1] === '') L.pop();

  const hs = [];
  L.forEach((l, i) => { if (/^### /.test(l)) hs.push(i + 1); });
  const secs = hs.map((s, i) => {
    const body = bodyOf(L, hs, i);
    if (!hasMeasured(body)) noMeasured++;
    if (!hasSource(body)) noSource++;
    const e = i + 1 < hs.length ? hs[i + 1] - 1 : L.length;
    return { title: L[s - 1].replace(/^### /, ''), srcLine: s, sha256: sha(normBody(L.slice(s - 1, e))) };
  });
  const brands = [...new Set(secs.map(x => cleanBrand(x.title)).filter(b => b && b !== '其它市场速记'))];
  meta.markets[key] = { file: 'sites/' + f, count: secs.length, brands, sections: secs };

  // 1) 文件头
  const hi = L.findIndex(l => l.startsWith('> 市场码 '));
  if (hi < 0) { console.log('[WARN] ' + f + ' 缺「> 市场码」头部行，跳过头部改写'); }
  else {
    const want = '> 市场码 ' + key.toUpperCase() + ' · ' + secs.length + ' 段 · 品牌：' + brands.join(' / ');
    if (L[hi] !== want) { changes.push(f + ' 头部: ' + secs.length + ' 段'); L[hi] = want; }
  }
  if (newDate) {
    const di2 = L.findIndex(l => l.startsWith('> 最后实测：'));
    if (di2 > -1) {
      const want2 = L[di2].replace(/^> 最后实测：[^·]*/, '> 最后实测：' + newDate + ' ');
      if (L[di2] !== want2) { changes.push(f + ' 实测日期 → ' + newDate); L[di2] = clean(want2); }
    }
  }
  const out = L.join(nl) + nl;
  if (out !== raw && !dry) fs.writeFileSync(fp, out, 'utf8');
}

// 2) sites.md 的「详段」行
let sl = siteLines.slice();
for (let i = 0; i < sl.length; i++) {
  const m = /^> 详段：sites\/([a-z]+)\.md（(\d+) 段）/.exec(sl[i]);
  if (!m) continue;
  const key = m[1];
  const cnt = meta.markets[key] ? meta.markets[key].count : null;
  if (cnt === null) { console.log('[WARN] 索引指向不存在的文件: sites/' + key + '.md'); continue; }
  if (+m[2] !== cnt) { changes.push('sites.md 「' + key + '」详段: ' + m[2] + ' → ' + cnt + ' 段'); sl[i] = '> 详段：sites/' + key + '.md（' + cnt + ' 段）'; }
}
if (!dry && sl.join(sitesNl) !== siteLines.join(sitesNl)) fs.writeFileSync(SITES, sl.join(sitesNl), 'utf8');

// 3) _map.json（含证据欠账基线，check_sites.js 用它做棘轮）
//    棘轮语义：欠账只许减不许增。同步时若发现欠账变多，默认**不**提升基线，
//    让 check_sites 报 FAIL；确认这些段确实补不出证据后，才用 --accept-debt 显式提升。
const prevDebt = map.debt || null;
let debtToWrite = { noMeasured, noSource };
let debtNote = '';
if (prevDebt) {
  const up = noMeasured > prevDebt.noMeasured || noSource > prevDebt.noSource;
  if (up && !argv.includes('--accept-debt')) {
    debtToWrite = prevDebt;
    debtNote = `（欠账 ${noMeasured}/${noSource} 高于基线 ${prevDebt.noMeasured}/${prevDebt.noSource}，基线保持不变）`;
    console.log('[WARN] 证据欠账增加：缺实测/日期 ' + noMeasured + '（基线 ' + prevDebt.noMeasured + '）· 缺来源 ' + noSource + '（基线 ' + prevDebt.noSource + '）。'
      + '基线未提升，check_sites 会 FAIL；确认这些段确实补不出证据后，用 --accept-debt 提升基线。');
  }
}
meta.debt = debtToWrite;
const mapOut = JSON.stringify(meta, null, 1);
const oldMap = fs.existsSync(MAP) ? fs.readFileSync(MAP, 'utf8') : '';
if (!dry && mapOut !== oldMap) {
  fs.writeFileSync(MAP, mapOut, 'utf8');
  changes.push('_map.json 重建（' + files.length + ' 个市场，' + Object.values(meta.markets).reduce((a, x) => a + x.count, 0) + ' 段）' + debtNote);
}

// 4) SKILL.md / README.md 的「知识库版本」行——计数是派生数据，不手工维护
const marketsN = files.length;
const sectionsN = Object.values(meta.markets).reduce((a, x) => a + x.count, 0);
for (const doc of ['SKILL.md', 'README.md']) {
  const dp = path.resolve(__dirname, '..', doc);
  if (!fs.existsSync(dp)) continue;
  const raw = fs.readFileSync(dp, 'utf8');
  const want = `知识库版本：${generated} · ${marketsN} 市场 / ${sectionsN} 段`;
  if (!/知识库版本：\d{4}-\d{2}-\d{2} · \d+ 市场 \/ \d+ 段/.test(raw)) { console.log('[WARN] ' + doc + ' 找不到「知识库版本」行，未同步计数'); continue; }
  const next = raw.replace(/知识库版本：\d{4}-\d{2}-\d{2} · \d+ 市场 \/ \d+ 段/, want);
  if (next !== raw) {
    if (!dry) fs.writeFileSync(dp, next, 'utf8');
    changes.push(doc + ' 版本行 → ' + generated + ' · ' + marketsN + ' 市场 / ' + sectionsN + ' 段');
  }
}

if (changes.length) { console.log((dry ? '[DRY] 将改动 ' : '已更新 ') + changes.length + ' 处：'); changes.forEach(c => console.log('  - ' + c)); }
else console.log('已是最新，无需改动');
console.log('提示：若 check_sites.js 报「孤儿段」，说明索引表缺对应品牌行——请在 sites.md 该市场表手工加一行（结论 + 一句话方法）后重跑。');
