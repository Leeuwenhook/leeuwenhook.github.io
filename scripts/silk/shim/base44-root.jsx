// 代替 Base44 版的 __root.jsx：去掉登录状态、平台脚本、提示组件和 Google Fonts 链接。
import { Outlet, createRootRoute } from "@tanstack/react-router";
import { NotFound } from "@/components/NotFound";
import Layout from "@/components/Layout";

export const Route = createRootRoute({
  component: () => (
    <Layout>
      <Outlet />
    </Layout>
  ),
  notFoundComponent: () => <NotFound />,
});
