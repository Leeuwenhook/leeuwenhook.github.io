// 后台示例：搜索、筛选、排序、改状态、导出 CSV。数据只在当前标签页。
import { $, $$, T, initLang, loadLeads, saveLeads, REGIONS, FORMATS, SITE, label } from './common.js';

const TYPES = { application: ['Application', '加盟申请'], callback: ['Call back', '回电请求'] };
const STATUS = { new: ['New', '待联系'], contacted: ['Contacted', '已联系'], qualified: ['Qualified', '合适'], closed: ['Closed', '已结束'] };
const LANGUAGE = { en: ['English', '英文'], zh: ['Chinese', '中文'] };
const COLS = [
  ['createdAt', 'Date', '时间'], ['ref', 'Reference', '编号'], ['type', 'Type', '类型'], ['name', 'Name', '姓名'], ['email', 'Email', '邮箱'],
  ['phone', 'Phone', '电话'], ['region', 'Region', '地区'], ['format', 'Format', '形态'], ['capital', 'Funds', '资金'], ['units', 'Stores', '门店数'],
  ['site', 'Site', '铺位'], ['language', 'Language', '语言'], ['status', 'Status', '状态'],
];
// 与申请表的资金区间顺序一致。
const FUNDS = ['< £25k', '£25k–£75k', '£75k–£200k', '£200k+'];
const persist = (list) => { $('#unsaved').hidden = saveLeads(list); };
let sortKey = 'createdAt';
let ascending = false;

const node = (tag, props = {}, ...children) => {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...children);
  return el;
};
/** 按当前语言显示一个字段。 */
function text(row, key) {
  const value = row[key];
  if (key === 'createdAt') return new Date(value).toLocaleString(T('en-GB', 'zh-CN'), { dateStyle: 'short', timeStyle: 'short' });
  if (key === 'type') return label(TYPES, value);
  if (key === 'status') return label(STATUS, value);
  if (key === 'region') return label(REGIONS, value);
  if (key === 'format') return label(FORMATS, value);
  if (key === 'site') return label(SITE, value);
  if (key === 'language') return label(LANGUAGE, value);
  return String(value ?? '');
}
function rows() {
  const q = $('#q').value.trim().toLowerCase();
  const type = $('#ft').value;
  const status = $('#fs').value;
  return loadLeads()
    .filter((r) => (!type || r.type === type) && (!status || r.status === status))
    .filter((r) => !q || ['name', 'email', 'phone', 'region', 'ref'].map((k) => text(r, k)).join(' ').toLowerCase().includes(q))
    .sort((a, b) => {
      if (sortKey === 'capital') return (FUNDS.indexOf(a.capital) - FUNDS.indexOf(b.capital)) * (ascending ? 1 : -1);
      const [x, y] = sortKey === 'createdAt' ? [a.createdAt, b.createdAt] : [text(a, sortKey), text(b, sortKey)];
      return x.localeCompare(y) * (ascending ? 1 : -1);
    });
}
function cell(row, key) {
  if (key === 'type') return node('td', {}, node('span', { className: `pill t-${row.type}` }, text(row, key)));
  if (key === 'status') {
    const select = node('select', {}, ...Object.keys(STATUS).map((s) => new Option(label(STATUS, s), s)));
    select.value = row.status;
    select.dataset.ref = row.ref;
    select.setAttribute('aria-label', `${T('Status', '状态')} ${row.ref}`);
    select.addEventListener('change', () => {
      const at = $$('#tb select').indexOf(select);
      persist(loadLeads().map((r) => (r.ref === row.ref ? { ...r, status: select.value } : r)));
      render();
      // 表格重画了：回到同一条记录；它被筛掉时去下一条，列表空了就去状态筛选。
      const left = $$('#tb select');
      (left.find((s) => s.dataset.ref === row.ref) ?? left[Math.min(at, left.length - 1)] ?? $('#fs')).focus();
    });
    return node('td', {}, select);
  }
  return node('td', { className: key === 'name' ? 'n' : '' }, text(row, key) || '—');
}
function renderHead() {
  $('#th').replaceChildren(...COLS.map(([key, en, zh]) => {
    const button = node('button', { type: 'button' }, T(en, zh));
    button.addEventListener('click', () => {
      ascending = sortKey === key ? !ascending : true;
      sortKey = key;
      renderHead();
      render();
      $(`#th [data-k="${key}"] button`).focus();
    });
    const th = node('th', {}, button);
    th.dataset.k = key;
    if (key === sortKey) th.setAttribute('aria-sort', ascending ? 'ascending' : 'descending');
    return th;
  }));
}
function render() {
  const all = loadLeads();
  const shown = rows();
  $('#k1').textContent = all.length;
  $('#k2').textContent = all.filter((r) => r.status === 'new').length;
  $('#k3').textContent = all.filter((r) => Date.now() - new Date(r.createdAt) < 7 * 864e5).length;
  const count = {};
  all.forEach((r) => { const name = label(REGIONS, r.region); if (name) count[name] = (count[name] || 0) + 1; });
  $('#k4').textContent = Object.entries(count).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';
  $('#tb').replaceChildren(...shown.map((r) => node('tr', {}, ...COLS.map(([key]) => cell(r, key)))));
  $('#empty').classList.toggle('show', !shown.length);
  $('#count').textContent = T(`Showing ${shown.length} of ${all.length}`, `显示 ${shown.length} 条，共 ${all.length} 条`);
}
['q', 'ft', 'fs'].forEach((id) => $(`#${id}`).addEventListener('input', render));

