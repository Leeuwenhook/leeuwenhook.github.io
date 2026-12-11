// 首页的联系方式、学历、经历和技能。公司、职位、日期和学位照简历原文。
// 完整简历不上网站：各段工作的细节、电话和住址都不要放进这个文件。
import type { L } from './i18n';

export interface Entry {
  title: L;
  org?: L;
  when: L;
}

const same = (text: string): L => ({ en: text, zh: text });

export const person = {
  name: 'Weiyi Sun',
  alias: 'Hook',
  location: { en: 'London, UK', zh: '英国伦敦' },
  rightToWork: { en: 'Right to work in UK', zh: '拥有英国工作权' },
  email: 'leeuwenhook.sun@gmail.com',
  linkedin: { url: 'https://www.linkedin.com/in/weiyi-sun-bb4645293/', label: 'linkedin.com/in/weiyi-sun-bb4645293' },
  github: { url: 'https://github.com/Leeuwenhook', label: 'github.com/Leeuwenhook' },
} as const;

export const education: Entry[] = [
  {
    title: { en: 'MSc Data Science (with Distinction)', zh: '数据科学理学硕士（Distinction）' },
    org: { en: 'University of Nottingham', zh: '英国诺丁汉大学' },
    when: { en: 'Sep 2023 - Sep 2024', zh: '2023年9月 - 2024年9月' },
  },
  {
    title: { en: 'BEng in Electronics and Information Technology', zh: '电子与信息技术工程学学士' },
    org: { en: 'Beijing Forestry University (211)', zh: '北京林业大学（211）' },
    when: { en: 'Sep 2016 - Jun 2020', zh: '2016年9月 - 2020年6月' },
  },
];

export const certification: L = {
  en: 'Microsoft Certified: Power BI Data Analyst Associate (PL-300)',
  zh: 'Microsoft Certified: Power BI Data Analyst Associate（PL-300）',
};

export const work: Entry[] = [
  {
    title: { en: 'Cyber Security Analyst', zh: '网络安全分析师' },
    org: { en: 'Gingko Tree Investment Ltd', zh: '华欧投资有限公司' },
    when: { en: 'Apr 2026 - Present', zh: '2026年4月 - 至今' },
  },
  {
    title: { en: 'Quality Assurance Engineer', zh: '质量保证工程师' },
    org: same('ORI.AI LTD'),
    when: { en: 'Sep 2025 - Dec 2025', zh: '2025年9月 - 2025年12月' },
  },
  {
    title: { en: 'IT Support Technician Intern', zh: 'IT 支持技术实习生' },
    org: same('LGS communication'),
    when: { en: 'Jul 2025 - Sep 2025', zh: '2025年7月 - 2025年9月' },
  },
  {
    title: { en: 'Bank Teller', zh: '银行柜员' },
    org: { en: 'China Construction Bank', zh: '中国建设银行' },
    when: { en: 'Jan 2021 - Jul 2022', zh: '2021年1月 - 2022年7月' },
  },
];

