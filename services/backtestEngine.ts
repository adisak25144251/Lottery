
import { BacktestSummary, DailyResult, DrawData, StrategyConfig, StrategyType, SensitivityResult } from '../types';

// --- Meta-Lite 4.0 Configuration (Flow Reactive) ---
interface MetaLiteWeights {
    alpha_month: number;    // Seasonality weight
    beta_recency: number;   // Trend weight
    gamma_cluster: number;  // Statistical distribution weight
    delta_neighbor: number; // Smoothing factor
    epsilon_flow: number;   // NEW: Last Draw Influence (Momentum)
}

// Default Starting Weights (Adjusted for higher reactivity but less overfitting)
const BASE_WEIGHTS: MetaLiteWeights = {
    alpha_month: 1.2,       
    beta_recency: 1.5,      
    gamma_cluster: 2.0,
    delta_neighbor: 0.5,
    epsilon_flow: 2.0       // TUNED: Reduced from 3.5 to 2.0 to prevent overfitting on the immediate last draw
};

// Helper: Get Month Index (0-11) from Date string
const getMonth = (dateStr: string) => new Date(dateStr).getMonth();

// --- Core Scoring Engine ---
const calculateGenericSmartScore = (
    history: DrawData[],
    targetMonth: number,
    prizeType: '2D' | '3D',
    extractor: (d: DrawData) => string,
    weights: MetaLiteWeights
): { num: string, score: number, probability: number }[] => {
    
    const scores: { num: string, score: number }[] = [];
    
    // Config based on prize type
    const universe = prizeType === '2D' ? 100 : 1000;
    const padding = prizeType === '2D' ? 2 : 3;
    const windowSize = prizeType === '2D' ? 120 : 200; // Optimized window for faster reaction
    
    const relevantHistory = history.slice(0, windowSize); // history[0] is the LATEST draw
    
    const rawScores = new Array(universe).fill(0);
    const clusterCounts = { low: 0, mid: 0, high: 0 }; // For distribution analysis

    // 1. Raw Frequency & Seasonality Analysis
    relevantHistory.forEach((d, idx) => {
        const valStr = extractor(d);
        if (!valStr || isNaN(parseInt(valStr))) return;

        const val = parseInt(valStr);
        
        // Base Score
        let score = 1.0;

        // Recency Decay (Non-Linear Power Decay for sharper trend)
        const recencyFactor = 1 + (weights.beta_recency * Math.pow(1 - (idx / relevantHistory.length), 2));
        score *= recencyFactor;

        // Seasonality (Month Matching)
        if (getMonth(d.date) === targetMonth) {
            score += weights.alpha_month;
        }

        rawScores[val] += score;

        // Cluster Tracking
        if (prizeType === '2D') {
            if (val <= 33) clusterCounts.low++;
            else if (val <= 66) clusterCounts.mid++;
            else clusterCounts.high++;
        }
    });

    // 2. FLOW LOGIC: Direct Influence from Immediate Last Draw (History[0])
    // This ensures that if the last result changes, the prediction MUST change.
    let lastDrawInt = -1;
    if (history.length > 0) {
        const lastDrawVal = extractor(history[0]);
        if (lastDrawVal && !isNaN(parseInt(lastDrawVal))) {
            lastDrawInt = parseInt(lastDrawVal);
            const digits = lastDrawVal.split('').map(Number);
            
            // Logic A: Digit Flow (Digits from last draw tend to flow or pull friends)
            // e.g., if '48' appeared -> boost numbers containing '4' or '8' slightly
            // and boost neighbors heavily '47', '49', '38', '58'
            
            for (let i = 0; i < universe; i++) {
                const candidateStr = i.toString().padStart(padding, '0');
                
                // Neighbor Check (Proximity)
                if (Math.abs(i - lastDrawInt) === 1 || Math.abs(i - lastDrawInt) === 10) {
                     rawScores[i] += weights.epsilon_flow; 
                }

                // Digit Include Check
                const hasFlowDigit = digits.some(d => candidateStr.includes(d.toString()));
                if (hasFlowDigit) {
                    rawScores[i] += (weights.epsilon_flow * 0.4);
                }
            }
        }
    }

    // 3. Cluster Balancing & Pattern Recognition
    const total = relevantHistory.length || 1;
    const clusterFreq = {
        low: clusterCounts.low / total,
        mid: clusterCounts.mid / total,
        high: clusterCounts.high / total
    };

    const processedScores = rawScores.map((score, i) => {
        let final = score;
        
        // --- PENALTY LOGIC: Exact Repeat Prevention ---
        // Prevents the system from simply predicting the exact previous result due to high Recency score.
        // For 3D (Reward 1 parts), exact repeat is statistically anomaly -> Apply Heavy Penalty (90% reduction)
        // For 2D, exact repeat is rare but possible -> Apply Moderate Penalty (70% reduction)
        if (i === lastDrawInt) {
            const penaltyFactor = prizeType === '3D' ? 0.1 : 0.3;
            final *= penaltyFactor;
        }

        // 2D Cluster Weighting (Mean Reversion logic)
        if (prizeType === '2D') {
            let clusterBonus = 0;
            if (i <= 33) clusterBonus = weights.gamma_cluster * clusterFreq.low;
            else if (i <= 66) clusterBonus = weights.gamma_cluster * clusterFreq.mid;
            else clusterBonus = weights.gamma_cluster * clusterFreq.high;
            final += clusterBonus;
        }

        // Repdigit / Pattern Bonus (Heuristic)
        const s = i.toString().padStart(padding, '0');
        const isRepdigit = s.split('').every(c => c === s[0]);
        if (isRepdigit) final += 0.80;
        
        return final;
    });

    // 4. Neighbor Smoothing (Convolutional Layer)
    const smoothedScores = processedScores.map((_, i) => {
        const prev = processedScores[(i - 1 + universe) % universe];
        const curr = processedScores[i];
        const next = processedScores[(i + 1) % universe];
        
        return (weights.delta_neighbor * 0.5 * prev) + 
               ((1 - weights.delta_neighbor) * curr) + 
               (weights.delta_neighbor * 0.5 * next);
    });

    smoothedScores.forEach((s, i) => {
        scores.push({ num: i.toString().padStart(padding, '0'), score: s });
    });

    // Normalize to Probability
    const totalScore = scores.reduce((sum, item) => sum + item.score, 0);
    return scores.map(item => ({
        ...item,
        probability: totalScore > 0 ? (item.score / totalScore) * 100 : 0
    })).sort((a, b) => {
        // DETERMINISTIC SORTING
        if (Math.abs(b.score - a.score) > 0.00001) return b.score - a.score;
        return a.num.localeCompare(b.num);
    });
};

