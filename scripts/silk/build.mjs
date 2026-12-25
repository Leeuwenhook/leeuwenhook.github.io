// 把真丝方巾网站的六版设计编译成纯静态的可点击演示。页面组件和样式来自原仓库（只读），
// 这里只替换服务器部分、去掉公司信息和外部请求。
//
//   SILK_STORE=<silk-scarf-store 仓库> SILK_EXPORTS=<Lovable / Base44 导出目录> node scripts/silk/build.mjs
//
// 产物：public/demo/silk/（脚本、样式、字体、图片）和 src/data/silk-routes.json（页面清单）。
// 依赖装在系统临时目录里，结束后删掉。页面外壳在 src/pages/demo/silk/。
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const app = join(here, '../..');
const out = join(app, 'public/demo/silk');
const { SILK_STORE: store, SILK_EXPORTS: exported } = process.env;
if (!store || !exported) throw new Error('需要环境变量 SILK_STORE 和 SILK_EXPORTS');

/** 演示里用的虚构店名。原名从源仓库的配置里读出来，不写在这个脚本里（脚本会进公开仓库）。 */
const SHOP = ['Fen', 'Tern'];
const BRAND = `${SHOP.join(' & ')} Silk`;
const work = mkdtempSync(join(tmpdir(), 'silk-demos-'));
process.on('exit', () => rmSync(work, { recursive: true, force: true }));

const read = (file) => readFileSync(file, 'utf8');
const write = (file, text) => {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
};
const walk = (dir) => readdirSync(dir, { recursive: true }).map((f) => join(dir, f)).filter((f) => statSync(f).isFile());
/** 改一处源码。原文对不上就停下，避免悄悄漏改。 */
function patch(file, pattern, replacement) {
  const text = read(file);
  const next = text.replace(pattern, replacement);
  if (next === text) throw new Error(`没有匹配到要改的内容：${file} ${pattern}`);
  write(file, next);
}

/* ---------- 取源码、装依赖 ---------- */

for (const [set, deps] of [['tw4', 'deps-tw4'], ['tw3', 'deps-tw3']]) {
  cpSync(join(here, deps, 'package.json'), join(work, set, 'package.json'));
  execFileSync('npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund', '--loglevel=error'], { cwd: join(work, set), stdio: 'inherit' });
}

const archive = (ref, to, extra = []) => {
  mkdirSync(to, { recursive: true });
  const tar = execFileSync('git', ['-C', store, 'archive', ref, 'src', 'config', 'public/images', ...extra], { maxBuffer: 1 << 28 });
  execFileSync('tar', ['-x', '-C', to], { input: tar });
};
const variants = join(work, 'variants-src');
const gemini = join(work, 'gemini-src');
archive('design-variants-final', variants);
archive('2f682f1', gemini, ['scripts']);
const lovable = join(work, 'tw4/lovable');
const base44 = join(work, 'tw3/base44');
cpSync(join(exported, 'lovable/src'), join(lovable, 'src'), { recursive: true });
cpSync(join(exported, 'base44/src'), join(base44, 'src'), { recursive: true });
for (const file of ['tailwind.config.js', 'postcss.config.js']) cpSync(join(exported, 'base44', file), join(base44, file));

/* ---------- 换店名 ---------- */

const named = read(join(variants, 'config/site.ts')).match(/^\s*brand: "(\w+) & (\w+) Silk",/m);
if (!named) throw new Error('config/site.ts 里的店名格式变了，换名规则要跟着改');
const [, first, second] = named;
/** 原名的各种写法：& / &amp; / and / 标签包着的 &，以及键名里的连字符写法。 */
const oldName = new RegExp(`\\b${first}(\\s*(?:&amp;|&|and|<i>&</i>)\\s*|-and-|-)${second}\\b`, 'gi');
const recase = (word, like) => (like === like.toUpperCase() ? word.toUpperCase() : like === like.toLowerCase() ? word.toLowerCase() : word);
const rename = (text) => text.replace(oldName, (match, joint) => {
  const like = match.slice(0, first.length);
  return `${recase(SHOP[0], like)}${joint}${recase(SHOP[1], like)}`;
});
for (const root of [variants, gemini, lovable, base44]) {
  for (const file of walk(root)) {
    if (!/\.(tsx?|jsx?|mjs|css|html|svg|json)$/.test(file)) continue;
    const text = read(file);
    const next = rename(text);
    if (next !== text) write(file, next);
  }
}
// Gemini 版的配色变量用原名里的词起名，一并改掉。
const colourName = new RegExp(`(?<=-)${second.toLowerCase()}(?![a-z])`, 'g');
for (const file of walk(join(gemini, 'src'))) {
  if (!/\.(tsx?|jsx?|css)$/.test(file)) continue;
  const text = read(file);
  if (colourName.test(text)) write(file, text.replace(colourName, 'leaf'));
}

