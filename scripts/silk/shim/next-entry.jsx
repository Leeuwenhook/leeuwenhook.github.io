// Next.js 四版共用的浏览器入口：按地址挑页面组件，原样渲染。__SILK_IMPORTS__ 由构建脚本按版本写入。
__SILK_IMPORTS__
import { Component } from 'react';
import { createRoot } from 'react-dom/client';
import { initBar } from './bar.js';
import { useLocationKey } from './navigation.js';
import { subPath, toDemo } from './routes.js';

class Missing extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <p>This page is not part of the demo.</p> : this.props.children;
  }
}

function App() {
  const key = useLocationKey();
  const sub = subPath();
  const slug = sub.startsWith('shop/') ? sub.slice(5) : null;
  const Page = slug ? Product : sub === 'shop' ? Shop : sub === 'design' ? Design : Home;
  return (
    <Layout>
      <Missing key={key}>
        <Page key={key} params={{ slug }} searchParams={Object.fromEntries(new URLSearchParams(location.search))} />
      </Missing>
    </Layout>
  );
}

initBar(toDemo);
createRoot(document.getElementById('root')).render(<App />);
// 页面内容是脚本画出来的，带锚点打开时要等画完再跳过去。
if (location.hash) requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView()));