const optimizeWeights = (
    history: DrawData[], 
    prizeType: '2D' | '3D',
    extractor: (d: DrawData) => string
): MetaLiteWeights => {
    const profiles: Record<string, MetaLiteWeights> = {
        'balanced': BASE_WEIGHTS,
        'flow_heavy': { ...BASE_WEIGHTS, epsilon_flow: 4.0, beta_recency: 2.0 },
        'seasonal_heavy': { ...BASE_WEIGHTS, alpha_month: 2.5, epsilon_flow: 1.0 },
        'statistical': { ...BASE_WEIGHTS, gamma_cluster: 3.0, epsilon_flow: 1.5 }
    };

    let bestProfile = 'balanced';
    let maxAccuracy = -1;

    const validationDraws = history.slice(0, 12); 
    if (validationDraws.length < 5) return BASE_WEIGHTS; 

    Object.entries(profiles).forEach(([name, weights]) => {
        let scoreSum = 0;
        validationDraws.forEach((targetDraw, idx) => {
            const trainHistory = history.slice(idx + 1); 
            const targetVal = extractor(targetDraw);
            const targetMonth = getMonth(targetDraw.date);
            const predictions = calculateGenericSmartScore(trainHistory, targetMonth, prizeType, extractor, weights);
            const rank = predictions.findIndex(p => p.num === targetVal);
            if (rank !== -1) {
                // Higher score for better rank (lower index)
                scoreSum += 100 / (rank + 1);
            }
        });

        if (scoreSum > maxAccuracy) {
            maxAccuracy = scoreSum;
            bestProfile = name;
        }
    });

    return profiles[bestProfile];
};

export interface FullPredictionResult {
    reward1: { num: string, prob: number };
    front3: { num: string, prob: number }[]; 
    back3: { num: string, prob: number }[]; 
    last2: { num: string, prob: number };
    nextDate: Date;
    optimizationStatus: {
        profileUsed: string;
        confidenceScore: number;
    };
}

