// 两个示例页共用：语言切换和只存在于当前标签页的示例数据。不发任何请求。
export const $ = (s, root = document) => root.querySelector(s);
export const $$ = (s, root = document) => [...root.querySelectorAll(s)];

export let lang = new URLSearchParams(location.search).get('lang') === 'zh' ? 'zh' : 'en';
export const T = (en, zh) => (lang === 'zh' ? zh : en);

export function setLang(next, after) {
  lang = next;
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en-GB';
  for (const el of $$('[data-en]')) el.textContent = el.dataset[lang];
  for (const el of $$('[data-en-ph]')) el.placeholder = el.getAttribute(`data-${lang}-ph`);
  for (const el of $$('[data-en-label]')) el.setAttribute('aria-label', el.getAttribute(`data-${lang}-label`));
  for (const el of $$('[data-href-en]')) el.setAttribute('href', el.getAttribute(`data-href-${lang}`));
  for (const el of $$('[data-lang]')) el.setAttribute('aria-pressed', String(el.dataset.lang === lang));
  const url = new URL(location.href);
  url.searchParams.set('lang', lang);
  history.replaceState(null, '', url);
  after?.();
}

export function initLang(after) {
  for (const b of $$('[data-lang]')) b.addEventListener('click', () => setLang(b.dataset.lang, after));
  setLang(lang, after);
}

// sessionStorage：只用于本次浏览会话，在两个示例页之间传递。浏览器禁用存储时退回到内存，不能跨页。
const KEY = 'demo-leads';
// 读过一次后以内存为准，写入失败时改动不会被旧的存储内容盖掉。
let memory;
let stored = true;
export function loadLeads() {
  if (!memory) {
    try {
      memory = JSON.parse(sessionStorage.getItem(KEY)) ?? [];
    } catch {
      memory = [];
    }
  }
  return memory;
}
export function saveLeads(list) {
  memory = list;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(list));
    stored = true;
  } catch {
    stored = false; // 只留在内存里，换页后看不到
  }
  return stored;
}
// 用浏览器后退回到缓存的页面时，重新读另一页写入的数据。
addEventListener('pageshow', (e) => {
  if (e.persisted && stored) memory = undefined;
});

/** 虚构的地区，示例地图、申请表和后台共用。 */
export const REGIONS = {
  nw: ['North West', '西北区'],
  n: ['North', '北区'],
  ne: ['North East', '东北区'],
  w: ['West', '西区'],
  c: ['Central', '中区'],
  e: ['East', '东区'],
  sw: ['South West', '西南区'],
  s: ['South', '南区'],
  se: ['South East', '东南区'],
  other: ['Elsewhere', '其他地区'],
};
export const FORMATS = {
  unsure: ['Not sure yet', '暂不确定'],
  full: ['Full café', '标准店'],
  window: ['Takeaway window', '外带窗口'],
  counter: ['In-store counter', '店中柜台'],
};
export const SITE = { yes: ['Yes', '已有'], talks: ['In talks', '洽谈中'], no: ['Not yet', '暂无'] };
export const label = (table, key) => (table[key] ? table[key][lang === 'zh' ? 1 : 0] : key || '');
