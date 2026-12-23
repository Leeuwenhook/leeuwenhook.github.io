import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import { SITE_URL } from './src/site.config.mjs';

export default defineConfig({
  site: SITE_URL,
  output: 'static',
  integrations: [sitemap({ filter: (url) => new URL(url).pathname !== '/404/' && new URL(url).pathname !== '/404.html' && !new URL(url).pathname.startsWith('/demo/') })],
  trailingSlash: 'always',
  // 样式和脚本都输出成独立文件，CSP 不需要 unsafe-inline。
  build: { format: 'directory', inlineStylesheets: 'never' },
  devToolbar: { enabled: false },
  // 小文件也不内联成 data: URL，CSP 只允许同源字体和图片。
  vite: { build: { assetsInlineLimit: 0 } },
});