// 有一张礼盒图把店名画在腰封上，用改过名的脚本重画；同一脚本里的其他图保留仓库原件。
const panels = join(gemini, 'public/images/gemini');
cpSync(panels, join(work, 'panels'), { recursive: true });
execFileSync('ln', ['-s', join(work, 'tw4/node_modules'), join(work, 'node_modules')]);
execFileSync(process.execPath, ['scripts/generate-gemini-panels.mjs'], { cwd: gemini, stdio: 'inherit' });
const redrawn = readFileSync(join(panels, 'trade-boxed.webp'));
cpSync(join(work, 'panels'), panels, { recursive: true });
writeFileSync(join(panels, 'trade-boxed.webp'), redrawn);

/* ---------- 共享图片：重新压缩，不带任何元数据 ---------- */

const sharp = createRequire(join(work, 'tw4/package.json'))('sharp');
rmSync(out, { recursive: true, force: true });
const images = [
  ...['products', 'designs', 'sample-artwork.png'].map((name) => [variants, name]),
  ...['gemini', 'panels/journal-artwork.webp', 'panels/journal-care.webp', 'panels/journal-momme.webp'].map((name) => [gemini, name]),
];
for (const [root, name] of images) {
  const from = join(root, 'public/images', name);
  for (const file of statSync(from).isDirectory() ? walk(from) : [from]) {
    if (/designs[\\/]thumb-/.test(file)) continue; // 原站的设计稿截图，演示里用不到
    const to = join(out, 'img', file.slice(join(root, 'public/images').length + 1));
    mkdirSync(dirname(to), { recursive: true });
    // 即使重新编码后更大也不退回原文件：原文件可能带 EXIF 等元数据。
    const image = sharp(file).rotate();
    writeFileSync(to, await (file.endsWith('.png') ? image.png({ palette: true }) : image.webp({ quality: 72, effort: 6 })).toBuffer());
  }
}

/* ---------- 改源码 ---------- */

