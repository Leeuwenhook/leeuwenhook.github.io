// 对外网站示例的交互。没有后端：表单只写到当前标签页（见 common.js）。
import { $, $$, T, lang, initLang, loadLeads, saveLeads, REGIONS, FORMATS, SITE, label } from './common.js';

const gbp = (n) => `£${Math.round(n).toLocaleString('en-GB')}`;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const svg = (tag, attrs, text) => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  if (text) el.textContent = text;
  return el;
};
const node = (tag, props = {}, ...children) => {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...children);
  return el;
};

/* 顶部高度随语言和宽度变化，锚点跳转要避开它 */
const topbar = $('#topbar');
new ResizeObserver(() => { document.documentElement.style.scrollPaddingTop = `${topbar.offsetHeight}px`; }).observe(topbar);

/* 虚构岛屿的点阵地图 */
const ISLAND = [[34, 14], [56, 6], [78, 14], [98, 10], [120, 24], [116, 42], [132, 60], [124, 82], [104, 90], [96, 108], [70, 112], [52, 100], [30, 104], [14, 86], [24, 66], [8, 46], [22, 30]];
const PINS = [['A', 40, 28], ['B', 94, 26], ['C', 108, 70], ['D', 70, 60], ['E', 36, 80], ['F', 76, 96]];
const inside = (x, y) => {
  let c = false;
  for (let i = 0, j = ISLAND.length - 1; i < ISLAND.length; j = i++) {
    const [xi, yi] = ISLAND[i];
    const [xj, yj] = ISLAND[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
function drawMap() {
  const map = $('#dotmap');
  map.replaceChildren();
  for (let y = 4; y < 118; y += 3.6) {
    for (let x = 4; x < 138; x += 3.6) if (inside(x, y)) map.append(svg('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 1.1, class: 'dot' }));
  }
  PINS.forEach(([n, x, y], i) => {
    map.append(
      svg('circle', { cx: x, cy: y, r: 2.6, class: `pulse d${i}` }),
      svg('circle', { cx: x, cy: y, r: 1.8, class: 'p' }),
      svg('text', { x: x + 3.4, y: y + 1.4, class: 'lbl' }, T(`City ${n}`, `${n} 市`)),
    );
  });
}

/* 轮播 */
const slides = $$('.slide');
let si = 0;
let timer;
function go(i) {
  slides[si].classList.remove('on');
  si = (i + slides.length) % slides.length;
  slides.forEach((s, j) => { s.inert = j !== si; });
  slides[si].classList.add('on');
  $('#count').textContent = `${si + 1}/${slides.length}`;
  schedule();
}
const hero = $('.hero');
let paused = false;
let hovered = false;
function schedule() {
  clearTimeout(timer);
  const bar = $('#bar');
  bar.classList.remove('run');
  if (reduce || paused || hovered) return;
  void bar.offsetWidth;
  bar.classList.add('run');
  timer = setTimeout(() => go(si + 1), 6000);
}
function setPaused(value) {
  paused = value;
  $('#pause').setAttribute('aria-pressed', String(paused));
  $('#pause').textContent = paused ? '▶' : '❚❚';
  schedule();
}
const hover = (value) => { hovered = value; schedule(); };
hero.addEventListener('mouseenter', () => hover(true));
hero.addEventListener('mouseleave', () => hover(false));
// 键盘焦点出现在轮播里就停住，直到用户自己点播放。每次进入只停一次。
let keyboard = false;
hero.addEventListener('focusin', (e) => {
  if (!hero.contains(e.relatedTarget)) keyboard = false;
  if (!keyboard && e.target.matches(':focus-visible')) {
    keyboard = true;
    setPaused(true);
  }
});
$('#pause').addEventListener('click', () => setPaused(!paused));
$('#prev').addEventListener('click', () => go(si - 1));
$('#next').addEventListener('click', () => go(si + 1));

/* 导航 */
const menu = $('#menu');
const burger = $('#burger');
const toggleMenu = (open) => {
  menu.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', String(open));
};
burger.addEventListener('click', () => toggleMenu(!menu.classList.contains('open')));
const links = $$('.menu a');
links.forEach((a) => a.addEventListener('click', () => toggleMenu(false)));
const spy = new IntersectionObserver(
  (entries) => entries.forEach((e) => { if (e.isIntersecting) links.forEach((a) => a.classList.toggle('on', a.hash === `#${e.target.id}`)); }),
  { rootMargin: '-45% 0px -50% 0px' },
);
links.forEach((a) => spy.observe($(a.hash)));

/* 滚动出现、数字滚动、流程点亮 */
const reveal = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.replace('wait', 'in'); reveal.unobserve(e.target); }
}), { threshold: 0.12 });
$$('.rv').forEach((el) => { el.classList.add('wait'); reveal.observe(el); });
const counter = new IntersectionObserver((entries) => entries.forEach((e) => {
  if (!e.isIntersecting) return;
  counter.unobserve(e.target);
  if (reduce) return;
  const el = e.target;
  const end = Number(el.dataset.count);
  let start;
  const tick = (now) => {
    start ??= now;
    const p = Math.min((now - start) / 1200, 1);
    el.textContent = Math.round(end * (1 - (1 - p) ** 3)).toLocaleString('en-GB');
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}), { threshold: 0.5 });
$$('[data-count]').forEach((el) => counter.observe(el));
const timeline = new IntersectionObserver((entries) => {
  if (!entries.some((e) => e.isIntersecting)) return;
  $$('.tl').forEach((t, i) => setTimeout(() => t.classList.add('on'), reduce ? 0 : i * 220));
  timeline.disconnect();
}, { threshold: 0.3 });
timeline.observe($('#timeline'));

/* 门店形态 */
const pick = (buttons, chosen) => buttons.forEach((b) => {
  b.classList.toggle('on', b === chosen);
  b.setAttribute('aria-pressed', String(b === chosen));
});
$$('.tabs button').forEach((b) => b.addEventListener('click', () => {
  pick($$('.tabs button'), b);
  $$('.fmt-panel').forEach((p) => p.classList.toggle('on', p.id === `tab-${b.dataset.tab}`));
}));

/* 地区：状态、示例名额、已占、城市 */
const DATA = {
  nw: ['open', 10, 0, ['A']], n: ['open', 10, 0, ['A']], ne: ['limited', 10, 8, ['B']],
  w: ['open', 10, 0, ['E']], c: ['limited', 20, 15, ['D']], e: ['full', 10, 10, ['C']],
  sw: ['open', 10, 0, ['E']], s: ['full', 10, 10, ['F']], se: ['limited', 10, 5, ['F']],
};
const STATUS = { open: ['Open', '开放招募'], limited: ['Limited', '名额有限'], full: ['Full', '名额已满'] };
const filters = new Set(Object.keys(STATUS));
let region = 'c';
function renderTiles() {
  $('#tilemap').replaceChildren(...Object.entries(DATA).map(([id, [status]]) => {
    const b = node('button', { type: 'button', className: `reg ${status}${id === region ? ' sel' : ''}${filters.has(status) ? '' : ' dim'}` },
      node('b', {}, id.toUpperCase()), node('span', {}, label(REGIONS, id)));
    b.dataset.region = id;
    b.setAttribute('aria-pressed', String(id === region));
    b.setAttribute('aria-label', `${label(REGIONS, id)} · ${label(STATUS, status)}`);
    b.addEventListener('click', () => {
      region = id;
      renderTiles();
      renderCard();
      $(`#tilemap [data-region="${id}"]`).focus();
    });
    return b;
  }));
}
function renderCard() {
  const [status, places, taken, cities] = DATA[region];
  const apply = node('a', { className: 'btn', href: '#apply' }, T(`Apply for ${label(REGIONS, region)}`, `申请${label(REGIONS, region)}`));
  apply.addEventListener('click', () => {
    $('#regionSel').value = region;
    $('#regionSel').closest('.f').classList.remove('err');
  });
  const kv = [[places, T('sample places', '示例名额')], [taken, T('taken', '已占用')], [places - taken, T('left', '剩余')]];
  $('#regcard').replaceChildren(
    node('span', { className: `st ${status}` }, label(STATUS, status)),
    node('h3', {}, label(REGIONS, region)),
    node('p', {}, status === 'full'
      ? T('All sample places here are taken. You can still register an interest.', '这里的示例名额已占满，仍可以登记意向。')
      : T('Sample places are available in this region.', '该地区还有示例名额。')),
    node('div', { className: 'kv' }, ...kv.map(([n, t]) => node('div', {}, node('b', {}, String(n)), node('span', {}, t)))),
    node('div', { className: 'cities' }, ...cities.map((c) => node('span', {}, T(`City ${c} (made up)`, `${c} 市（虚构）`)))),
    apply,
    node('p', { className: 'note' }, node('span', { className: 'sample' }, T('sample', '示例')), ' ', T('All availability figures are invented.', '名额数据全部为虚构。')),
  );
}
$$('#legend button').forEach((b) => b.addEventListener('click', () => {
  const f = b.dataset.f;
  if (filters.has(f)) filters.delete(f); else filters.add(f);
  if (!filters.size) Object.keys(STATUS).forEach((k) => filters.add(k));
  $$('#legend button').forEach((x) => x.setAttribute('aria-pressed', String(filters.has(x.dataset.f))));
  renderTiles();
}));

/* 测算器：参数全部是虚构的示例值 */
const PRESETS = {
  full: { cups: 300, price: 3, rent: 3000, inv: 100000, staff: 8000 },
  window: { cups: 200, price: 3, rent: 2000, inv: 60000, staff: 5000 },
  counter: { cups: 100, price: 3, rent: 1000, inv: 30000, staff: 3000 },
};
let format = 'full';
function calc() {
  const [cups, price, rent, inv] = ['cups', 'price', 'rent', 'inv'].map((id) => Number($(`#${id}`).value));
  const { staff } = PRESETS[format];
  $('#o-cups').textContent = cups;
  $('#o-price').textContent = `£${price.toFixed(2)}`;
  $('#o-rent').textContent = gbp(rent);
  $('#o-inv').textContent = gbp(inv);
  const revenue = cups * price * 30;
  const ingredients = revenue * 0.3;
  const fees = revenue * 0.07;
  const other = revenue * 0.05 + 500;
  const cost = ingredients + fees + staff + rent + other;
  const profit = revenue - cost;
  $('#r-rev').textContent = gbp(revenue);
  $('#r-cost').textContent = gbp(cost);
  $('#r-pay').textContent = profit > 0 ? `${Math.ceil(inv / profit)} ${T('months', '个月')}` : T('No profit at these settings', '按此参数无法盈利');
  const parts = [[T('Ingredients', '原料'), ingredients], [T('Staff', '人力'), staff], [T('Rent', '租金'), rent], [T('Fees and marketing', '服务费与推广'), fees], [T('Other', '其他'), other], [T('Profit', '利润'), Math.max(profit, 0)]];
  const total = parts.reduce((a, [, v]) => a + v, 0) || 1;
  $('#stack').replaceChildren(...parts.map(([, v], i) => {
    const seg = node('i', { className: `c${i}` });
    seg.style.width = `${((v / total) * 100).toFixed(1)}%`;
    return seg;
  }));
  $('#stackl').replaceChildren(...parts.map(([name, v], i) => node('span', {}, node('em', { className: `c${i}` }), `${name} ${Math.round((v / total) * 100)}%`)));
}
$$('#cfmt button').forEach((b) => b.addEventListener('click', () => {
  format = b.dataset.k;
  pick($$('#cfmt button'), b);
  for (const id of ['cups', 'price', 'rent', 'inv']) $(`#${id}`).value = PRESETS[format][id];
  calc();
}));
['cups', 'price', 'rent', 'inv'].forEach((id) => $(`#${id}`).addEventListener('input', calc));

/* 常见问题 */
$$('.qa button').forEach((b) => b.addEventListener('click', () => {
  b.setAttribute('aria-expanded', String(b.parentElement.classList.toggle('open')));
}));
function search() {
  const q = $('#faqq').value.trim().toLowerCase();
  let any = false;
  $$('.qa').forEach((qa) => {
    const hit = !q || qa.textContent.toLowerCase().includes(q);
    qa.classList.toggle('hide', !hit);
    if (hit) any = true;
    if (q && hit) {
      qa.classList.add('open');
      $('button', qa).setAttribute('aria-expanded', 'true');
    }
  });
  $('#nores').classList.toggle('show', !any);
}
$('#faqq').addEventListener('input', search);

/* 表单 */
function validate(scope) {
  let ok = true;
  for (const input of $$('[required]', scope)) {
    const value = input.value.trim();
    const bad = !value || (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value));
    input.closest('.f').classList.toggle('err', bad);
    if (bad) ok = false;
  }
  if (!ok) $('.err input, .err select', scope)?.focus();
  return ok;
}
/** 返回 false 表示只存进了内存，后台页看不到。 */
const addLead = (lead) => saveLeads([{ createdAt: new Date().toISOString(), status: 'new', ...lead }, ...loadLeads()]);
const makeRef = () => `DEMO-${Date.now().toString(36).toUpperCase().slice(-6)}`;

const form = $('#af');
let step = 1;
let sent = false;
form.addEventListener('input', (e) => e.target.closest('.f')?.classList.remove('err'));
function fillOptions() {
  const sel = $('#regionSel');
  const chosen = sel.value;
  sel.replaceChildren(new Option(T('Please select', '请选择'), ''), ...Object.keys(REGIONS).map((id) => new Option(label(REGIONS, id), id)));
  sel.value = chosen;
  const fmt = $('#formatSel');
  const current = fmt.value || 'unsure';
  fmt.replaceChildren(...Object.keys(FORMATS).map((id) => new Option(label(FORMATS, id), id)));
  fmt.value = current;
}
const data = () => Object.fromEntries(new FormData(form).entries());
function fillReview() {
  const d = data();
  const rows = [
    [T('Name', '姓名'), `${d.first} ${d.last}`], [T('Email', '邮箱'), d.email], [T('Phone', '电话'), d.phone],
    [T('Region', '地区'), label(REGIONS, d.region)], [T('Format', '形态'), label(FORMATS, d.format)],
    [T('Funds', '资金'), d.capital], [T('Stores', '门店数'), d.units], [T('Site', '铺位'), label(SITE, d.site)],
  ];
  $('#review').replaceChildren(...rows.flatMap(([k, v]) => [node('dt', {}, k), node('dd', {}, v || '—')]));
}
function show(s) {
  step = s;
  $$('.stepf').forEach((f) => f.classList.toggle('on', Number(f.dataset.step) === s));
  $$('#sideSteps li').forEach((li, i) => {
    li.classList.toggle('on', !sent && i + 1 === s);
    li.classList.toggle('done', sent || i + 1 < s);
  });
  $('#progbar').style.width = `${(s / 3) * 100}%`;
  $('#back').hidden = s === 1;
  $('#fwd-label').textContent = s < 3 ? T('Continue', '下一步') : T('Submit', '提交');
  if (s === 3) fillReview();
}
/** 用户换步骤时把焦点移到新步骤的标题，键盘和读屏可以接着往下走。 */
const turn = (s) => {
  show(s);
  $(`.stepf[data-step="${s}"] h3`).focus();
};
$('#back').addEventListener('click', () => turn(step - 1));
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (step < 3) {
    if (validate($(`.stepf[data-step="${step}"]`))) turn(step + 1);
    return;
  }
  const consent = $('#consent1');
  $('#c1').classList.toggle('err', !consent.checked);
  if (!consent.checked) return;
  const d = data();
  const ref = makeRef();
  const kept = addLead({ ref, type: 'application', name: `${d.first} ${d.last}`.trim(), email: d.email, phone: d.phone, region: d.region, format: d.format, capital: d.capital, units: d.units, site: d.site, language: d.lang, marketing: $('#consent2').checked ? 'yes' : 'no', notes: d.exp || '' });
  sent = true;
  form.hidden = true;
  $('.prog').hidden = true;
  $('#refno').textContent = ref;
  $('#kept').hidden = !kept;
  $('#lost').hidden = kept;
  $('#success .go').hidden = !kept;
  $('#success').classList.add('show');
  show(3);
  $('#success h3').focus();
});