$('#csv').addEventListener('click', () => {
  const keys = [...COLS.map(([k]) => k), 'marketing', 'notes'];
  const heads = [...COLS.map(([, en, zh]) => T(en, zh)), T('Marketing', '接收资讯'), T('Notes', '备注')];
  // 开头是公式字符的内容前面加单引号，避免表格软件把它当公式执行。
  const quote = (value) => {
    let s = String(value ?? '');
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replaceAll('"', '""')}"`;
  };
  const csv = `\uFEFF${[heads, ...rows().map((r) => keys.map((k) => text(r, k)))].map((line) => line.map(quote).join(',')).join('\n')}`;
  const a = node('a', { href: URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })), download: 'mockmug-demo-enquiries.csv' });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});
$('#clear').addEventListener('click', () => {
  if (confirm(T('Remove all sample entries in this tab?', '清空当前标签页里的所有示例记录？'))) {
    persist([]);
    render();
  }
});
$('#seed').addEventListener('click', () => {
  const sample = [
    ['application', 'A', 'n', 'full', '£200k+', '2–3', 'yes', 'en', 'new'],
    ['application', 'B', 'c', 'window', '£75k–£200k', '1', 'no', 'zh', 'contacted'],
    ['callback', 'C', 'e', '', '', '', '', 'en', 'new'],
    ['application', 'D', 'c', 'counter', '£25k–£75k', '1', 'talks', 'zh', 'qualified'],
    ['application', 'E', 'sw', 'unsure', '< £25k', '4+', 'no', 'en', 'closed'],
  ];
  const added = sample.map(([type, letter, region, format, capital, units, site, language, status], i) => ({
    ref: `DEMO-S${letter}`, type, createdAt: new Date(Date.now() - i * 2 * 864e5).toISOString(), name: T(`Sample Person ${letter}`, `示例申请人 ${letter}`),
    email: type === 'callback' ? '' : `applicant-${letter.toLowerCase()}@example.com`, phone: `+44 20 7946 010${i}`,
    region, format, capital, units, site, language, status, marketing: 'no', notes: 'sample',
  }));
  persist([...loadLeads().filter((r) => !added.some((a) => a.ref === r.ref)), ...added]);
  render();
});

initLang(() => {
  renderHead();
  render();
});
addEventListener('pageshow', (e) => {
  if (e.persisted) render();
});
