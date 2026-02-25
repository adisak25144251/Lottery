
import { DrawData } from '../types';
import { calculateSmartPredictionScores } from './backtestEngine';

// --- Types ---
export interface QuantumState {
    selectedIndices: number[]; // Indices of numbers [0..99] that are selected (x_i = 1)
    energy: number;
}

export interface OptimizationParams {
    K: number; // Number of items to select
    diversityWeight: number; // Penalty weight for clustering
    temperature: number; // Initial temperature
    coolingRate: number; // e.g., 0.99
    iterations: number;
}

export interface OptimizationLog {
    iteration: number;
    energy: number;
    temperature: number;
    bestEnergy: number;
}

export interface QuantumResultItem {
    number: string;
    probability: number; // Normalized 0-1
    cluster: 'Low' | 'Mid' | 'High';
    rawScore: number;
}

// --- Objective Function (The Hamiltonian) ---
// H = - sum(Prob_i * x_i) + alpha * Penalty(Clusters)
// We minimize H (Energy). Lower Energy = Higher Probability + Better Distribution
const calculateEnergy = (
    selectedIndices: number[], 
    probabilities: number[], 
    diversityWeight: number
): number => {
    // 1. Profit Potential (Maximize Sum of Probabilities -> Minimize Negative Sum)
    let probSum = 0;
    const clusters = { low: 0, mid: 0, high: 0 };

    for (const idx of selectedIndices) {
        probSum += probabilities[idx];
        
        // Track clusters for constraints
        if (idx <= 33) clusters.low++;
        else if (idx <= 66) clusters.mid++;
        else clusters.high++;
    }

    const profitTerm = -probSum;

    // 2. Diversity Constraint (Penalty if distribution deviates from uniform)
    // Ideal count per cluster is K / 3
    const ideal = selectedIndices.length / 3;
    const penalty = 
        Math.pow(clusters.low - ideal, 2) +
        Math.pow(clusters.mid - ideal, 2) +
        Math.pow(clusters.high - ideal, 2);
    
    const diversityTerm = diversityWeight * penalty;

    return profitTerm + diversityTerm;
};

// --- Simulated Annealing Solver ---
export const runQuantumAnnealing = async (
    history: DrawData[],
    params: OptimizationParams,
    onProgress: (log: OptimizationLog) => void
): Promise<{ bestSet: QuantumResultItem[], bestEnergy: number, logs: OptimizationLog[] }> => {
    
    // 1. Prepare Probabilities (The Landscape)
    // We use the Meta-Lite engine to get base probabilities for all 100 numbers
    const targetDraw = history[0]; // Assume optimizing for next draw based on current history
    const scoredCandidates = calculateSmartPredictionScores(history, targetDraw, '2D');
    
    // Map scores to a 0-99 array matching index
    const probabilities = new Array(100).fill(0);
    const numMap: string[] = new Array(100).fill('');
    const rawScores = new Array(100).fill(0);
    
    // Fill probability map (normalize 0-1 range for stability)
    const maxScore = Math.max(...scoredCandidates.map(s => s.score)) || 1;
    scoredCandidates.forEach(s => {
        const idx = parseInt(s.num);
        probabilities[idx] = s.score / maxScore;
        rawScores[idx] = s.score;
        numMap[idx] = s.num;
    });

    // 2. Initialize State (Random K items)
    let currentSet = new Set<number>();
    while(currentSet.size < params.K) {
        currentSet.add(Math.floor(Math.random() * 100));
    }
    let currentIndices = Array.from(currentSet);
    
    let currentEnergy = calculateEnergy(currentIndices, probabilities, params.diversityWeight);
    let bestEnergy = currentEnergy;
    let bestIndices = [...currentIndices];

    let temp = params.temperature;
    const logs: OptimizationLog[] = [];

    // 3. Annealing Loop
    // We use 'await' and SetTimeout pattern in the UI caller usually, 
    // but here we run a chunked loop to simulate async processing.
    
    const stepSize = Math.max(1, Math.floor(params.iterations / 50)); // Log 50 points

    for (let i = 0; i < params.iterations; i++) {
        // Generate Neighbor (Swap 1 selected with 1 unselected)
        const candidateSet = new Set(currentIndices);
        
        // Remove random existing
        const removeIdx = Math.floor(Math.random() * candidateSet.size);
        const toRemove = Array.from(candidateSet)[removeIdx];
        candidateSet.delete(toRemove);

        // Add random new
        let toAdd = -1;
        do {
            toAdd = Math.floor(Math.random() * 100);
        } while (candidateSet.has(toAdd) || toAdd === toRemove); // Ensure distinct and valid
        candidateSet.add(toAdd);

        const neighborIndices = Array.from(candidateSet);
        const neighborEnergy = calculateEnergy(neighborIndices, probabilities, params.diversityWeight);

        // Metropolis Criterion
        const deltaE = neighborEnergy - currentEnergy;
        const probability = Math.exp(-deltaE / temp);

        if (deltaE < 0 || Math.random() < probability) {
            currentIndices = neighborIndices;
            currentEnergy = neighborEnergy;

            if (currentEnergy < bestEnergy) {
                bestEnergy = currentEnergy;
                bestIndices = [...currentIndices];
            }
        }

        // Cool down
        temp *= params.coolingRate;

        if (i % stepSize === 0) {
            const log = {
                iteration: i,
                energy: currentEnergy,
                temperature: temp,
                bestEnergy
            };
            logs.push(log);
            onProgress(log); // Callback for UI animation
            
            // Yield to main thread every few steps to prevent UI freeze
            if (i % 500 === 0) await new Promise(r => setTimeout(r, 0)); 
        }
    }

    // Prepare Result Objects
    const resultItems: QuantumResultItem[] = bestIndices.map(idx => {
        let cluster: 'Low' | 'Mid' | 'High' = 'High';
        if (idx <= 33) cluster = 'Low';
        else if (idx <= 66) cluster = 'Mid';
        
        return {
            number: numMap[idx],
            probability: probabilities[idx],
            rawScore: rawScores[idx],
            cluster
        };
    }).sort((a, b) => b.probability - a.probability); // Sort by strength

    return {
        bestSet: resultItems,
        bestEnergy,
        logs
    };
};