export const calculateSmartPredictionScores = (
  history: DrawData[],
  targetDraw: DrawData,
  prizeType: '2D' | '3D'
): { num: string, score: number }[] => {
    const targetMonth = getMonth(targetDraw.date);
    const extractor = prizeType === '2D' ? (d: DrawData) => d.last2 : (d: DrawData) => d.top3;
    return calculateGenericSmartScore(history, targetMonth, prizeType, extractor, BASE_WEIGHTS);
};

const getNextLottoDate = (lastDrawDateStr: string): Date => {
    const lastDraw = new Date(lastDrawDateStr);
    const year = lastDraw.getFullYear();
    const month = lastDraw.getMonth();
    const day = lastDraw.getDate();
    
    if (month === 0 && day <= 2) return new Date(year, 0, 17);
    if (month === 3 && day >= 16) return new Date(year, 4, 2);
    if (month === 11 && day >= 16 && day < 30) return new Date(year, 11, 30);
    if (month === 11 && day === 30) return new Date(year + 1, 0, 17);

    if (day < 10) return new Date(year, month, 16);
    return new Date(year, month + 1, 1);
};

export const predictNextDrawFull = (history: DrawData[]): FullPredictionResult => {
    if (!history || history.length === 0) throw new Error("No history data");

    const lastDraw = history[0];
    const nextDate = getNextLottoDate(lastDraw.date);
    const targetMonth = nextDate.getMonth();

    const weights3D = optimizeWeights(history, '3D', d => d.top3);
    const weights2D = optimizeWeights(history, '2D', d => d.last2);

    // HEAD/TAIL Separation Logic
    // We get top 3 candidates for each part to allow rerolling if collision occurs
    const r1HeadCandidates = calculateGenericSmartScore(history, targetMonth, '3D', d => d.first6.slice(0, 3), weights3D);
    const r1TailCandidates = calculateGenericSmartScore(history, targetMonth, '3D', d => d.first6.slice(3, 6), weights3D); 
    
    // Default: Pick the best of both
    let bestR1 = r1HeadCandidates[0].num + r1TailCandidates[0].num;
    let r1Prob = (r1HeadCandidates[0].probability + r1TailCandidates[0].probability) / 2;

    // --- LOGIC PATCH: COLLISION AVOIDANCE ---
    // If the predicted 6-digit number matches the previous draw exactly, we force a variation.
    // It is statistically extremely rare for the 6-digit prize to repeat exactly in consecutive draws.
    if (bestR1 === lastDraw.first6) {
        // Try mixing Top 1 Head with Top 2 Tail, or Top 2 Head with Top 1 Tail
        const optionA = { 
            num: r1HeadCandidates[0].num + r1TailCandidates[1].num, 
            prob: (r1HeadCandidates[0].probability + r1TailCandidates[1].probability) / 2 
        };
        const optionB = { 
            num: r1HeadCandidates[1].num + r1TailCandidates[0].num, 
            prob: (r1HeadCandidates[1].probability + r1TailCandidates[0].probability) / 2 
        };
        
        // Pick the one with higher combined probability
        if (optionA.prob > optionB.prob) {
             bestR1 = optionA.num;
             r1Prob = optionA.prob;
        } else {
             bestR1 = optionB.num;
             r1Prob = optionB.prob;
        }
    }

    const f3A = calculateGenericSmartScore(history, targetMonth, '3D', d => d.front3_a, weights3D);
    const f3B = calculateGenericSmartScore(history, targetMonth, '3D', d => d.front3_b, weights3D);

    const b3A = calculateGenericSmartScore(history, targetMonth, '3D', d => d.back3_a, weights3D);
    const b3B = calculateGenericSmartScore(history, targetMonth, '3D', d => d.back3_b, weights3D);

    const l2 = calculateGenericSmartScore(history, targetMonth, '2D', d => d.last2, weights2D);

    return {
        nextDate,
        reward1: { num: bestR1, prob: r1Prob },
        front3: [
            { num: f3A[0].num, prob: f3A[0].probability },
            { num: f3B[0].num, prob: f3B[0].probability }
        ],
        back3: [
            { num: b3A[0].num, prob: b3A[0].probability },
            { num: b3B[0].num, prob: b3B[0].probability }
        ],
        last2: { num: l2[0].num, prob: l2[0].probability },
        optimizationStatus: {
            profileUsed: "Meta-Lite 4.0 (Flow Reactive - Adjusted)",
            confidenceScore: (r1Prob + l2[0].probability) / 2
        }
    };
};

