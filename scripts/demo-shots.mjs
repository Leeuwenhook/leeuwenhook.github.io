// 给示例页截图，生成项目页和首页卡片用的 public/img/franchise-*.webp。改了示例页后先 pnpm build，再运行：pnpm shots
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';
import { webpEncoder } from './webp.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const { origin, close } = await serve(`${root}/dist`);
const browser = await chromium.launch();
const webp = await webpEncoder(browser);

for (const lang of ['en', 'zh']) {
  for (const [name, path] of [['franchise-demo', '/demo/franchise/'], ['franchise-admin', '/demo/franchise/leads/']]) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 770 }, reducedMotion: 'reduce' });
    // 固定到一个一看就是示例的日期。
    await page.clock.setFixedTime(new Date('2099-01-09T10:00:00Z'));
    await page.goto(`${origin}${path}?lang=${lang}`, { waitUntil: 'networkidle' });
    if (name === 'franchise-admin') await page.click('#seed');
    else {
      await page.waitForSelector('#cookie.show');
      await page.click('[data-ck="reject"]');
    }
    await page.evaluate(() => document.fonts.ready);
    const png = await page.screenshot();
    await writeFile(`${root}/public/img/${name}-${lang}.webp`, await webp(png, 1440, 770));
    await writeFile(`${root}/public/img/${name}-${lang}-760.webp`, await webp(png, 760, 406));
    await page.close();
  }
}
await browser.close();
close();
