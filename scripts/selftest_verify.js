#!/usr/bin/env node
/*
校验器端到端自测：生成一份合规 XLSX，确认 verify_xlsx.js 判 PASS；
再逐个把成品改坏，确认每一种坏法都被判 FAIL。
用法: node selftest_verify.js

为什么需要它：verify_xlsx.js 现在**不**复用生成器的 fmtPrice / fuelClass（见该文件头部说明），
两套实现必须长期保持一致，而「一致」只能靠这种端到端夹具盯住；
同时「坏成品必须报红」是这套闸门存在的全部意义，必须有夹具证明它真的会报红。
*/
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawnSync } = require('child_process');
const ExcelJS = require('exceljs');

const HERE = __dirname;
const DATE = '20261208';
const rows = [
  { brand: 'MG', model: 'ZS', version: '1.5 VTi Comfort', year: '2026', price: 13990000, discontinued: '否', fuel: 'Gasoline' },
  { brand: 'MG', model: 'ZS', version: 'EV Long Range', year: '2026', price: '未核实', discontinued: '否', fuel: 'BEV' },
  { brand: 'MG', model: 'HS', version: '1.5 TSI iV DSG6', year: 'MY2027', price: 19990000, discontinued: '否', fuel: 'Benzine' },
  // CNG 与 LPG 必须是两个值：显式 CNG 不能被折成 LPG（印度纯 CNG 车型）
  { brand: 'Force Motors', model: 'TRAVELLER T1', version: 'T1 (N) MB 4020 FM2.6 CNG BSVI.2', year: '官网无年款', price: 2266804, discontinued: '否', fuel: 'CNG' },
];
const basis = [
  { brand: 'MG', model: 'ZS', year: '2026', basis: '配置器 MODEL YEAR 2026', quote: 'MODEL YEAR 2026', source: 'https://example.com/zs' },
  { brand: 'MG', model: 'HS', year: 'MY2027', basis: '配置器 MY2027', quote: 'MY2027', source: 'https://example.com/hs' },
  { brand: 'Force Motors', model: 'TRAVELLER T1', year: '官网无年款', basis: '官网无年款，配置名带 CNG', quote: 'FM2.6 CNG BSVI.2', source: 'https://example.com/traveller' },
];

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vpr-verify-'));
const rowsPath = path.join(dir, 'rows.json');
const basisPath = path.join(dir, 'year_basis.json');
const good = path.join(dir, `MG_CL_官网价_${DATE}.xlsx`);
fs.writeFileSync(rowsPath, JSON.stringify(rows), 'utf8');
fs.writeFileSync(basisPath, JSON.stringify(basis), 'utf8');

const gen = spawnSync(process.execPath, [
  path.join(HERE, 'write_xlsx.js'), rowsPath, good.replace(/\.xlsx$/, ''),
  '--date', DATE, '--money', 'dot', '--year-basis', basisPath,
], { encoding: 'utf8' });
if (gen.status !== 0) { console.error('[FAIL] 生成器没跑通：\n' + (gen.stdout || '') + (gen.stderr || '')); process.exit(1); }

const verify = xlsx => {
  const r = spawnSync(process.execPath, [
    path.join(HERE, 'verify_xlsx.js'), xlsx, rowsPath,
    '--basis', basisPath, '--money', 'dot', '--date', DATE,
  ], { encoding: 'utf8' });
  return { status: r.status, out: (r.stdout || '') + (r.stderr || '') };
};
const mutate = async (tag, fn) => {
  const dst = path.join(dir, `MG_CL_官网价_${DATE}_${tag}.xlsx`);
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(good);
  fn(wb);
  await wb.xlsx.writeFile(dst);
  return dst;
};

// [名称, 改坏方式, 期望在失败输出里看到的关键词]
const CASES = [
  ['原样读写的成品（对照）应 PASS', wb => wb, 'pass', null],
  ['价格单元格混入说明文字 → 必须 FAIL', wb => { wb.getWorksheet('官网价').getCell('E2').value = '未核实（仅 Retail 27,155）'; }, 'fail', 'MSRP'],
  ['价格数值被改 → 必须 FAIL', wb => { wb.getWorksheet('官网价').getCell('E2').value = '13.990.001'; }, 'fail', '数值不符'],
  ['价格写法不符合 --money dot → 必须 FAIL', wb => { wb.getWorksheet('官网价').getCell('E2').value = '13990000'; }, 'fail', '--money dot'],
  ['燃油与源数据显式值不符 → 必须 FAIL', wb => { wb.getWorksheet('官网价').getCell('H3').value = 'HEV'; }, 'fail', '第3行第8列'],
  ['CNG 被折成 LPG → 必须 FAIL', wb => { wb.getWorksheet('官网价').getCell('H5').value = 'LPG'; }, 'fail', '第5行第8列'],
  ['年款写成双年份 → 必须 FAIL', wb => { wb.getWorksheet('官网价').getCell('D2').value = '26/27'; }, 'fail', '年款取值非法'],
  ['副表少一行（覆盖数对不上）→ 必须 FAIL', wb => { wb.getWorksheet('年款依据').spliceRows(3, 1); }, 'fail', '覆盖型号数合计'],
  ['数据日期与文件名不一致 → 必须 FAIL', wb => { wb.getWorksheet('官网价').getCell('G2').value = '20260101'; }, 'fail', '数据日期'],
  ['主表隐藏一行（数据完整也要拦）→ 必须 FAIL', wb => { wb.getWorksheet('官网价').getRow(3).hidden = true; }, 'fail', '被隐藏'],
  ['副表隐藏一行 → 必须 FAIL', wb => { wb.getWorksheet('年款依据').getRow(2).hidden = true; }, 'fail', '被隐藏'],
];

(async () => {
  let failed = 0;
  for (let i = 0; i < CASES.length; i++) {
    const [name, fn, expect, mustInclude] = CASES[i];
    const xlsx = await mutate('c' + i, fn);
    const r = verify(xlsx);
    const problems = [];
    if (expect === 'pass' && r.status !== 0) problems.push('应 PASS 却 FAIL：' + r.out.split('\n').slice(-10).join(' | '));
    if (expect === 'fail' && r.status === 0) problems.push('应 FAIL 却 PASS');
    if (expect === 'fail' && r.status !== 0 && mustInclude && !r.out.includes(mustInclude)) {
      problems.push('失败原因里没有「' + mustInclude + '」：' + r.out.split('\n').slice(-8).join(' | '));
    }
    if (problems.length) { failed++; console.log('✘ ' + name); problems.forEach(p => console.log('   - ' + p)); }
    else console.log('✔ ' + name);
  }
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { /* 忽略清理失败 */ }
  console.log(failed ? '\n' + failed + '/' + CASES.length + ' 组失败' : '\n全部通过（' + CASES.length + '/' + CASES.length + '）');
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error('[FAIL] ' + e.message); process.exit(1); });
