export type Lang = 'en' | 'zh';
/** 一段双语文字。两种语言都必填，漏译会在类型检查时报错。 */
export type L = Record<Lang, string>;

export const LANGS: Lang[] = ['en', 'zh'];
export const HTML_LANG: L = { en: 'en-GB', zh: 'zh-CN' };
export const OG_LOCALE: L = { en: 'en_GB', zh: 'zh_CN' };

/** 站内地址。英文在根目录，中文在 /zh/。path 以斜杠开头。 */
export const href = (lang: Lang, path: string) => (lang === 'zh' ? `/zh${path}` : path);

/** 给 [...lang] 路由用：英文没有前缀。 */
export const langPaths = () => LANGS.map((lang) => ({ params: { lang: lang === 'en' ? undefined : lang }, props: { lang } }));

export const ui = {
  skip: { en: 'Skip to content', zh: '跳到正文' },
  nav: { en: 'Main', zh: '主导航' },
  work: { en: 'Work', zh: '项目' },
  experience: { en: 'Experience', zh: '经历' },
  skills: { en: 'Skills', zh: '技能' },
  contact: { en: 'Contact', zh: '联系' },
  hub: { en: 'Back to Hub', zh: '返回 Hub' },
  caseStudy: { en: 'Case study', zh: '项目详情' },
  role: { en: 'Role', zh: '分工' },
  period: { en: 'Period', zh: '时间' },
  status: { en: 'Status', zh: '现状' },
  stack: { en: 'Stack', zh: '技术' },
  links: { en: 'Links', zh: '链接' },
  problem: { en: 'The problem', zh: '要解决的问题' },
  did: { en: 'What I did', zh: '我做了什么' },
  architecture: { en: 'How it fits together', zh: '架构' },
  decisions: { en: 'Decisions and trade-offs', zh: '关键取舍' },
  now: { en: 'Where it stands', zh: '目前进展' },
  next: { en: 'Next project', zh: '下一个项目' },
} satisfies Record<string, L>;
