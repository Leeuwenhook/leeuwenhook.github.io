// 给真丝方巾六版演示的首页截图，生成案例页和首页卡片用的 public/img/silk-*.webp。
// 重新生成演示后先 pnpm build，再运行：pnpm shots:silk
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';
import { webpEncoder } from './webp.mjs';
import routes from '../src/data/silk-routes.json' with { type: 'json' };

const root = fileURLToPath(new URL('..', import.meta.url));
const { origin, close } = await serve(`${root}/dist`);
const browser = await chromium.launch();
const webp = await webpEncoder(browser);

for (const version of Object.keys(routes)) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  await page.goto(`${origin}/demo/silk/${version}/`, { waitUntil: 'networkidle' });
  // 截图只留设计本身；演示页上的说明条不拍进去。
  await page.evaluate(async () => {
    document.querySelector('.silk-bar').remove();
    for (const img of document.images) img.loading = 'eager';
    await Promise.all([...document.images].map((img) => img.decode().catch(() => {})));
    await document.fonts.ready;
  });
  await writeFile(`${root}/public/img/silk-${version}.webp`, await webp(await page.screenshot(), 960, 600));
  await page.close();
}
await browser.close();
close();
