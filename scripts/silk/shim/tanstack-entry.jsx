// Lovable 和 Base44 两版的浏览器入口：只在浏览器里运行 TanStack Router，不做服务器渲染。
// __SILK_IMPORTS__ 由构建脚本按版本写入（字体和样式）。
__SILK_IMPORTS__
import { QueryClient } from '@tanstack/react-query';
import { RouterProvider, createRouter } from '@tanstack/react-router';
import { createRoot } from 'react-dom/client';
import { routeTree } from '@/routeTree.gen';
import { initBar } from './bar.js';

const router = createRouter({
  routeTree,
  basepath: __SILK_BASE__.slice(0, -1),
  trailingSlash: 'always',
  context: { queryClient: new QueryClient() },
  scrollRestoration: true,
});
router.subscribe('onRendered', () => {
  const title = router.state.matches.flatMap((match) => match.meta ?? []).findLast((meta) => meta?.title)?.title;
  if (title) document.title = `${title} · Design demo`;
});

initBar();
createRoot(document.getElementById('root')).render(<RouterProvider router={router} />);
