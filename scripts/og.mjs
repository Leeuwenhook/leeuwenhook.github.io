// 生成分享图 public/og-en.png 和 og-zh.png。改了姓名或标语后先 pnpm build，再运行：pnpm og
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const { origin, close } = await serve(`${root}/dist`);
const browser = await chromium.launch();
for (const [lang, path] of [['en', '/'], ['zh', '/zh/']]) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(origin + path, { waitUntil: 'networkidle' });
  // 直接用首页开场，只留标题和终端。
  await page.addStyleTag({
    content: `.top,.foot,.block,.btns,.skip{display:none!important}.wrap{max-width:none;padding:0 72px}
    .intro{height:630px;padding:0;grid-template-columns:1.25fr 1fr;gap:56px}.intro h1{font-size:68px}.intro>div:first-child p{display:none}.term{font-size:17px;padding:26px}`,
  });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${root}/public/og-${lang}.png` });
}
await browser.close();
close();
