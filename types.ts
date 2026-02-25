
export interface DrawData {
  id: string;
  date: string; // ISO YYYY-MM-DD
  period: number; // e.g. 1 (1st of month) or 16 (16th of month)
  
  // Normalized Data (String to preserve leading zeros)
  first6: string; // Reward 1
  last2: string;  // 2 Digits
  top3: string;   // 3 Digits Top (Derived from last 3 of first6 usually, or specific prize)
  front3_a: string;
  front3_b: string;
  back3_a: string;
  back3_b: string;
}

export enum StrategyType {
  RANDOM = 'RANDOM',
  FREQUENCY = 'FREQUENCY', // Count historical frequency
  RECENCY = 'RECENCY', // Weighted recent draws
  META_LITE = 'META_LITE', // Hybrid Repdigit + Pair Flow
  SMART_PREDICTION = 'SMART_PREDICTION', // Meta-Lite 3.0r5b (Month-Layer + N-gram + Smoothing)
}

export interface StrategyConfig {
  initialBankroll: number;
  betSizePercent: number; // e.g., 0.002 (0.2%)
  topK: number; // How many numbers to buy
  prizeType: '2D' | '3D'; // 2D targets 'last2', 3D targets 'back3' logic
  payoutRatio: number; // e.g., 90 for 2D
  strategyModel: StrategyType;
  historyWindow: number; // How many past draws to look at
}

export interface DailyResult {
  date: string;
  drawId: string;
  actualNumber: string;
  candidates: string[];
  betAmountPerNumber: number;
  totalCost: number;
  winnings: number;
  netProfit: number;
  bankroll: number;
  isWin: boolean;
  drawdown: number;
}

export interface BacktestSummary {
  config: StrategyConfig;
  totalDraws: number;
  finalBankroll: number;
  totalNetProfit: number;
  roi: number;
  maxDrawdown: number;
  winRate: number;
  profitFactor: number;
  maxWinStreak: number;
  maxLossStreak: number;
  dailyResults: DailyResult[];
  // Advanced Metrics
  avgWin: number;
  avgLoss: number;
  payoffRatio: number;
  expectancy: number; // Avg net profit per draw
  isRuined: boolean; // Did bankroll hit <= 0?
}

export interface SensitivityResult {
  paramValue: number;
  netProfit: number;
  maxDrawdown: number;
  roi: number;
  winRate: number;
  profitFactor: number;
}

// AI Report Structure
export interface AIReport {
  title: string;
  executiveSummary: string;
  methodology: string;
  keyFindings: {
    metric: string;
    value: string;
    insight: string;
  }[];
  riskAnalysis: string;
  conclusion: string;
  disclaimer: string;
}

// Statistics Types
export interface StatsAnalysis {
  frequency2D: { number: string; count: number }[];
  heatmapDigit: { digit: number; count: number; percentage: number }[]; // 0-9 frequency
  clusters: {
    low: number; // 00-33
    mid: number; // 34-66
    high: number; // 67-99
  };
}

export enum Page {
  DISCLAIMER = 'DISCLAIMER',
  DASHBOARD = 'DASHBOARD',
}

export enum Tab {
  OVERVIEW = 'OVERVIEW', // New Command Center Tab
  DATA = 'DATA',
  STRATEGY = 'STRATEGY',
  RESULTS = 'RESULTS',
  STATS = 'STATS',
  SCENARIO = 'SCENARIO',
  REPORT = 'REPORT',
  SMART_PREDICT = 'SMART_PREDICT',
  QUANTUM = 'QUANTUM',
  MONEY_MANAGEMENT = 'MONEY_MANAGEMENT',
  MANUAL = 'MANUAL',
}

// --- Money Management Types ---
export type RiskProfileType = 'Conservative' | 'Standard' | 'Aggressive';
export type BetType = 'reward1' | 'top3' | 'top2' | 'last2' | 'front3' | 'back3';

export interface MMState {
  currentBankroll: number;
  athBankroll: number; // All Time High
  riskProfile: RiskProfileType;
  consecutiveLosses: number;
  logs: MMLog[];
  pendingPlan: MMTradePlan | null; // If user committed to a plan but hasn't entered result
}

export interface MMTradePlan {
  drawDate: string;
  // Candidates map
  candidates: {
      reward1: string[];
      top3: string[];
      top2: string[];
      last2: string[];
      front3: string[];
      back3: string[];
  };
  betPerNumber: number; // Simplified: Single unit bet scale for now (or could be map)
  totalBet: number;
  maxRiskPerDrawPct: number;
  isCooldown: boolean;
  isDrawdownGuard: boolean;
  warnings: string[];
}

export interface MMLog {
  draw_date: string;
  risk_profile: string;
  bankroll_before: number;
  caps: {
    max_risk_per_number_pct: number;
    max_total_risk_per_draw_pct: number;
  };
  candidates: {
      reward1: string[];
      top3: string[];
      top2: string[];
      last2: string[];
      front3: string[];
      back3: string[];
  };
  betsheet: {
    type: BetType;
    number: string;
    bet: number;
  }[];
  total_bet: number;
  payout_table: Record<BetType, number>;
  actual_result?: {
    reward1: string;
    last2: string;
    front3a: string;
    front3b: string;
    back3a: string;
    back3b: string;
  };
  hits?: {
    type: BetType;
    number: string;
    bet: number;
    payout: number;
  }[];
  payout_total?: number;
  pnl?: number;
  bankroll_after?: number;
  streak?: {
    win: number;
    loss: number;
  };
  drawdown?: {
    ath: number;
    current_dd_pct: number;
  };
  notes: string[];
}
