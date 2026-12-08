#!/usr/bin/env node
/*
闸门变异自测：故意把知识库弄坏，确认 check_sites.js 一定会报红。
用法: node selftest_gates.js

为什么需要它：一个从没被证明过「会失败」的闸门，等于没有闸门。
2026-12-08 实测发现旧版 check_sites 在索引标题被改名时输出「段覆盖 0/0」却仍然 [PASS] exit=0，
在 _map.json 被删掉整个市场、或某市场哈希被截断时也照样 PASS——闸门空转而无人察觉。
本自测把这类破坏固定成夹具：每一种都必须 FAIL，否则视为闸门失效。
同时保留一个「正确新增带证据的段」必须 PASS 的用例，防止闸门变得过严而误报。
*/
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawnSync } = require('child_process');

const HERE = __dirname;
const REPO = path.resolve(HERE, '..');
const SCRIPTS = ['check_sites.js', 'sites_lib.js', 'update_sites_meta.js'];
const tmpDirs = [];

function makeCopy() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vpr-gates-'));
  tmpDirs.push(dir);
  fs.mkdirSync(path.join(dir, 'scripts'));
  fs.mkdirSync(path.join(dir, 'references'));
  for (const f of SCRIPTS) fs.copyFileSync(path.join(HERE, f), path.join(dir, 'scripts', f));
  fs.copyFileSync(path.join(REPO, 'references', 'sites.md'), path.join(dir, 'references', 'sites.md'));
  fs.cpSync(path.join(REPO, 'references', 'sites'), path.join(dir, 'references', 'sites'), { recursive: true });
  return dir;
}
const run = (dir, script) => {
  const r = spawnSync(process.execPath, [path.join(dir, 'scripts', script)], { encoding: 'utf8' });
  return { status: r.status, out: (r.stdout || '') + (r.stderr || '') };
};
const read = (dir, rel) => fs.readFileSync(path.join(dir, rel), 'utf8');
const write = (dir, rel, s) => fs.writeFileSync(path.join(dir, rel), s, 'utf8');
const editMap = (dir, fn) => {
  const p = path.join(dir, 'references', 'sites', '_map.json');
  const m = JSON.parse(fs.readFileSync(p, 'utf8'));
  fn(m);
  fs.writeFileSync(p, JSON.stringify(m, null, 1), 'utf8');
};
const appendSection = (dir, title, body) => {
  fs.appendFileSync(path.join(dir, 'references', 'sites', 'kr.md'), '\n---\n\n### ' + title + '\n\n' + body + '\n', 'utf8');
};
const NO_EVIDENCE = '自测段落：这一段故意不写任何证据字段。';

const CASES = [
  { name: '基线（未改动）应 PASS', mutate: () => {}, expect: 'pass' },
  {
    name: '索引「站点速查」标题被改名 → 必须 FAIL',
    mutate: d => write(d, 'references/sites.md', read(d, 'references/sites.md').replace(/^## 0\. 站点速查/m, '## 0. 速查索引')),
    expect: 'fail', mustInclude: '站点速查',
  },
  {
    name: '索引「数据源定位」标题被改名 → 必须 FAIL',
    mutate: d => write(d, 'references/sites.md', read(d, 'references/sites.md').replace(/^## 数据源定位/m, '## 定位方法')),
    expect: 'fail', mustInclude: '数据源定位',
  },
  {
    name: '_map.json 删掉整个市场 → 必须 FAIL',
    mutate: d => editMap(d, m => { delete m.markets.kr; }),
    expect: 'fail', mustInclude: '_map.json 缺该市场',
  },
  {
    name: '_map.json 某市场哈希被截断 → 必须 FAIL',
    mutate: d => editMap(d, m => { m.markets.uk.sections.length = 5; m.markets.uk.count = 5; }),
    expect: 'fail', mustInclude: '_map.json',
  },
  {
    name: '市场文件加一段但没同步索引段数 → 必须 FAIL',
    mutate: d => appendSection(d, 'KGM（自测段）', NO_EVIDENCE),
    expect: 'fail', mustInclude: '段数',
  },
  {
    name: '改动某段正文一个字符 → 必须 FAIL（哈希）',
    mutate: d => write(d, 'references/sites/kr.md', read(d, 'references/sites/kr.md').replace('无鉴权端点差异', '无鉴权端点差异 ')),
    expect: 'fail', mustInclude: '_map.json 不符',
  },
  {
    name: '索引删掉某品牌行 → 必须 FAIL（孤儿段）',
    mutate: d => write(d, 'references/sites.md', read(d, 'references/sites.md').split(/\r?\n/).filter(l => !l.startsWith('| KGM / KG Mobility')).join('\n')),
    expect: 'fail', mustInclude: '孤儿段',
  },
  {
    name: '新增无证据段并同步元信息 → 必须 FAIL（欠账棘轮）',
    mutate: d => { appendSection(d, 'KGM（自测：无证据段）', NO_EVIDENCE); run(d, 'update_sites_meta.js'); },
    expect: 'fail', mustInclude: '> 基线',
  },
  {
    name: '新增带证据的段并同步元信息 → 必须 PASS（防过严）',
    mutate: d => {
      appendSection(d, 'KGM（自测：带证据段）', '实测：2026-12-08\n\n来源：https://example.com/kgm\n\n原文："自测"');
      run(d, 'update_sites_meta.js');
    },
    expect: 'pass',
  },
];

let failed = 0;
for (const c of CASES) {
  const dir = makeCopy();
  run(dir, 'update_sites_meta.js');           // 先把基线（段数/哈希/欠账）同步到当前状态
  c.mutate(dir);
  const r = run(dir, 'check_sites.js');
  const problems = [];
  if (c.expect === 'pass' && r.status !== 0) problems.push('应 PASS 却 FAIL：' + r.out.split('\n').slice(-12).join(' | '));
  if (c.expect === 'fail' && r.status === 0) problems.push('应 FAIL 却 PASS（闸门空转）');
  if (c.expect === 'fail' && c.mustInclude && r.status !== 0 && !r.out.includes(c.mustInclude)) {
    problems.push('失败原因里没有「' + c.mustInclude + '」：' + r.out.split('\n').slice(-8).join(' | '));
  }
  if (problems.length) { failed++; console.log('✘ ' + c.name); problems.forEach(p => console.log('   - ' + p)); }
  else console.log('✔ ' + c.name);
}
tmpDirs.forEach(d => { try { fs.rmSync(d, { recursive: true, force: true }); } catch (e) { /* 忽略清理失败 */ } });
console.log(failed ? '\n' + failed + '/' + CASES.length + ' 组失败' : '\n全部通过（' + CASES.length + '/' + CASES.length + '）');
process.exit(failed ? 1 : 0);
