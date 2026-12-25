// 原站地址 ↔ 演示地址。常量由构建脚本按版本写入。
export const BASE = __SILK_BASE__; // 如 /demo/silk/a/
const PREFIX = __SILK_PREFIX__; // 原站里这一版的前缀，如 /a
const KNOWN = new Set(__SILK_ROUTES__); // 演示里有的页面：''、shop、design、shop/<slug>

/** 返回演示地址；演示里没有的页面返回 null。站内锚点原样返回。 */
export function toDemo(href) {
  if (!href.startsWith('/')) return href;
  const [, path, rest] = /^([^?#]*)(.*)$/.exec(href);
  if (PREFIX && path !== PREFIX && !path.startsWith(`${PREFIX}/`)) return null;
  const sub = path.slice(PREFIX.length).replace(/^\/|\/$/g, '');
  return KNOWN.has(sub) ? BASE + (sub && `${sub}/`) + rest : null;
}

/** 当前页面在演示里的相对路径。 */
export const subPath = () => location.pathname.slice(BASE.length).replace(/index\.html$/, '').replace(/^\/|\/$/g, '');
export const fromDemo = () => `${PREFIX}${subPath() && `/${subPath()}`}` || '/';
