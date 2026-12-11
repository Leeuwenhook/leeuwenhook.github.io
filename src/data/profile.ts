import type { L } from './i18n';

export interface Entry {
  title: L;
  when: L;
}

const same = (text: string): L => ({ en: text, zh: text });

export const person = {
  name: 'Weiyi Sun',
  company: { en: 'Gingko Tree Investment Ltd', zh: '华欧投资有限公司' },
  email: 'leeuwenhook.sun@gmail.com',
  linkedin: { url: 'https://www.linkedin.com/in/weiyi-sun-bb4645293/', label: 'linkedin.com/in/weiyi-sun-bb4645293' },
  github: { url: 'https://github.com/Leeuwenhook', label: 'github.com/Leeuwenhook' },
} as const;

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
    when: { en: 'Spring 2024', zh: '2024年春季' },
    summary: {
      en: 'Led a 6-person Databricks and PySpark project for genomic-data preprocessing, feature engineering, and model comparison.',
      zh: '带领 6 人 Databricks 和 PySpark 项目，完成基因组数据预处理、特征工程和模型比较。',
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
