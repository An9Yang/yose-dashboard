/* Mock data generators — seeded so it's stable across re-renders */

const seedRng = (seed) => {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
};

const SEED = 20260508;
const rng = seedRng(SEED);
const rand = (min, max) => min + (max - min) * rng();
const randInt = (min, max) => Math.floor(rand(min, max + 1));
const noise = (x, amp = 1) => (Math.sin(x * 1.7) * 0.5 + Math.sin(x * 0.4) * 0.3 + Math.sin(x * 2.9) * 0.2) * amp;

// === Time series ===
function genSeries(n, base, growth, vol, weekly = true) {
  const out = [];
  let v = base;
  for (let i = 0; i < n; i++) {
    v = v * (1 + growth + (rng() - 0.5) * vol);
    let val = v;
    if (weekly) {
      const dow = i % 7;
      const dowFactor = [0.78, 1.06, 1.12, 1.10, 1.08, 0.95, 0.85][dow];
      val = val * dowFactor;
    }
    out.push(Math.max(0, val));
  }
  return out;
}

// 60 days of daily data
const DAYS = 60;
const HOURS = 24;

const Data = {
  // Acquisition
  pv: genSeries(DAYS, 42000, 0.012, 0.06),
  uv: genSeries(DAYS, 18000, 0.011, 0.07),
  signups: genSeries(DAYS, 1200, 0.015, 0.09),
  firstChat: genSeries(DAYS, 980, 0.015, 0.09),
  freeTrialHit: genSeries(DAYS, 320, 0.018, 0.11),
  firstPay: genSeries(DAYS, 110, 0.022, 0.13),
  proPay: genSeries(DAYS, 38, 0.024, 0.16),

  // Hourly DAU pattern (today)
  hourlyDAU: Array.from({ length: HOURS }, (_, h) => {
    const base = 0.4 + 0.6 * Math.exp(-Math.pow((h - 14) / 4.5, 2)) + 0.3 * Math.exp(-Math.pow((h - 21) / 2.5, 2));
    return Math.round(base * 9000 + rng() * 500);
  }),
  hourlySignup: Array.from({ length: HOURS }, (_, h) => {
    const base = 0.3 + 0.7 * Math.exp(-Math.pow((h - 15) / 5, 2));
    return Math.round(base * 110 + rng() * 12);
  }),

  // Sources (A/B test cohort: bonus enabled vs not)
  sources: [
    { name: "社交媒体 (Twitter/X)", value: 28.4, color: "var(--c1)" },
    { name: "AI 推荐", value: 19.6, color: "var(--c2)" },
    { name: "朋友推荐", value: 17.2, color: "var(--c3)" },
    { name: "搜索引擎", value: 14.8, color: "var(--c4)" },
    { name: "技术社区 (Reddit/V2EX)", value: 9.3, color: "var(--c5)" },
    { name: "其他", value: 10.7, color: "var(--c6)" },
  ],
  identities: [
    { name: "开发者 / 工程师", value: 31.2 },
    { name: "学生 / 研究者", value: 24.8 },
    { name: "内容创作者", value: 16.5 },
    { name: "产品 / 设计师", value: 11.4 },
    { name: "运营 / 市场", value: 8.9 },
    { name: "其他", value: 7.2 },
  ],
  abTest: [
    { variant: "A — 无问卷入口（对照）", users: 4218, payRate: 7.4,  arpu: 16.8, d7Ret: 28.4 },
    { variant: "B — 有问卷入口 + 奖励",   users: 4291, payRate: 9.6,  arpu: 19.2, d7Ret: 32.1 },
    { variant: "C — 有问卷入口 + 无奖励",  users: 4156, payRate: 8.1,  arpu: 17.5, d7Ret: 30.2 },
  ],

  // DAU / MAU
  dau: genSeries(DAYS, 24000, 0.008, 0.05),
  mau: genSeries(DAYS, 180000, 0.006, 0.02, false),

  // Cohort retention matrix (rows: cohort, cols: D1, D3, D7, D14, D30)
  cohort: (() => {
    const weeks = 8;
    const points = ["D1", "D3", "D7", "D14", "D30"];
    return Array.from({ length: weeks }, (_, w) => {
      const base = [62, 48, 36, 28, 22];
      return {
        cohort: `2026-W${(11 + w).toString().padStart(2, "0")}`,
        size: 4200 + Math.floor(rng() * 1800),
        values: base.map((b, i) => {
          const drift = (w / weeks) * 6 + (rng() - 0.5) * 4;
          const v = Math.max(8, Math.min(85, b + drift - i * 0.3));
          // some later cohorts don't have D30 yet
          if (w >= weeks - 2 && points[i] === "D30") return null;
          if (w >= weeks - 1 && points[i] === "D14") return null;
          return Math.round(v * 10) / 10;
        }),
      };
    });
  })(),

  // 新用户行为热力图: 3 windows × 5 turns × 6 scenarios
  newUserBehavior: (() => {
    const scenarios = ["代码生成 / 调试", "知识问答", "写作 / 改稿", "翻译", "数据分析", "其他"];
    const matrix = [];
    for (let w = 0; w < 3; w++) {
      for (let t = 0; t < 5; t++) {
        const row = scenarios.map((s, i) => {
          // first window leans on coding+QA; later more diverse
          const baseW = [
            [42, 28, 12, 6, 8, 4],
            [32, 22, 16, 10, 14, 6],
            [24, 18, 18, 12, 18, 10],
          ][w];
          let v = baseW[i] + (rng() - 0.5) * 8;
          // turns drift slightly
          v = v - t * 1.2 + (rng() - 0.5) * 4;
          return Math.max(2, Math.round(v * 10) / 10);
        });
        matrix.push({ window: w + 1, turn: t + 1, values: row });
      }
    }
    return { scenarios, matrix };
  })(),

  // 单个付费用户旅程
  payerJourney: [
    { t: "Day 0 · 14:22", evt: "首次访问", desc: "Twitter 推荐链接 → /landing" },
    { t: "Day 0 · 14:31", evt: "完成注册", desc: "Google OAuth · Web" },
    { t: "Day 0 · 14:33", evt: "首次对话", scene: "代码生成 / 调试", desc: "Q: 帮我写一个 React useDebounce hook" },
    { t: "Day 2 · 09:18", evt: "第 2 个对话窗口", scene: "知识问答", desc: "Q: 解释 vector embedding 原理" },
    { t: "Day 5 · 21:04", evt: "触达 Free 上限", scene: "代码生成 / 调试", desc: "已用 50/50 messages — 弹出付费墙" },
    { t: "Day 5 · 21:07", evt: "首次付费", desc: "Pro · Monthly · $20 · Stripe" },
    { t: "Day 5 · 21:09", evt: "付费后第 1 轮", scene: "代码生成 / 调试", desc: "Q: 继续上一个问题，加上 cleanup 逻辑" },
    { t: "Day 12 · 10:42", evt: "对话最多窗口", scene: "数据分析", desc: "27 轮 — 处理一个 CSV 清洗任务" },
  ],

  // === Content / Cost ===
  messages: genSeries(DAYS, 820000, 0.012, 0.06),
  tokens:   genSeries(DAYS, 1.2e9, 0.013, 0.07),
  cost:     genSeries(DAYS, 4200, 0.011, 0.08),

  models: [
    { name: "GPT-4o",        tokens: 38.2, cost: 42.6, color: "var(--c1)" },
    { name: "Claude 3.7",    tokens: 27.5, cost: 31.8, color: "var(--c2)" },
    { name: "Gemini 2.5",    tokens: 14.3, cost: 11.4, color: "var(--c3)" },
    { name: "GPT-4o-mini",   tokens: 11.8, cost: 6.5,  color: "var(--c4)" },
    { name: "DeepSeek-V3",   tokens: 5.4,  cost: 4.2,  color: "var(--c5)" },
    { name: "Llama 3.3",     tokens: 2.8,  cost: 3.5,  color: "var(--c6)" },
  ],
  features: [
    { name: "知识库 (KB)",        users: 18420, total: 142800, rate: 12.9 },
    { name: "Web Search",         users: 47230, total: 142800, rate: 33.1 },
    { name: "Code Interpreter",   users: 31250, total: 142800, rate: 21.9 },
    { name: "Vision / 图像",      users: 22480, total: 142800, rate: 15.7 },
    { name: "Voice",              users: 8910,  total: 142800, rate: 6.2 },
    { name: "Custom Prompt",      users: 14760, total: 142800, rate: 10.3 },
  ],

  // === Monetization ===
  paymentByPlatform: [
    { platform: "Web",     users: 88420, payers: 9420, rate: 10.7, arpu: 18.4 },
    { platform: "iOS",     users: 32180, payers: 4860, rate: 15.1, arpu: 22.1 },
    { platform: "Android", users: 22150, payers: 1980, rate: 8.9,  arpu: 15.2 },
  ],
  renewByCohort: Array.from({ length: 8 }, (_, w) => {
    const base = 78 - w * 1.4 + (rng() - 0.5) * 3;
    return {
      cohort: `2025-${(10 + w).toString().padStart(2, "0")}`,
      m1: Math.round(base),
      m3: Math.max(40, Math.round(base - 14 + (rng() - 0.5) * 4)),
      m6: w < 6 ? Math.max(30, Math.round(base - 26 + (rng() - 0.5) * 4)) : null,
    };
  }),
  upDownsell: { upgrade: 18.4, stay: 71.2, downgrade: 6.8, cancel: 3.6 },

  refundReasons: [
    { name: "意外订阅 / 误操作", value: 28.4 },
    { name: "效果未达预期", value: 24.7 },
    { name: "技术问题 / 卡顿", value: 14.6 },
    { name: "找到替代品", value: 11.8 },
    { name: "价格过高", value: 10.5 },
    { name: "未声明", value: 10.0 },
  ],
  refundWindow: [
    { range: "0–1h", value: 38.2 },
    { range: "1–24h", value: 27.6 },
    { range: "1–3d", value: 14.8 },
    { range: "3–7d", value: 9.4 },
    { range: "7–14d", value: 6.2 },
    { range: ">14d", value: 3.8 },
  ],

  // === Skill Level ===
  skillDist: { LOW: 38.4, MED: 44.2, HIGH: 17.4 },
  skillRadar: {
    LOW:  { 意图表达: 0.4, 问题定位: 0.5, 迭代策略: 0.3, 合作姿态: 0.6 },
    MED:  { 意图表达: 1.1, 问题定位: 1.0, 迭代策略: 1.2, 合作姿态: 1.3 },
    HIGH: { 意图表达: 1.85, 问题定位: 1.7, 迭代策略: 1.9, 合作姿态: 1.8 },
  },
  skillKpi: {
    LOW:  { dau: 0.21, payRate: 3.2,  arpu: 11.4 },
    MED:  { dau: 0.38, payRate: 11.8, arpu: 19.6 },
    HIGH: { dau: 0.62, payRate: 24.6, arpu: 32.8 },
  },
  // Sankey: t0 (last month) → t1 (this month). Total flow = 100%
  // Order: LOW, MED, HIGH
  skillFlow: [
    { from: "LOW",  to: "LOW",  value: 24.8 },
    { from: "LOW",  to: "MED",  value: 11.6 },
    { from: "LOW",  to: "HIGH", value: 0.8  },
    { from: "MED",  to: "LOW",  value: 6.2  },
    { from: "MED",  to: "MED",  value: 28.4 },
    { from: "MED",  to: "HIGH", value: 7.0  },
    { from: "HIGH", to: "LOW",  value: 0.6  },
    { from: "HIGH", to: "MED",  value: 4.8  },
    { from: "HIGH", to: "HIGH", value: 15.8 },
  ],
  // weekly trend of skill mix
  skillTrend: Array.from({ length: 12 }, (_, w) => {
    const high = 12 + w * 0.55 + (rng() - 0.5) * 0.6;
    const med = 42 + w * 0.18 + (rng() - 0.5) * 0.8;
    const low = 100 - high - med;
    return { w: `W${w + 1}`, LOW: low, MED: med, HIGH: high };
  }),
};

window.Data = Data;
window._rng = rng;
