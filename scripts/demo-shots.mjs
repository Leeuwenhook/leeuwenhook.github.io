// 给示例页截图，生成项目页和首页卡片用的 public/img/franchise-*.webp。改了示例页后先 pnpm build，再运行：pnpm shots
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const { origin, close } = await serve(`${root}/dist`);
const browser = await chromium.launch();
// 画布导出的 WebP 会带一个色彩配置块（ICCP），按 RIFF 结构去掉它，输出不带任何元数据。
const strip = (file) => {
  const chunks = [];
  for (let at = 12; at < file.length; ) {
    const size = file.readUInt32LE(at + 4);
    const chunk = Buffer.from(file.subarray(at, at + 8 + size + (size % 2)));
    const type = chunk.toString('latin1', 0, 4);
    if (type === 'VP8X') chunk[8] &= ~0x2c; // 清掉 ICC、EXIF、XMP 标志位
    if (!['ICCP', 'EXIF', 'XMP '].includes(type)) chunks.push(chunk);
    at += chunk.length;
  }
  const body = Buffer.concat([Buffer.from('WEBP'), ...chunks]);
  const head = Buffer.alloc(8);
  head.write('RIFF');
  head.writeUInt32LE(body.length, 4);
  return Buffer.concat([head, body]);
};
// 用浏览器自己的画布缩放并转成 WebP。
const canvas = await browser.newPage();
const webp = async (png, width, height) => {
  const url = await canvas.evaluate(async ({ data, width, height }) => {
    const img = new Image();
    img.src = data;
    await img.decode();
    const c = Object.assign(document.createElement('canvas'), { width, height });
    const ctx = c.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, width, height);
    return c.toDataURL('image/webp', 0.82);
  }, { data: `data:image/png;base64,${png.toString('base64')}`, width, height });
  return strip(Buffer.from(url.split(',')[1], 'base64'));
};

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