/* 回电抽屉 */
const drawer = $('#drawer');
let opener;
const behind = () => [topbar, $('#top'), $('footer'), $('#sidetab'), $('#cookie')];
function openDrawer() {
  opener = document.activeElement;
  behind().forEach((el) => { el.inert = true; });
  drawer.inert = false;
  document.body.classList.add('drawer-open');
  setTimeout(() => $('#dx').focus(), 50);
}
function closeDrawer() {
  if (!document.body.classList.contains('drawer-open')) return;
  document.body.classList.remove('drawer-open');
  drawer.inert = true;
  behind().forEach((el) => { el.inert = false; });
  opener?.focus();
}
$('#sidetab').addEventListener('click', openDrawer);
$('#mask').addEventListener('click', closeDrawer);
$('#dx').addEventListener('click', closeDrawer);
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  closeDrawer();
  toggleMenu(false);
});
const quick = $('#qf');
quick.addEventListener('input', (e) => e.target.closest('.f')?.classList.remove('err'));
quick.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!validate(quick)) return;
  const consent = $('#qconsent');
  $('#qc').classList.toggle('err', !consent.checked);
  if (!consent.checked) return;
  const d = Object.fromEntries(new FormData(quick).entries());
  addLead({ ref: makeRef(), type: 'callback', name: d.name, phone: d.phone, email: '', region: d.city, format: '', capital: '', units: '', site: '', language: lang, marketing: 'no', notes: '' });
  $$('input, button', quick).forEach((el) => { el.disabled = true; });
  $('#qok').classList.add('show');
});

/* Cookie 弹窗只做样子：不写任何东西 */
const cookie = $('#cookie');
$$('[data-ck]', cookie).forEach((b) => b.addEventListener('click', () => {
  if (b.dataset.ck === 'more' && !cookie.classList.contains('more')) { cookie.classList.add('more'); return; }
  cookie.classList.remove('show', 'more');
}));
$('#cookieLink').addEventListener('click', () => cookie.classList.add('show'));
setTimeout(() => cookie.classList.add('show'), 1200);

initLang(() => {
  drawMap();
  renderTiles();
  renderCard();
  fillOptions();
  calc();
  search();
  show(step);
});
go(0);
