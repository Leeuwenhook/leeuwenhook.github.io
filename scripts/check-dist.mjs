// 构建后的自查：链接、外部资源、noindex、hreflang、缺字、隐私信息、简历文件。有问题就让构建失败。
// 不便写进仓库的敏感词（客户名、电话等）放在 .private-terms（每行一个，已被 git 忽略），存在时一并检查。
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE_URL } from '../src/site.config.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');
const errors = [];
const fail = (file, message) => errors.push(`${relative(dist, file)}: ${message}`);
const files = readdirSync(dist, { recursive: true }).map((f) => join(dist, f)).filter((f) => statSync(f).isFile());
const pages = files.filter((f) => f.endsWith('.html'));
const html = new Map(pages.map((f) => [f, readFileSync(f, 'utf8')]));
const glyphs = new Set(readFileSync(join(root, 'src/assets/fonts/chars.txt'), 'utf8'));
const termsFile = join(root, '.private-terms');
const terms = existsSync(termsFile) ? readFileSync(termsFile, 'utf8').split('\n').map((t) => t.trim().toLowerCase()).filter(Boolean) : [];

const patterns = [
  [/\b(?:10\.\d{1,3}|192\.168|172\.(?:1[6-9]|2\d|3[01])|100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])|127\.0)\.\d{1,3}\.\d{1,3}\b/, '内网或本机地址'],
  [/homelab|localhost|\/home\//i, '主机名或本机路径'],
  [/(?:\+44|\b0)[\s().-]*7(?:[\s().-]*\d){9}\b|\+86[\s-]*1(?:[\s-]*\d){10}\b/, '电话号码'],
];
// 完整简历不上网站：产物里的文件和页面里的链接（包括外链）都不能是 PDF 或简历页。
const RESUME = /\.pdf$|(^|\/)(resume|cv)(\/|\.|$)/i;
function scan(file, text) {
  for (const [re, what] of patterns) if (re.test(text)) fail(file, `出现${what}`);
  if (/url\("?data:/.test(text)) fail(file, '内联了 data: 资源，CSP 会拦截');
  const lower = text.toLowerCase();
  if (terms.some((t) => lower.includes(t))) fail(file, '出现 .private-terms 里的词');
}

for (const file of files) {
  scan(file, relative(dist, file));
  if (RESUME.test(relative(dist, file))) fail(file, '完整简历不放在网站上');
  if (/\.(html|css|js|svg|txt|xml|json)$/.test(file)) scan(file, readFileSync(file, 'utf8'));
}

const toFile = (path) => join(dist, path.endsWith('/') ? `${path}index.html` : path);
// 中文页面和示例页（运行时切换语言）要查缺字，脚本里的中文也要查。
function checkGlyphs(file, text) {
  const missing = new Set([...text].filter((ch) => /[　-〿⺀-鿿＀-￯]/u.test(ch) && !glyphs.has(ch)));
  if (missing.size) fail(file, `字体缺字「${[...missing].join('')}」，请运行 pnpm fonts`);
}
for (const file of files) if (file.endsWith('.js')) checkGlyphs(file, readFileSync(file, 'utf8'));
for (const file of files) if (/sitemap[^/]*\.xml$/.test(file) && readFileSync(file, 'utf8').includes('/demo/')) fail(file, '示例页不进 sitemap');

for (const [file, text] of html) {
  const self = `/${relative(dist, file)}`.replace(/index\.html$/, '');
  // /demo/ 下的示例页是唯一的例外：必须 noindex，不要求 canonical 和 hreflang。其他检查照常。
  const demo = self.startsWith('/demo/');
  if (demo) {
    if (!text.includes('name="robots" content="noindex')) fail(file, '缺少 noindex');
  } else {
    if (/<meta\b[^>]*\bnoindex\b/i.test(text)) fail(file, '页面禁止收录');
    const canonical = self === '/404.html' ? '/' : self;
    if (!text.includes(`rel="canonical" href="${SITE_URL}${canonical}"`)) fail(file, 'canonical 地址错误');
    const english = canonical.replace(/^\/zh\//, '/');
    for (const [code, path] of [['en', english], ['zh-Hans', `/zh${english}`], ['x-default', english]]) {
      if (!text.includes(`hreflang="${code}" href="${SITE_URL}${path}"`)) fail(file, `hreflang ${code} 地址错误`);
    }
  }
  if (/<style[\s>]|\sstyle="|<script(?![^>]*\ssrc=)[^>]*>|\son[a-z]+="/.test(text)) fail(file, '有内联样式或脚本');
  for (const [, value] of text.matchAll(/<(?:script|img|source|iframe)\b[^>]*?\s(?:src|srcset)="([^"]+)"/g)) if (/^(https?:)?\/\//.test(value)) fail(file, `外部资源 ${value}`);
  for (const [, value] of text.matchAll(/<link rel="(?:stylesheet|icon|preload)"[^>]*href="(https?:[^"]+)"/g)) fail(file, `外部资源 ${value}`);
  for (const [, value] of text.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    if (RESUME.test(value.split(/[?#]/)[0])) fail(file, `链接指向简历或 PDF ${value}`);
    if (/^(https?:|mailto:|data:)/.test(value)) continue;
    const [address, hash] = value.split('#');
    const path = address.split('?')[0];
    const target = path ? toFile(path) : file;
    if (!existsSync(target)) fail(file, `链接失效 ${value}`);
    else if (hash && !(html.get(target) ?? '').includes(`id="${hash}"`)) fail(file, `锚点不存在 ${value}（${self}）`);
  }
  if (demo || text.includes('<html lang="zh')) checkGlyphs(file, text);
}

// 真丝方巾的六版演示（/demo/silk/）：纯静态展示，不能向任何外部地址发请求，不留联系方式。
const SILK = ['a', 'b', 'c', 'gemini', 'lovable', 'base44'];
// 打包后的框架里只有这几种不会发请求的地址：XML 命名空间、React 报错说明链接、路由库的占位源。
const INERT_URL = /^(http:\/\/www\.w3\.org\/|https:\/\/react\.dev\/errors\/|http:\/\/origin\.invalid(\/|$))/;
const SILK_FORBIDDEN = [
  [/url\(\s*["']?\/\/|@import\s+(?:url\()?["']?(?:https?:)?\/\/|\s(?:src|href|action)="\/\/|["'`]\/\/[\w-]+(?:\.[\w-]+)+[/"'`?:]/, '协议相对地址'],
  [/\b(?:sendBeacon|WebSocket|EventSource|XMLHttpRequest)\b|(?<![.\w#$])fetch\s*\(\s*["'`]|(?:window|globalThis|self)\.fetch\b/, '发请求的接口'],
  [/(?:mailto|tel):[\w+]/, '联系方式链接'],
  [/\+\d{1,3}[\s().-]+\d(?:[\s().-]*\d){7,}/, '电话号码'],
  // 公司信息的具体内容在 .private-terms 里；这里再挡一层常见写法，词表缺失时也能拦住。
  [/registered (?:office|in England)|company (?:number|no\.)|trading name of/i, '公司登记信息'],
];
for (const v of SILK) {
  const base = join(dist, 'demo/silk', v);
  for (const name of ['index.html', 'app.js', 'app.css']) if (!existsSync(join(base, name))) fail(join(base, name), '演示缺文件，请运行 pnpm silk');
}
for (const file of files) {
  const rel = relative(dist, file);
  if (!rel.startsWith('demo/silk/') || !/\.(html|css|js|svg|json|txt)$/.test(rel)) continue;
  const text = readFileSync(file, 'utf8');
  for (const [address] of text.matchAll(/[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}/gi)) if (!address.endsWith('@example.com')) fail(file, '演示里有邮箱地址');
  if (rel.endsWith('.txt')) continue; // 许可声明里有各项目的网址，页面不会读取它。
  if (rel.endsWith('.html')) {
    if (!text.includes('name="robots" content="noindex')) fail(file, '缺少 noindex');
    const csp = text.match(/<meta http-equiv="Content-Security-Policy" content="([^"]*)"/)?.[1] ?? '';
    if (!/^default-src (?:'|&#39;)none/.test(csp) || /connect-src/.test(csp)) fail(file, '缺少禁止对外请求的 CSP');
  }
  for (const [url] of text.matchAll(/(?:https?|wss?):\/\/[^"'` )<>\\]*/g)) if (!INERT_URL.test(url)) fail(file, `演示里有外部地址 ${url}`);
  for (const [re, what] of SILK_FORBIDDEN) if (re.test(text)) fail(file, `演示里有${what}`);
}

if (errors.length) {
  console.error(`自查发现 ${errors.length} 个问题：\n${errors.join('\n')}`);
  process.exit(1);
}
console.log(`自查通过：${pages.length} 个页面，${files.length} 个文件，私密词 ${terms.length} 个`);