const imagePaths = (dir) => {
  for (const file of walk(dir)) {
    if (!/\.(tsx?|jsx?|css)$/.test(file)) continue;
    const text = read(file);
    // 第二个分支是 srcSet 里逗号后面的地址。
    const next = text.replace(/(["'`(]|, )\/images\//g, '$1/demo/silk/img/');
    if (next !== text) write(file, next);
  }
};

const reexport = (file, names) => write(file, `export { ${names} } from "@/lib/demo";\n`);

function prepareNext(dir) {
  const src = join(dir, 'src');
  cpSync(join(here, 'shim'), join(src, '_shim'), { recursive: true });
  cpSync(join(here, 'shim/upload-field.tsx'), join(src, 'components/upload-field.tsx'));
  cpSync(join(here, 'shim/server.ts'), join(src, 'lib/demo.ts'));
  reexport(join(src, 'lib/session.ts'), 'cartId, viewer, currentCustomer');
  reexport(join(src, 'lib/cart.ts'), 'cartCount');
  reexport(join(src, 'lib/settings.ts'), 'getPricing');
  reexport(join(src, 'lib/designs.ts'), 'findDesignFor');
  reexport(join(src, 'lib/uploads.ts'), 'findUploadFor');
  reexport(join(src, 'lib/email.ts'), 'siteUrl');
  reexport(join(src, 'app/actions/basket.ts'), 'addProductAction, designAction');
  reexport(join(src, 'app/actions/forms.ts'), 'newsletterAction, quoteAction');

  const catalogue = join(src, 'lib/catalogue.ts');
  patch(catalogue, /^import .*\n(?=import)/m, '');
  patch(catalogue, /^import .*\n/m, 'import type { schema } from "./db";\nimport { products } from "./demo";\n');
  patch(catalogue, /export function allProducts[\s\S]*?\n}\n/, 'export function allProducts(_includeInactive = false): Product[] {\n  return products as Product[];\n}\n');

  // 公司名称、编号、地址和邮箱一律不带进演示。
  const site = join(dir, 'config/site.ts');
  for (const key of ['company', 'companyNumber', 'registeredIn', 'registeredOffice', 'email']) {
    patch(site, new RegExp(`^  ${key}: "[^"]*",`, 'm'), `  ${key}: "",`);
  }
  write(site, read(site).replace(/\/\*\*[^\n]*\*\/\n\s*/g, ''));

  // 数据是现成的，页面不需要异步。
  const pages = walk(join(src, 'app')).filter((f) => /(page|layout)\.tsx$/.test(f));
  for (const file of [...pages, join(src, 'lib/storefront.ts')]) {
    if (!existsSync(file)) continue;
    write(file, read(file).replace(/\bexport (default )?async function\b/g, 'export $1function').replace(/\bawait /g, ''));
  }

  const studio = join(src, existsSync(join(src, 'components/studio/use-studio.ts')) ? 'components/studio/use-studio.ts' : 'components/studio/studio.tsx');
  patch(studio, /`\/api\/files\/upload\/\$\{upload\.id\}\?v=preview`/, 'previewUrl(upload.id)');
  patch(studio, /const blob = await \(await fetch\("\/images\/sample-artwork\.png"\)\)\.blob\(\);\s*await up\.send\(new File\(\[blob\][^\n]*\n/, 'await up.send(await sampleFile());\n');
  patch(studio, /import \{ (ACCEPT, )?useUpload/, 'import { previewUrl, sampleFile, $1useUpload');
  imagePaths(dir);
}

prepareNext(variants);
for (const v of ['a', 'b', 'c']) {
  const layout = join(variants, `src/app/${v}/layout.tsx`);
  patch(layout, /^import \{ Switcher \}.*\n/m, '');
  patch(layout, /^import \{ currentSiteUrl \}.*\n/m, '');
  patch(layout, /^\s*<Switcher .*\n/m, '');
  patch(layout, /^\s*<p className="[^"]*">\s*\{site\.brand\} is a trading name[\s\S]*?<\/p>\n/m, '');
}

prepareNext(gemini);
patch(join(gemini, 'src/components/footer.tsx'), /<p>\s*\{site\.brand\} is a trading name[\s\S]*?<\/p>/, '<p>Design demo. No company details, no orders.</p>');
// 手机宽度下页头中间的店名会折成两行（换名前也是），收紧字号和字距；640 px 以上不变。
patch(join(gemini, 'src/components/header.tsx'), /text-xl font-semibold tracking-\[0\.06em\] uppercase/, 'text-lg font-semibold tracking-normal whitespace-nowrap uppercase sm:tracking-[0.06em]');
patch(join(gemini, 'src/app/shop/[slug]/page.tsx'), /^\s*<script type="application\/ld\+json".*\n/m, '');
// 原来的根布局读 cookie 和支付设置，这里只保留页头、正文和页脚。
write(
  join(gemini, 'src/_shim/gemini-layout.jsx'),
  `import { site } from "@config/site";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";

export default function Layout({ children }) {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-leaf focus:px-4 focus:py-3 focus:text-paper">
        Skip to content
      </a>
      <Header brand={site.brand} basketCount={0} signedIn={false} />
      <main id="main" className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
`,
);

// Lovable 和 Base44：只换根路由，再把 Google Fonts 换成本地字体。
cpSync(join(here, 'shim'), join(lovable, 'src/_shim'), { recursive: true });
cpSync(join(here, 'shim/lovable-root.tsx'), join(lovable, 'src/routes/__root.tsx'));
patch(join(lovable, 'src/styles.css'), '"DM Sans"', '"DM Sans Variable"');
patch(join(lovable, 'src/styles.css'), '"Playfair Display"', '"Playfair Display Variable"');

cpSync(join(here, 'shim'), join(base44, 'src/_shim'), { recursive: true });
cpSync(join(here, 'shim/base44-root.jsx'), join(base44, 'src/routes/__root.jsx'));
patch(join(base44, 'src/index.css'), '"Jost"', '"Jost Variable"');

/* ---------- 版本清单 ---------- */

/** 商品清单。条数和文件里的 slug 对不上就停下，免得漏生成页面（直接打开会 404）。 */
function slugs(file) {
  const text = read(file);
  const found = [...text.matchAll(/\bslug: "([^"]+)",\s*name: "([^"]+)"/g)].map(([, slug, name]) => ({ slug, name }));
  const total = [...text.matchAll(/\bslug\s*:\s*["'`]/g)].length;
  if (!found.length || found.length !== total) throw new Error(`商品清单没读全：${file}（${found.length}/${total}）`);
  return found;
}
const imports = (lines) => lines.join('\n');
const nextVersion = (id, root, label, prefix, files) => ({
  id,
  root,
  label,
  prefix,
  entry: 'next-entry.jsx',
  products: slugs(join(root, 'config/catalogue.ts')),
  productPath: 'shop',
  studio: 'design',
  imports: imports(files),
});
const variantFiles = (v) => [
  'import "@fontsource-variable/archivo/wdth.css";',
  'import "@/app/globals.css";',
  `import Layout from "@/app/${v}/layout";`,
  `import Home from "@/app/${v}/page";`,
  `import Shop from "@/app/${v}/shop/page";`,
  `import Product from "@/app/${v}/shop/[slug]/page";`,
  `import Design from "@/app/${v}/design/page";`,
];
const geminiLayout = read(join(gemini, 'src/app/layout.tsx'));
const versions = [
  nextVersion('a', variants, 'Design A, The Gallery', '/a', variantFiles('a')),
  nextVersion('b', variants, 'Design B, The Job Ticket', '/b', variantFiles('b')),
  nextVersion('c', variants, 'Design C, The Wardrobe', '/c', variantFiles('c')),
  nextVersion('gemini', gemini, 'Gemini version', '', [
    ...geminiLayout.match(/^import "[^"]+\.css";$/gm).map((line) => line.replace('"./globals.css"', '"@/app/globals.css"')),
    'import Layout from "./gemini-layout.jsx";',
    'import Home from "@/app/page";',
    'import Shop from "@/app/shop/page";',
    'import Product from "@/app/shop/[slug]/page";',
    'import Design from "@/app/design/page";',
  ]),
  {
    id: 'lovable', root: lovable, label: 'Lovable version', entry: 'tanstack-entry.jsx', products: slugs(join(lovable, 'src/lib/catalog.ts')), productPath: 'product', studio: 'studio',
    imports: imports(['import "@fontsource-variable/dm-sans";', 'import "@fontsource-variable/playfair-display";', 'import "@fontsource-variable/playfair-display/wght-italic.css";', 'import "@/styles.css";']),
  },
  {
    id: 'base44', root: base44, label: 'Base44 version', entry: 'tanstack-entry.jsx', products: slugs(join(base44, 'src/lib/products.js')), productPath: 'scarf', studio: 'studio',
    imports: imports([
      'import "@fontsource/instrument-serif/400.css";', 'import "@fontsource/instrument-serif/400-italic.css";',
      'import "@fontsource-variable/jost";', 'import "@fontsource/ibm-plex-mono/400.css";', 'import "@fontsource/ibm-plex-mono/500.css";',
      'import "@/index.css";',
    ]),
  },
];

/* ---------- 构建 ---------- */

/** 只留拉丁字母的 woff2：删掉其他子集的 @font-face 和 woff 备用格式，再删掉没人引用的字体文件。 */
function trimFonts(dir) {
  const file = join(dir, 'app.css');
  const css = read(file)
    .replace(/,\s*url\([^)]*\.woff\)\s*format\(["']?woff["']?\)/g, '')
    .replace(/@font-face\s*\{[^}]*\}/g, (block) => (/-(cyrillic|greek|vietnamese|math|symbols)/.test(block) ? '' : block));
  write(file, css);
  const assets = join(dir, 'assets');
  if (!existsSync(assets)) return;
  for (const name of readdirSync(assets)) if (/\.woff2?$/.test(name) && !css.includes(name)) unlinkSync(join(assets, name));
}

/** 打进产物的第三方包（名称 → 目录），用来生成许可声明。样式里 @import 的两个包 Vite 看不到，手工列出。 */
const bundled = new Map(['tailwindcss', 'tw-animate-css'].map((name) => [name, join(work, 'tw4/node_modules', name)]));
const moduleList = join(work, 'modules.txt');

const routes = {};
for (const v of versions) {
  const pages = [
    { path: '', title: v.label },
    { path: 'shop', title: `Shop · ${v.label}` },
    ...v.products.map((p) => ({ path: `${v.productPath}/${p.slug}`, title: `${p.name} · ${v.label}` })),
    { path: v.studio, title: `Design studio · ${v.label}` },
  ];
  routes[v.id] = pages;
  const src = join(v.root, 'src');
  write(join(src, `_shim/entry-${v.id}.jsx`), read(join(here, 'shim', v.entry)).replace(/^__SILK_IMPORTS__$/m, () => v.imports));
  const next = v.entry === 'next-entry.jsx';
  const tailwind4 = v.id !== 'base44';
  const config = `import { writeFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
${tailwind4 ? "import tailwind from '@tailwindcss/vite';\n" : ''}
export default {
  root: ${JSON.stringify(v.root)},
  base: '/demo/silk/${v.id}/',
  publicDir: false,
  logLevel: 'warn',
  plugins: [react()${tailwind4 ? ', tailwind()' : ''}, {
    name: 'silk-modules',
    generateBundle() {
      writeFileSync(${JSON.stringify(moduleList)}, [...this.getModuleIds()].join('\\n'));
    },
  }],
  resolve: {
    alias: {
      ${next ? `'next/link': ${JSON.stringify(join(src, '_shim/link.jsx'))},\n      'next/navigation': ${JSON.stringify(join(src, '_shim/navigation.js'))},\n      '@config': ${JSON.stringify(join(v.root, 'config'))},\n      ` : ''}'@': ${JSON.stringify(src)},
    },
  },
  define: {
    __SILK_BASE__: ${JSON.stringify(JSON.stringify(`/demo/silk/${v.id}/`))},
    __SILK_PREFIX__: ${JSON.stringify(JSON.stringify(v.prefix ?? ''))},
    __SILK_ROUTES__: ${JSON.stringify(JSON.stringify(pages.map((p) => p.path)))},
  },
  build: {
    outDir: ${JSON.stringify(join(out, v.id))},
    emptyOutDir: true,
    assetsInlineLimit: 0,
    cssCodeSplit: false,
    modulePreload: false,
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      input: ${JSON.stringify(join(src, `_shim/entry-${v.id}.jsx`))},
      onwarn: (w, warn) => w.code !== 'MODULE_LEVEL_DIRECTIVE' && w.code !== 'SOURCEMAP_ERROR' && warn(w),
      output: {
        inlineDynamicImports: true,
        entryFileNames: 'app.js',
        assetFileNames: (asset) => (asset.names?.[0]?.endsWith('.css') ? 'app.css' : 'assets/[name]-[hash][extname]'),
      },
    },
  },
};
`;
  const set = join(work, tailwind4 ? 'tw4' : 'tw3');
  // 配置文件放在装了依赖的目录里，插件从那里解析；源码在别处时靠这个链接找到依赖。
  const link = join(dirname(v.root), 'node_modules');
  if (!existsSync(link)) execFileSync('ln', ['-s', join(set, 'node_modules'), link]);
  const configFile = join(set, `vite.${v.id}.config.mjs`);
  write(configFile, config);
  execFileSync(process.execPath, [join(set, 'node_modules/vite/bin/vite.js'), 'build', '--config', configFile], { cwd: v.root, stdio: 'inherit' });
  trimFonts(join(out, v.id));
  for (const [, dir, name] of read(moduleList).matchAll(/^\0?([^?\n]*\/node_modules\/((?:@[^/\n]+\/)?[^/?\n]+))\//gm)) bundled.set(name, dir);
  // TanStack Router 里有个拿不到来源时的占位地址，换成保留域名，免得看起来像本机地址。
  const bundle = join(out, v.id, 'app.js');
  write(bundle, read(bundle).replaceAll('http://localhost', 'http://origin.invalid'));
  console.log(`${v.id}: ${pages.length} 个页面`);
}
// 字体（OFL）和脚本库（MIT、ISC）都要求分发时附带版权声明。声明里的邮箱去掉。
const notices = [...bundled].sort(([a], [b]) => a.localeCompare(b)).map(([name, dir]) => {
  const meta = JSON.parse(read(join(dir, 'package.json')));
  const file = readdirSync(dir).find((f) => /^(licen[cs]e|copying)/i.test(f));
  const text = file ? read(join(dir, file)).replace(/\s*<?[\w.+-]+@[\w-]+(\.[\w-]+)+>?/g, '').trim() : '(no licence file in the package)';
  return `${name} ${meta.version} (${meta.license})\n\n${text}`;
});
write(join(out, 'THIRD-PARTY-LICENSES.txt'), `Third-party software and fonts used in these design demos.\n\n${notices.join(`\n\n${'-'.repeat(72)}\n\n`)}\n`);
// 换名漏掉任何一种写法就停下。
for (const file of walk(out)) {
  if (/\.(js|css|txt)$/.test(file) && read(file).match(oldName)) throw new Error(`产物里还有原店名：${file}`);
}
write(join(app, 'src/data/silk-routes.json'), `${JSON.stringify(routes, null, 1)}\n`);
console.log(`完成：${BRAND} 六版演示写入 public/demo/silk/`);
