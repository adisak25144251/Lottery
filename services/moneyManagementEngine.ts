
import { MMLog, MMState, MMTradePlan, RiskProfileType, BetType } from '../types';

// Constants for Risk Profiles
const RISK_RULES = {
  Conservative: { max_per_num: 0.0010, max_per_draw: 0.020 },
  Standard:     { max_per_num: 0.0020, max_per_draw: 0.040 },
  Aggressive:   { max_per_num: 0.0025, max_per_draw: 0.050 },
};

export const calculateTradePlan = (
  currentState: MMState,
  candidates: {
      reward1: string[];
      top3: string[];
      top2: string[];
      last2: string[];
      front3: string[];
      back3: string[];
  },
  userUnitBet: number, // User's desired bet per number
  drawDate: string
): MMTradePlan => {
  const { currentBankroll, athBankroll, riskProfile, consecutiveLosses } = currentState;
  const rules = RISK_RULES[riskProfile];
  const warnings: string[] = [];

  // 1. Determine Base Risk Caps
  let riskPerNumPct = rules.max_per_num;
  let maxRiskDrawPct = rules.max_per_draw;
  let isCooldown = false;
  let isDrawdownGuard = false;

  // 2. Cooldown Rule (Loss Streak >= 8)
  if (consecutiveLosses >= 8) {
    maxRiskDrawPct *= 0.5; // Reduce cap by 50%
    isCooldown = true;
    warnings.push("⚠️ COOLDOWN ACTIVE: Loss streak >= 8. Risk cap reduced by 50%.");
  }

  // 3. Drawdown Guard
  const drawdown = athBankroll > 0 ? (athBankroll - currentBankroll) / athBankroll : 0;
  if (drawdown > 0.50) {
    // Stop Trading
    return {
      drawDate, candidates: { reward1:[], top3:[], top2:[], last2:[], front3:[], back3:[] }, 
      betPerNumber: 0, totalBet: 0, maxRiskPerDrawPct: 0, isCooldown, isDrawdownGuard: true,
      warnings: ["⛔ SYSTEM HALT: Drawdown > 50%. Trading suspended. Review strategy immediately."]
    };
  } else if (drawdown > 0.30) {
    maxRiskDrawPct = Math.min(maxRiskDrawPct, 0.02); // Cap at 2% absolute
    isDrawdownGuard = true;
    warnings.push("🛡️ DRAWDOWN GUARD: Equity -30%. Max risk capped at 2%.");
  }

  // 4. Calculate Position Sizing
  const countReward1 = candidates.reward1.length;
  const countTop3 = candidates.top3.length;
  const countTop2 = candidates.top2.length;
  const countLast2 = candidates.last2.length;
  const countFront3 = candidates.front3.length;
  const countBack3 = candidates.back3.length;

  const totalCount = countReward1 + countTop3 + countTop2 + countLast2 + countFront3 + countBack3;

  if (totalCount === 0) {
    return {
        drawDate, candidates, betPerNumber: 0, totalBet: 0, maxRiskPerDrawPct: 0, isCooldown, isDrawdownGuard, warnings: []
    };
  }

  // Diversification Check
  if (countLast2 > 0 && countLast2 < 5) warnings.push("⚠️ HIGH VARIANCE: Low diversification in Last 2 Digits.");

  // Calc Caps in THB
  const maxBetPerNumTHB = Math.floor(currentBankroll * riskPerNumPct);
  const maxTotalBetTHB = Math.floor(currentBankroll * maxRiskDrawPct);

  // Proposed Bet (Min of Rule vs User Input)
  let proposedBet = Math.min(maxBetPerNumTHB, userUnitBet);
  
  // Floor to integer
  proposedBet = Math.floor(proposedBet);
  if (proposedBet < 1) proposedBet = 0;

  // Check Total Cap
  let totalBet = proposedBet * totalCount;
  
  // Scale Down if needed
  if (totalBet > maxTotalBetTHB) {
    proposedBet = Math.floor(maxTotalBetTHB / totalCount);
    totalBet = proposedBet * totalCount;
    warnings.push(`⚖️ SCALED DOWN: Initial sizing exceeded ${maxRiskDrawPct*100}% cap.`);
  }

  return {
    drawDate,
    candidates,
    betPerNumber: proposedBet,
    totalBet,
    maxRiskPerDrawPct: maxRiskDrawPct,
    isCooldown,
    isDrawdownGuard,
    warnings
  };
};

