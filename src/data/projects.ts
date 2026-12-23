// 三个精选项目的文案。每条事实都来自对应仓库的文档或线上页面；招商网站是概念方案，品牌用虚构名称。
import type { L } from './i18n';

export interface ArchRow {
  label: L;
  nodes: { name: L; note: L }[];
  /** 到下一层的连线说明 */
  link?: L;
}

export interface Project {
  slug: string;
  title: L;
  summary: L;
  card: 'tennis' | 'art' | 'franchise';
  role: L;
  period: L;
  status?: L;
  stack: string[];
  links: { label: L; url: L }[];
  problem: L[];
  did: L[];
  arch: ArchRow[];
  decisions: { title: L; body: L }[];
  /** 示例里能看到的和只在完整开发版本里的部分 */
  scope?: { title: L; groups: { label: L; text: L }[]; note: L };
  now?: L[];
}

const same = (text: string): L => ({ en: text, zh: text });

export const projects: Project[] = [
  {
    slug: 'tennis-match',
    title: same('Tennis Match'),
    card: 'tennis',
    summary: {
      en: 'A bilingual platform for booking tennis sessions and finding partners in London. The website is live; an iOS app is in development.',
      zh: '伦敦的网球约球平台，中英双语，可以报名场次，也可以找球友。网站已上线，iOS 应用还在开发。',
    },
    role: { en: 'Solo developer: product design, web, backend, iOS', zh: '独立开发：产品设计、网站、后端、iOS' },
    period: { en: 'Sep 2026 - Present', zh: '2026年9月 - 至今' },
    status: { en: 'Website live, iOS in development', zh: '网站已上线，iOS 开发中' },
    stack: ['TypeScript', 'React', 'PostgreSQL', 'Stripe', 'Expo', 'Vercel'],
    links: [{ label: same('tennismatch.space'), url: same('https://www.tennismatch.space/') }],
    problem: [
      {
        en: 'Setting up a game of tennis takes a lot of messages: who is free, what level they play, which court, and who pays. Two people who have never met also have to swap contact details before they know whether a game will happen.',
        zh: '约一场网球要来回发很多消息：谁有空、水平如何、去哪个球场、谁来付钱。两个没见过面的人，还没确定能不能打成，就得先交换联系方式。',
      },
    ],
    did: [
      {
        en: 'Built the booking flow: session list, venue pages, group bookings, Stripe payment, a confirmation email with a calendar file, and a reminder the evening before.',
        zh: '做了完整的报名流程：场次列表、球场页、多人报名、Stripe 付款、带日历文件的确认邮件，以及前一晚的提醒。',
      },
      {
        en: 'Built Match Hub, which works out a time and a court that suit two players without them leaving the site.',
        zh: '做了约球中心：两位球友不用离开网站，系统就能找出双方都合适的时间和球场。',
      },
      {
        en: 'Added a chat assistant that turns a conversation into a court request.',
        zh: '加了一个订场助手，把聊天内容整理成订场需求。',
      },
      {
        en: 'Gave English and Chinese their own URLs, and set up CI to run type checks, linting and tests on every pull request.',
        zh: '中英文各有独立网址；每个 PR 都自动跑类型检查、代码检查和测试。',
      },
      {
        en: 'Now building the iOS app in React Native with Expo.',
        zh: '正在用 React Native 和 Expo 开发 iOS 应用。',
      },
    ],
    arch: [
      {
        label: { en: 'Clients', zh: '客户端' },
        nodes: [
          { name: { en: 'Website', zh: '网站' }, note: { en: 'React, English and Chinese', zh: 'React，中英双语' } },
          { name: { en: 'iOS app', zh: 'iOS 应用' }, note: { en: 'Expo, in development', zh: 'Expo，开发中' } },
        ],
        link: { en: 'same JSON API', zh: '同一套 JSON 接口' },
      },
      {
        label: { en: 'Application', zh: '应用层' },
        nodes: [
          { name: { en: 'API', zh: '接口' }, note: { en: 'Booking, matching, messages', zh: '报名、约球、消息' } },
          { name: { en: 'Scheduled jobs', zh: '定时任务' }, note: { en: 'Reminders, refunds, follow-ups', zh: '提醒、退款、赛后跟进' } },
        ],
        link: { en: 'reads, writes and webhooks', zh: '读写与回调' },
      },
      {
        label: { en: 'Data and services', zh: '数据与外部服务' },
        nodes: [
          { name: same('PostgreSQL'), note: { en: 'Sessions, holds, bookings', zh: '场次、占位、报名' } },
          { name: same('Stripe'), note: { en: 'Payment and refunds', zh: '付款与退款' } },
          { name: { en: 'Email', zh: '邮件' }, note: { en: 'Confirmation and reminder', zh: '确认与提醒' } },
          { name: { en: 'Language model', zh: '大语言模型' }, note: { en: 'Booking assistant', zh: '订场助手' } },
        ],
      },
    ],
    decisions: [
      {
        title: { en: 'Hold the place before taking payment', zh: '先占位，再付款' },
        body: {
          en: 'A place is held in a database transaction for 30 minutes, then the player goes to Stripe. The booking is confirmed only after Stripe reports the payment. This stops two people buying the last place. In return, the system has to release holds that expire.',
          zh: '名额先在数据库事务里保留 30 分钟，再跳转到 Stripe；收到付款结果后才确认报名。这样最后一个名额不会卖给两个人，代价是要处理过期的占位。',
        },
      },
      {
        title: { en: 'Match on ticks, not on chat', zh: '用勾选代替聊天' },
        body: {
          en: 'Each player ticks the times and courts that work, and the system takes the overlap. An admin steps in when there is no overlap. Players get fewer options than in an open chat, but most of the back-and-forth goes away.',
          zh: '双方各自勾选可行的时间和球场，系统取交集；没有交集时才由人工介入。选择没有聊天那么自由，但省掉了大部分来回确认。',
        },
      },
      {
        title: { en: 'A native app on the same API', zh: '原生应用，共用一套接口' },
        body: {
          en: 'Wrapping the website would have been faster, but it would still feel like a website. I chose React Native and kept one backend for both. The booking rules stay in one place; the screens have to be written again.',
          zh: '给网站套个壳更快，但用起来还是网页。我选了 React Native，后端仍只有一套。报名规则只维护一份，代价是界面要重写。',
        },
      },
      {
        title: { en: 'The assistant collects, it does not promise', zh: '助手只收集需求，不作承诺' },
        body: {
          en: 'The assistant asks for the missing details, shows a summary and submits only after the user confirms. It describes the result as a request, never as a booking. If the model fails, it retries and then switches to a backup model.',
          zh: '助手只追问缺少的信息，给出汇总，用户确认后才提交；它会说明这是需求，不会说已经订好。模型出错时先重试，再换备用模型。',
        },
      },
    ],
    now: [
      {
        en: 'The website is live in English and Chinese, with booking and payment in place. The iOS app is still in development and is not in the App Store.',
        zh: '网站已上线，中英文都能报名和付款。iOS 应用仍在开发，尚未上架 App Store。',
      },
      {
        en: 'The repository is private, so this page describes the design without showing code.',
        zh: '代码仓库不公开，所以这里只讲设计，不贴代码。',
      },
    ],
  },
  {
    slug: 'classical-art-remixes',
    title: { en: 'Awesome Classical Art Remixes', zh: '名画二创美术馆' },
    card: 'art',
    summary: {
      en: 'An open-source, bilingual gallery of contemporary remixes inspired by public-domain art, most of them made with AI. Every work is credited, linked to its original post, and open to correction.',
      zh: '收录受公版名画启发的当代二创的开源双语网站，以 AI 作品为主。每件作品都写明作者、链接到原帖，并随时接受更正。',
    },
    role: { en: 'Design, development, curation', zh: '设计、开发、选品' },
    period: { en: 'Dec 2026 - Present', zh: '2026年12月 - 至今' },
    status: { en: 'Live, open source', zh: '已上线，开源' },
    stack: ['Astro', 'YAML', 'Zod', 'sharp', 'GitHub Actions', 'Vercel'],
    links: [
      { label: { en: 'Visit the gallery', zh: '打开网站' }, url: { en: 'https://remixmuseum.vercel.app/en/', zh: 'https://remixmuseum.vercel.app/zh/' } },
      { label: { en: 'Source on GitHub', zh: 'GitHub 源码' }, url: same('https://github.com/Leeuwenhook/awesome-classical-art-remixes') },
    ],
    problem: [
      {
        en: 'Remixes of famous paintings are scattered across Reddit, DeviantArt, X and other sites. Reposts can lose the creator’s name, and it is often unclear whether a person or a model made the image.',
        zh: '名画二创散落在 Reddit、DeviantArt、X 等平台上。转载时容易丢掉作者名字，也常常看不出是人画的还是模型生成的。',
      },
    ],
    did: [
      {
        en: 'Built a static site with one hall per painting, a page per work, and a side-by-side view against the original.',
        zh: '做了一个静态网站：每幅名画一个展厅，每件作品一个页面，并能和原作并排对比。',
      },
      {
        en: 'Wrote bilingual titles and notes for the entries, and recorded the creator, source and date checked for each.',
        zh: '为作品配上中英文标题和短评，并记录作者、出处和核对日期。',
      },
      {
        en: 'Set up submission and takedown forms on GitHub, linked from the site.',
        zh: '在 GitHub 上设了投稿和下架表单，网站里可以直接打开。',
      },
      {
        en: 'Automated the checks: GitHub Actions validates the data, runs the tests and builds the site on every pull request.',
        zh: '检查全部自动化：每个 PR 都由 GitHub Actions 校验数据、运行测试并构建网站。',
      },
    ],
    arch: [
      {
        label: { en: 'Content', zh: '内容' },
        nodes: [
          { name: { en: 'One YAML file per work', zh: '每件作品一个 YAML' }, note: { en: 'Creator, source, rights, both languages', zh: '作者、出处、授权依据、双语文案' } },
          { name: { en: 'Public-domain originals', zh: '公有领域原作' }, note: { en: 'Stored in the repository', zh: '存放在仓库里' } },
        ],
        link: { en: 'pull request', zh: '通过 PR 提交' },
      },
      {
        label: { en: 'Build', zh: '构建' },
        nodes: [
          { name: { en: 'Validate', zh: '校验' }, note: { en: 'Schema checks and tests', zh: '格式检查与测试' } },
          { name: { en: 'Prepare images', zh: '处理图片' }, note: { en: 'Download, resize, convert to WebP', zh: '下载、缩放、转 WebP' } },
          { name: same('Astro'), note: { en: 'Static pages in two languages', zh: '生成双语静态页面' } },
        ],
        link: { en: 'deploy on merge', zh: '合并后自动部署' },
      },
      {
        label: { en: 'Hosting', zh: '托管' },
        nodes: [{ name: same('Vercel'), note: { en: 'Static files, no server', zh: '静态文件，没有服务器' } }],
      },
    ],
    decisions: [
      {
        title: { en: 'Files in Git instead of a database', zh: '用 Git 里的文件，不用数据库' },
        body: {
          en: 'Each work is one YAML file, so adding or correcting an entry is an ordinary pull request with a visible history. The site needs a rebuild for every change, which is fine at this size.',
          zh: '一件作品就是一个 YAML 文件，新增和更正都走普通的 PR，改动历史一目了然。每次修改都要重新构建，以目前的规模没有问题。',
        },
      },
      {
        title: { en: 'Keep other people’s images out of the repository', zh: '别人的图片不进仓库' },
        body: {
          en: 'The build fetches a collected image from its original post. If that fails, the page falls back to a link. Removing a work means deleting one file and rebuilding. The cost is that a build depends on other sites being available.',
          zh: '收录的图片在构建时从原帖获取，取不到就退回到链接。下架一件作品，只要删掉一个文件再重新构建。代价是构建会受其他网站影响。',
        },
      },
      {
        title: { en: 'Say “unknown” when it is unknown', zh: '不确定就标“未知”' },
        body: {
          en: 'Every work is labelled AI-generated, human-made or unknown, with the evidence recorded. Human-made work needs recorded permission from a public source. This keeps some good pieces out, but the labels stay honest.',
          zh: '每件作品标为 AI 生成、人类创作或未知，并记下判断依据；人类创作的作品必须有公开可查的转载许可。有些好作品因此没能收录，但标注是可信的。',
        },
      },
    ],
    now: [
      {
        en: 'The gallery is live with nearly 300 remixes (checked on 22 December 2026), and new works are collected automatically every day. Its 10 halls cover Mona Lisa, The Creation of Adam, Girl with a Pearl Earring, The Great Wave off Kanagawa, The Starry Night, The Scream, The Kiss, American Gothic, A Sunday on La Grande Jatte and Woman with a Parasol.',
        zh: '网站已上线，馆藏近 300 件二创（2026年12月22日核对），每天自动收录新作品。现有 10 座展厅：蒙娜丽莎、创造亚当、戴珍珠耳环的少女、神奈川冲浪里、星月夜、呐喊、吻、美国哥特式、大碗岛的星期天下午、撑阳伞的女人。',
      },
    ],
  },
  {
    slug: 'franchise-site',
    title: { en: 'Franchise Site Concept for a Drinks Chain', zh: '连锁饮品品牌招商网站方案' },
    card: 'franchise',
    summary: {
      en: 'A concept: a bilingual franchise site designed for a drinks chain. It explains the offer and takes applications, with a back office for handling them.',
      zh: '概念方案：为连锁饮品品牌设计的双语招商网站，介绍加盟信息、接收申请，并配有处理申请的后台。',
    },
    role: { en: 'Design and development', zh: '设计与开发' },
    period: { en: 'Nov 2026', zh: '2026年11月' },
    stack: ['Next.js', 'TypeScript', 'Node.js', 'Hono', 'SQLite', 'Caddy'],
    links: [
      { label: { en: 'Open the demo', zh: '打开示例' }, url: { en: '/demo/franchise/?lang=en', zh: '/demo/franchise/?lang=zh' } },
      { label: { en: 'Back-office demo', zh: '后台演示' }, url: { en: '/demo/franchise/leads/?lang=en', zh: '/demo/franchise/leads/?lang=zh' } },
    ],
    problem: [
      {
        en: 'A drinks chain that takes on franchisees needs a site where people can read about the offer and apply, in English or Chinese. Applications contain personal details, so the team also needs a safe place to review, follow up and delete them.',
        zh: '连锁饮品品牌招商时，需要一个网站让有意加盟的人用中文或英文了解情况并提交申请。申请里有个人信息，所以团队还需要一个稳妥的地方来查看、跟进和删除。',
      },
    ],
    did: [
      {
        en: 'Built the public site: a hero carousel, store formats, an interactive region map, an investment calculator, an FAQ, a three-step application form and a short call-back form.',
        zh: '开发了对外网站：首屏轮播、门店形态、可点选的地区地图、投资测算器、常见问题、三步申请表和简短的回电表单。',
      },
      {
        en: 'Built the back office: search, filters, status, notes, CSV export, a change log and deletion on request.',
        zh: '开发了后台：搜索、筛选、状态、备注、CSV 导出、操作记录，以及按要求删除数据。',
      },
      {
        en: 'Made the main content editable in both languages, checked on the server before it is saved.',
        zh: '主要内容可以在后台用两种语言编辑，保存前由服务器校验。',
      },
      {
        en: 'Added cookie consent, so analytics load only after the visitor agrees.',
        zh: '加入 Cookie 同意机制，访客同意后才加载统计。',
      },
      {
        en: 'Wrote unit tests and end-to-end tests for the forms, the access checks and the back office.',
        zh: '为表单、访问控制和后台写了单元测试与端到端测试。',
      },
    ],
    arch: [
      {
        label: { en: 'Entry', zh: '入口' },
        nodes: [
          { name: { en: 'Visitors', zh: '访客' }, note: { en: 'Public site', zh: '对外网站' } },
          { name: { en: 'Team', zh: '团队' }, note: { en: 'Back office, behind sign-in', zh: '后台，需登录' } },
        ],
        link: { en: 'separate hostnames', zh: '两个独立域名' },
      },
      {
        label: { en: 'Application', zh: '应用层' },
        nodes: [
          { name: { en: 'Static pages', zh: '静态页面' }, note: { en: 'Next.js export', zh: 'Next.js 导出' } },
          { name: { en: 'Public API', zh: '公开接口' }, note: { en: 'Forms and content', zh: '表单与内容' } },
          { name: { en: 'Back-office app', zh: '后台应用' }, note: { en: 'Applications and editing', zh: '申请处理与内容编辑' } },
        ],
        link: { en: 'one Node.js process', zh: '同一个 Node.js 进程' },
      },
      {
        label: { en: 'Data', zh: '数据' },
        nodes: [
          { name: same('SQLite'), note: { en: 'Applications, content, change log', zh: '申请、内容、操作记录' } },
          { name: { en: 'Scheduled jobs', zh: '定时任务' }, note: { en: 'Backup and clean-up', zh: '备份与清理' } },
        ],
      },
    ],
    decisions: [
      {
        title: { en: 'Static pages with a small API', zh: '静态页面加小型接口' },
        body: {
          en: 'The site is mostly text and two forms, so the pages are plain files and only the forms and editable content use a server. There is less to run and patch. Search engines see edited content only after the next build.',
          zh: '网站主要是文字和两个表单，所以页面做成静态文件，只有表单和可编辑内容经过服务器。要维护的东西更少，代价是搜索引擎要等下次构建才能看到改过的内容。',
        },
      },
      {
        title: { en: 'Keep applications away from the public site', zh: '申请数据与对外网站分开' },
        body: {
          en: 'The back office is a separate app on its own hostname, and it checks the user’s identity on every request. That means one more thing to deploy, but a mistake on the public site is less likely to expose personal data.',
          zh: '后台是独立的应用，用单独的域名，每个请求都要验证身份。部署时多一个环节，但对外网站万一出错，也不容易泄露个人信息。',
        },
      },
      {
        title: { en: 'Move from serverless to one server', zh: '从无服务器架构迁到单台服务器' },
        body: {
          en: 'The first version was built for Cloudflare Workers and D1. I moved it to Node.js and SQLite so that local development and the server run the same stack. The API did not change, and the original end-to-end checks still passed. The cost is that backups have to be handled on the server itself.',
          zh: '第一版为 Cloudflare Workers 和 D1 开发。后来我把它迁到 Node.js 和 SQLite，让本地开发和服务器用同一套技术。接口没有变，原有的端到端测试全部通过。代价是备份要在服务器上自己处理。',
        },
      },
      {
        title: { en: 'Leave gaps instead of sample figures', zh: '宁可留空，不放示例数字' },
        body: {
          en: 'In the full version, unverified figures, partner stories and contact details are not shown; a section appears only once its content is filled in. Pages look emptier, but no placeholder can be mistaken for a fact. The demo fills in made-up figures to show the layout, and says so on the page.',
          zh: '完整开发版本里，没有核实过的数字、加盟故事和联系方式一律不显示，内容填好后对应板块才出现。页面会空一些，但不会有人把占位内容当成事实。这里的示例为了展示版式填了虚构数字，并在页面上标明。',
        },
      },
    ],
    scope: {
      title: { en: 'The demo and the full version', zh: '示例和完整版本' },
      groups: [
        {
          label: { en: 'You can try in the demo', zh: '示例里能操作' },
          text: {
            en: 'The carousel, store formats, region map, investment calculator, FAQ, three-step application and call-back drawer; in the back office, search, filters, sorting, status changes and CSV export.',
            zh: '首屏轮播、门店形态、地区地图、投资测算器、常见问题、三步申请表和回电抽屉；后台的搜索、筛选、排序、改状态和 CSV 导出。',
          },
        },
        {
          label: { en: 'Only in the full version', zh: '只在完整开发版本里' },
          text: {
            en: 'The Node.js API and SQLite storage, back-office sign-in, content editing, notes, change log and deletion on request, cookie consent with analytics, backup and clean-up jobs, and the automated tests.',
            zh: 'Node.js 接口和 SQLite 存储、后台登录、内容编辑、备注、操作记录和按要求删除、Cookie 同意与访问统计、备份和清理任务、自动化测试。',
          },
        },
      ],
      note: {
        en: 'The demo is static, with no server, and nothing you enter is sent. Its brand, regions and figures are all made up. The architecture and decisions below describe the full version.',
        zh: '示例是静态页面，没有后端，填的内容不会发送。品牌、地区和数字全部虚构。下面的架构和取舍说的是完整开发版本。',
      },
    },
  },
];
