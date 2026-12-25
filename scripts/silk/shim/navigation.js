// 代替 next/navigation。只有代码里的 router.push（首页传图后进工作台）在页内切换，
// 这样刚选的图片还留在内存里；点链接一律整页加载。
import { useSyncExternalStore } from 'react';
import { showNote } from './bar.js';
import { fromDemo, toDemo } from './routes.js';

const listeners = new Set();
const subscribe = (listener) => {
  listeners.add(listener);
  addEventListener('popstate', listener);
  return () => {
    listeners.delete(listener);
    removeEventListener('popstate', listener);
  };
};

export const useLocationKey = () => useSyncExternalStore(subscribe, () => location.pathname + location.search);
export const usePathname = () => {
  useLocationKey();
  return fromDemo();
};

const push = (href) => {
  const to = toDemo(href);
  if (to === null) return showNote();
  history.pushState(null, '', to);
  scrollTo(0, 0);
  listeners.forEach((listener) => listener());
};
const router = { push, replace: push, back: () => history.back(), refresh: () => {}, prefetch: () => {} };
export const useRouter = () => router;

export function notFound() {
  throw new Error('not-found');
}
export const redirect = push;