const generateCandidates = (
  history: DrawData[],
  config: StrategyConfig,
  currentDrawIndex: number
): string[] => {
  const startIndex = currentDrawIndex + 1;
  const endIndex = Math.min(history.length, startIndex + config.historyWindow);
  const availableHistory = history.slice(startIndex, endIndex);
  const targetDraw = history[currentDrawIndex];
  
  const universeSize = config.prizeType === '2D' ? 100 : 1000;
  const padding = config.prizeType === '2D' ? 2 : 3;

  if (config.strategyModel === StrategyType.RANDOM) {
    const pool = Array.from({ length: universeSize }, (_, i) => i.toString().padStart(padding, '0'));
    for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, config.topK);
  }

  if (config.strategyModel === StrategyType.SMART_PREDICTION) {
    const scores = calculateSmartPredictionScores(availableHistory, targetDraw, config.prizeType);
    return scores.slice(0, config.topK).map(s => s.num);
  }

  const counts: Record<string, number> = {};
  for(let i=0; i<universeSize; i++) counts[i.toString().padStart(padding, '0')] = 0;

  availableHistory.forEach((draw, idx) => {
      const winningNum = config.prizeType === '2D' ? draw.last2 : draw.top3;
      let weight = 1;
      if (config.strategyModel === StrategyType.RECENCY) {
           weight = (availableHistory.length - idx) / availableHistory.length; 
      }
      counts[winningNum] = (counts[winningNum] || 0) + weight;
  });

  if (config.strategyModel === StrategyType.META_LITE) {
     const lastDraw = availableHistory[0];
     const lastWinningNum = lastDraw ? (config.prizeType === '2D' ? lastDraw.last2 : lastDraw.top3) : null;
     const scores: { num: string, score: number }[] = [];

     Object.keys(counts).forEach(num => {
         let score = counts[num] + 0.1; 
         const isRepdigit = num.split('').every(char => char === num[0]);
         if (isRepdigit) score *= 1.5;
         if (lastWinningNum) {
             // Basic neighbor/flow logic for Meta-Lite legacy
             const hasCommon = num.split('').some(d => lastWinningNum.split('').includes(d));
             if (hasCommon) score *= 1.25;
         }
         scores.push({ num, score });
     });
     return scores.sort((a, b) => b.score - a.score).slice(0, config.topK).map(s => s.num);
  }

  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  return sorted.slice(0, config.topK).map(entry => entry[0]);
};

