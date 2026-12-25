// 代替 next/link：整页跳转到对应的静态页面；演示里没有的页面点开后给出说明。
import { toDemo } from './routes.js';

export default function Link({ href, prefetch, replace, scroll, ...rest }) {
  const to = toDemo(String(href));
  return to === null ? <a {...rest} href="#demo" data-demo-na="" /> : <a {...rest} href={to} />;
}
