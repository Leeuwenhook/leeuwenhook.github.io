// 按页面实际用到的汉字裁剪思源黑体（Noto Sans SC，OFL 许可），结果提交到 src/assets/fonts/。
// 改了中文文案、构建提示缺字时运行：pnpm fonts。需要联网下载一次原字体，之后用 .cache/。
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import subsetFont from 'subset-font';

const root = fileURLToPath(new URL('..', import.meta.url));
const out = join(root, 'src/assets/fonts');
const cache = join(root, '.cache');
const source = 'https://cdn.jsdelivr.net/npm/@expo-google-fonts/noto-sans-sc@0.4.4';
const files = { 400: '400Regular/NotoSansSC_400Regular.ttf', 700: '700Bold/NotoSansSC_700Bold.ttf' };

const used = new Set();
for (const entry of await readdir(join(root, 'src'), { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || !/\.(ts|js|astro)$/.test(entry.name)) continue;
  const text = await readFile(join(entry.parentPath, entry.name), 'utf8');
  for (const ch of text) if (/[⺀-鿿豈-﫿＀-￯　-〿]/u.test(ch)) used.add(ch);
}
const chars = [...used].sort().join('');

await mkdir(out, { recursive: true });
await mkdir(cache, { recursive: true });
for (const [weight, path] of Object.entries(files)) {
  const local = join(cache, `noto-sans-sc-${weight}.ttf`);
  let font;
  try {
    font = await readFile(local);
  } catch {
    const res = await fetch(`${source}/${path}`);
    if (!res.ok) throw new Error(`${res.status} ${path}`);
    font = Buffer.from(await res.arrayBuffer());
    await writeFile(local, font);
  }
  const woff2 = await subsetFont(font, chars, { targetFormat: 'woff2' });
  await writeFile(join(out, `noto-sans-sc-${weight}.woff2`), woff2);
  console.log(`noto-sans-sc-${weight}.woff2  ${(woff2.length / 1024).toFixed(0)} KB`);
}
await writeFile(join(out, 'chars.txt'), chars);
console.log(`${used.size} 个字符`);