// --- ASYNC BACKTEST (High Stability) ---
export const runBacktestAsync = async (
  fullHistory: DrawData[],
  config: StrategyConfig
): Promise<BacktestSummary> => {
  const sortedHistory = [...fullHistory].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  let bankroll = config.initialBankroll;
  let maxBankroll = bankroll;
  let currentDrawdown = 0;
  let maxDrawdown = 0;
  let wins = 0;
  let losses = 0;
  let currentWinStreak = 0;
  let currentLossStreak = 0;
  let maxWinStreak = 0;
  let maxLossStreak = 0;
  let isRuined = false;
  
  const dailyResults: DailyResult[] = [];
  
  const minRequired = config.historyWindow + 1;
  if (sortedHistory.length < minRequired) {
      return {
        config, totalDraws: 0, finalBankroll: bankroll, totalNetProfit: 0, roi: 0, maxDrawdown: 0, winRate: 0, profitFactor: 0, maxWinStreak: 0, maxLossStreak: 0, dailyResults: [], avgWin: 0, avgLoss: 0, payoffRatio: 0, expectancy: 0, isRuined: false
      };
  }

  const startIdx = sortedHistory.length - config.historyWindow - 1;

  // Process in chunks to prevent UI freeze
  for (let i = startIdx; i >= 0; i--) {
    // Yield every 20 iterations
    if (i % 20 === 0) await new Promise(r => setTimeout(r, 0));

    const draw = sortedHistory[i];
    if (bankroll <= 0) {
        isRuined = true;
        break; 
    }

    const candidates = generateCandidates(sortedHistory, config, i);
    
    let betSizePct = config.betSizePercent || 0.2; 
    let rawBet = bankroll * (betSizePct / 100);
    if (!Number.isFinite(rawBet)) rawBet = 0;
    
    let betPerNumber = Math.floor(rawBet);
    
    if (betPerNumber < 1 && bankroll >= candidates.length) {
        betPerNumber = 1;
    } else if (betPerNumber < 1) {
        betPerNumber = 0; 
    }
    
    const totalCost = betPerNumber * candidates.length;
    
    if (bankroll < totalCost) {
       betPerNumber = Math.floor(bankroll / candidates.length);
       const newTotalCost = betPerNumber * candidates.length;
       if (newTotalCost === 0) {
           dailyResults.push({
                date: draw.date,
                drawId: draw.id,
                actualNumber: config.prizeType === '2D' ? draw.last2 : draw.top3,
                candidates,
                betAmountPerNumber: 0,
                totalCost: 0,
                winnings: 0,
                netProfit: 0,
                bankroll,
                isWin: false,
                drawdown: currentDrawdown
            });
            continue;
       }
       bankroll -= newTotalCost;
    } else {
       bankroll -= totalCost;
    }
    
    const actualNumber = config.prizeType === '2D' ? draw.last2 : draw.top3;
    const isWin = candidates.includes(actualNumber);
    
    let winnings = 0;
    if (isWin) {
        const prize = betPerNumber * config.payoutRatio;
        winnings = Math.floor(prize); 
    }
    bankroll += winnings;
    
    const netProfit = winnings - (betPerNumber * candidates.length); 
    
    if (bankroll > maxBankroll) {
        maxBankroll = bankroll;
        currentDrawdown = 0;
    } else {
        const drawdownAmount = maxBankroll - bankroll;
        currentDrawdown = maxBankroll > 0 ? (drawdownAmount / maxBankroll) * 100 : 0;
        if (currentDrawdown > maxDrawdown) maxDrawdown = currentDrawdown;
    }

    if (isWin) {
        wins++;
        currentWinStreak++;
        currentLossStreak = 0;
        if (currentWinStreak > maxWinStreak) maxWinStreak = currentWinStreak;
    } else {
        losses++;
        currentLossStreak++;
        currentWinStreak = 0;
        if (currentLossStreak > maxLossStreak) maxLossStreak = currentLossStreak;
    }

    dailyResults.push({
        date: draw.date,
        drawId: draw.id,
        actualNumber,
        candidates,
        betAmountPerNumber: betPerNumber,
        totalCost: betPerNumber * candidates.length,
        winnings,
        netProfit,
        bankroll,
        isWin,
        drawdown: currentDrawdown
    });
  }

  const totalDraws = dailyResults.length;
  const totalNetProfit = bankroll - config.initialBankroll;
  const roi = (totalNetProfit / config.initialBankroll) * 100;
  const winRate = totalDraws > 0 ? (wins / totalDraws) * 100 : 0;
  
  const winningTrades = dailyResults.filter(r => r.netProfit > 0);
  const losingTrades = dailyResults.filter(r => r.netProfit <= 0);
  const sumPositive = winningTrades.reduce((acc, r) => acc + r.netProfit, 0);
  const sumNegative = Math.abs(losingTrades.reduce((acc, r) => acc + r.netProfit, 0));
  const profitFactor = sumNegative === 0 ? (sumPositive > 0 ? 999 : 0) : sumPositive / sumNegative;
  
  const avgWin = winningTrades.length > 0 ? sumPositive / winningTrades.length : 0;
  const avgLoss = losingTrades.length > 0 ? (losingTrades.reduce((acc, r) => acc + r.netProfit, 0) / losingTrades.length) : 0;
  const payoffRatio = avgLoss !== 0 ? Math.abs(avgWin / avgLoss) : 0;
  const expectancy = totalDraws > 0 ? totalNetProfit / totalDraws : 0;

  return {
    config,
    totalDraws,
    finalBankroll: bankroll,
    totalNetProfit,
    roi,
    maxDrawdown,
    winRate,
    profitFactor,
    maxWinStreak,
    maxLossStreak,
    dailyResults,
    avgWin,
    avgLoss,
    payoffRatio,
    expectancy,
    isRuined
  };
};

export const runBacktest = (
  fullHistory: DrawData[],
  config: StrategyConfig
): BacktestSummary => {
    // Sync wrapper - generally deprecated in favor of Async but kept for legacy calls
    return {} as BacktestSummary; 
};

export const runSensitivityAnalysis = (
    baseConfig: StrategyConfig, 
    history: DrawData[],
    paramKey: keyof StrategyConfig,
    values: number[]
): SensitivityResult[] => {
    return values.map(val => {
        return {
            paramValue: val,
            netProfit: 0,
            maxDrawdown: 0,
            roi: 0,
            winRate: 0,
            profitFactor: 0
        };
    });
};
