#!/usr/bin/env node
/*
sites 知识库共用的小工具。
check_sites.js / update_sites_meta.js / selftest_gates.js 共用，集中一处的原因：
「检查器」和「同步器」如果各写一份哈希与证据判定，基线会悄悄漂移，
结果是闸门拿旧规则算出的基线去比对新规则算出的欠账。
*/
const crypto = require('crypto');

/** 去掉段尾空行与分隔线（哈希只认正文，段尾写法变化不应算「被改动」） */
function normBody(b) {
  const a = b.slice();
  while (a.length && a[a.length - 1].trim() === '') a.pop();
  if (a.length && a[a.length - 1].trim() === '---') { a.pop(); while (a.length && a[a.length - 1].trim() === '') a.pop(); }
  return a;
}

/** 逐行去掉行尾 CR 后再算 sha256，保证 LF / CRLF 两种落盘方式得到同一个哈希 */
const sha = a => crypto.createHash('sha256').update(a.map(x => x.replace(/\r$/, '')).join('\n')).digest('hex');

/** 第 i 段的行范围 [起, 止)（1-based，含段头行，不含下一段段头） */
function sectionRange(hs, i, totalLines) {
  return [hs[i], i + 1 < hs.length ? hs[i + 1] - 1 : totalLines];
}

/** 段正文（原始行拼接，不做 normBody） */
const bodyOf = (L, hs, i) => {
  const [s, e] = sectionRange(hs, i, L.length);
  return L.slice(s - 1, e).join('\n');
};

/** 证据判定：必须与 update_sites_meta.js 写入基线时用同一套规则 */
const hasMeasured = body => /实测/.test(body) || /20..-..-../.test(body);
const hasSource = body => /来源|https?:/.test(body);

module.exports = { normBody, sha, sectionRange, bodyOf, hasMeasured, hasSource };