export const dataProjects: (Entry & { summary: L })[] = [
  {
    title: { en: 'Peckham High Street Insight', zh: 'Peckham High Street 商业街洞察' },
    when: { en: 'Jun 2025 - Sep 2025', zh: '2025年6月 - 2025年9月' },
    summary: {
      en: 'Analyzed authorized GLA High Street Data Service datasets, including BT footfall and Mastercard transaction data, to identify local activity patterns.',
      zh: '分析经授权的 GLA High Street Data Service 数据集，包括 BT 人流量和 Mastercard 交易数据，以识别本地活动模式。',
    },
  },
  {
    title: { en: 'Predicting Chaotic Systems using Reservoir Computing', zh: '使用储备池计算预测混沌系统' },
    org: { en: 'MSc Dissertation', zh: '硕士毕业论文' },
    when: { en: 'Summer 2024', zh: '2024年夏季' },
    summary: {
      en: 'Built Python forecasting experiments using Reservoir Computing and LSTM models, comparing stability on nonlinear time-series tasks.',
      zh: '使用 Python 构建储备池计算和 LSTM 预测实验，比较其在非线性时间序列任务中的稳定性。',
    },
  },
  {
    title: {
      en: "Big Data Approach Improves Genetic Predictions of Alzheimer's Dementia",
      zh: '使用大数据方法改进阿尔茨海默病痴呆的遗传预测',
    },
    org: { en: 'Team Leader', zh: '团队负责人' },
    when: { en: 'Spring 2024', zh: '2024年春季' },
    summary: {
      en: 'Led a 6-person Databricks and PySpark project for genomic-data preprocessing, feature engineering, and model comparison.',
      zh: '带领 6 人 Databricks 和 PySpark 项目，完成基因组数据预处理、特征工程和模型比较。',
    },
  },
  {
    title: { en: 'Dengue Fever Forecasting in Tropical Cities', zh: '热带城市登革热预测' },
    when: { en: 'Spring 2024', zh: '2024年春季' },
    summary: {
      en: 'Analyzed time-series data and engineered features to compare LSTM and XGBoost for dengue fever forecasting.',
      zh: '分析时间序列数据并进行特征工程，比较 LSTM 和 XGBoost 在登革热预测中的表现。',
    },
  },
  {
    title: { en: 'Prediction Using Film Ratings and Train Data', zh: '基于电影评分与列车数据的预测' },
    when: { en: 'Spring 2024', zh: '2024年春季' },
    summary: {
      en: 'Cleaned data and extracted features for team machine learning prediction tasks using film-rating and train datasets.',
      zh: '在团队的机器学习预测任务中，负责清理电影评分和列车数据并提取特征。',
    },
  },
  {
    title: { en: 'Predicting Breast Cancer Outcomes with XGBoost', zh: '使用 XGBoost 预测乳腺癌结局' },
    org: { en: 'Team Leader', zh: '团队负责人' },
    when: { en: 'Autumn 2023', zh: '2023年秋季' },
    summary: {
      en: 'Led a five-person team that compared models on clinical data and selected and implemented XGBoost to predict breast cancer outcomes.',
      zh: '带领五人团队使用临床数据比较多种模型，选用并实现 XGBoost 来预测乳腺癌结局。',
    },
  },
];

export interface SkillRow { label: L; items: L }

/** 首页只放开发相关的技能，按类别拆开。 */
export const homeSkills: SkillRow[] = [
  { label: { en: 'Languages', zh: '编程语言' }, items: same('TypeScript, JavaScript, Python, SQL') },
  { label: { en: 'Frameworks', zh: '框架' }, items: { en: 'React, Next.js, Astro, Node.js (Hono), React Native with Expo', zh: 'React、Next.js、Astro、Node.js（Hono）、React Native（Expo）' } },
  { label: { en: 'Data stores', zh: '数据库' }, items: same('PostgreSQL, SQLite') },
  { label: { en: 'Deployment', zh: '部署' }, items: same('Vercel, GitHub Pages, GitHub Actions, Docker, nginx, Caddy') },
  // 只列用过的工具名，不写熟练度。按各工具官网的定位分成两行。
  { label: { en: 'AI coding tools', zh: 'AI 编程工具' }, items: same('Claude Code, Codex, Antigravity, Cursor, Qoder, TRAE') },
  { label: { en: 'AI agents and platforms', zh: 'AI 智能体与平台' }, items: same('Hermes Agent, OpenClaw, Grok Bot, OpenMausBot, Instinct, Muse, Manus, Cue, Eigent, WorkBuddy, Coze') },
  { label: { en: 'Data and machine learning', zh: '数据与机器学习' }, items: { en: 'Python, PySpark, Databricks, LSTM, Power BI (PL-300)', zh: 'Python、PySpark、Databricks、LSTM、Power BI（PL-300）' } },
];
