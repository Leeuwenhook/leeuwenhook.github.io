// 每个演示页顶部的说明条（HTML 在 src/pages/demo/silk/）：按来路切换中英文、给出“这里不能用”的提示。
const KEY = 'silk-demo-lang';

function language() {
  const asked = new URLSearchParams(location.search).get('lang');
  const valid = asked === 'zh' || asked === 'en' ? asked : null;
  try {
    if (valid) sessionStorage.setItem(KEY, valid);
    return valid ?? sessionStorage.getItem(KEY) ?? 'en';
  } catch {
    return valid ?? 'en';
  }
}

const lang = language();

export function showNote() {
  const note = document.querySelector('.silk-note');
  note.hidden = false;
  clearTimeout(showNote.timer);
  showNote.timer = setTimeout(() => (note.hidden = true), 4000);
}

/** toDemo 把原站地址换成演示地址；TanStack 两版没有普通表单，不用传。 */
export function initBar(toDemo) {
  if (lang === 'zh') {
    for (const el of document.querySelectorAll('[data-zh]')) {
      el.textContent = el.dataset.zh;
      el.lang = 'zh-CN';
    }
    for (const el of document.querySelectorAll('[data-href-zh]')) el.setAttribute('href', el.dataset.hrefZh);
  }
  document.addEventListener('click', (event) => {
    if (!event.target.closest('[data-demo-na]')) return;
    event.preventDefault();
    showNote();
  });
  // 表单不提交到任何地方。站内的搜索和筛选改成带参数打开静态页面。
  addEventListener('submit', (event) => {
    if (event.defaultPrevented) return;
    event.preventDefault();
    const action = event.target.getAttribute('action');
    const to = action?.startsWith('/') && toDemo?.(action);
    if (!to) return showNote();
    const query = new URLSearchParams([...new FormData(event.target)].filter(([, value]) => value));
    location.assign(query.size ? `${to}?${query}` : to);
  });
}