export const executeTradeClose = (
  plan: MMTradePlan,
  state: MMState,
  actualResult: { 
      reward1: string; 
      last2: string; 
      front3a: string; 
      front3b: string; 
      back3a: string; 
      back3b: string; 
  },
  payoutTable: Record<BetType, number>
): { newState: MMState; log: MMLog } => {
  
  const { betPerNumber } = plan;
  
  // 1. Identify Hits
  const hits: MMLog['hits'] = [];
  let payoutTotal = 0;

  const checkAndAdd = (type: BetType, candidates: string[], winningNumbers: string[]) => {
      candidates.forEach(num => {
          if (winningNumbers.includes(num)) {
              const p = betPerNumber * payoutTable[type];
              payoutTotal += p;
              hits.push({ type, number: num, bet: betPerNumber, payout: p });
          }
      });
  };

  // Derive Top Prizes from Reward 1
  const winningReward1 = actualResult.reward1;
  const winningTop3 = winningReward1.slice(-3);
  const winningTop2 = winningReward1.slice(-2);

  // Check Matches
  if(plan.candidates.reward1) checkAndAdd('reward1', plan.candidates.reward1, [winningReward1]);
  if(plan.candidates.top3) checkAndAdd('top3', plan.candidates.top3, [winningTop3]);
  if(plan.candidates.top2) checkAndAdd('top2', plan.candidates.top2, [winningTop2]);
  if(plan.candidates.last2) checkAndAdd('last2', plan.candidates.last2, [actualResult.last2]);
  
  // Front/Back 3 (Multiple sets)
  const winningFront3 = [actualResult.front3a, actualResult.front3b];
  const winningBack3 = [actualResult.back3a, actualResult.back3b]; // Back3 from input (usually 3rd and 4th prize of 3 digits)
  
  // Note: Government lottery strictly has Front 3 and Last 3 (called Back 3 here for clarity)
  if(plan.candidates.front3) checkAndAdd('front3', plan.candidates.front3, winningFront3);
  if(plan.candidates.back3) checkAndAdd('back3', plan.candidates.back3, winningBack3);

  // 2. Calc PnL
  const pnl = payoutTotal - plan.totalBet;
  const bankrollAfter = state.currentBankroll + pnl;
  const newAth = Math.max(state.athBankroll, bankrollAfter);
  
  // 3. Update Streak
  const isWin = pnl > 0;
  const streak = {
      win: isWin ? (state.consecutiveLosses === 0 ? 1 : 1) : 0, 
      loss: isWin ? 0 : state.consecutiveLosses + 1
  };

  // 4. Construct Log
  const betsheet: MMLog['betsheet'] = [];
  (Object.keys(plan.candidates) as BetType[]).forEach(key => {
      plan.candidates[key].forEach(num => {
          betsheet.push({ type: key, number: num, bet: betPerNumber });
      });
  });

  const log: MMLog = {
    draw_date: plan.drawDate,
    risk_profile: state.riskProfile,
    bankroll_before: state.currentBankroll,
    caps: {
        max_risk_per_number_pct: RISK_RULES[state.riskProfile].max_per_num,
        max_total_risk_per_draw_pct: plan.maxRiskPerDrawPct
    },
    candidates: plan.candidates,
    betsheet,
    total_bet: plan.totalBet,
    payout_table: payoutTable,
    actual_result: actualResult,
    hits,
    payout_total: payoutTotal,
    pnl,
    bankroll_after: bankrollAfter,
    streak,
    drawdown: {
        ath: newAth,
        current_dd_pct: newAth > 0 ? (newAth - bankrollAfter) / newAth : 0
    },
    notes: [
        isWin ? "Profit realized." : "Loss absorbed.",
        plan.isCooldown ? "Executed under Cooldown." : "",
        plan.isDrawdownGuard ? "Executed under Drawdown Guard." : ""
    ].filter(s => s !== "")
  };

  const newState: MMState = {
      ...state,
      currentBankroll: bankrollAfter,
      athBankroll: newAth,
      consecutiveLosses: streak.loss,
      logs: [log, ...state.logs],
      pendingPlan: null
  };

  return { newState, log };
};
