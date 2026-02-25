import { DrawData, StatsAnalysis } from '../types';

export const calculateStats = (history: DrawData[]): StatsAnalysis => {
  const counts2D: Record<string, number> = {};
  const digitCounts: Record<number, number> = {};
  let low = 0; // 00-33
  let mid = 0; // 34-66
  let high = 0; // 67-99

  // Initialize
  for(let i=0; i<100; i++) counts2D[i.toString().padStart(2, '0')] = 0;
  for(let i=0; i<10; i++) digitCounts[i] = 0;

  history.forEach(draw => {
    // 2D Frequency
    const num2d = draw.last2;
    counts2D[num2d] = (counts2D[num2d] || 0) + 1;

    // Cluster Analysis
    const val = parseInt(num2d);
    if (val <= 33) low++;
    else if (val <= 66) mid++;
    else high++;

    // Digit Heatmap (from 2D for simplicity, can extend to all prizes)
    const d1 = parseInt(num2d[0]);
    const d2 = parseInt(num2d[1]);
    digitCounts[d1]++;
    digitCounts[d2]++;
  });

  // Convert to Arrays
  const frequency2D = Object.entries(counts2D)
    .map(([num, count]) => ({ number: num, count }))
    .sort((a, b) => b.count - a.count);

  const totalDigits = history.length * 2;
  const heatmapDigit = Object.entries(digitCounts)
    .map(([digit, count]) => ({ 
        digit: parseInt(digit), 
        count, 
        percentage: (count / totalDigits) * 100 
    }))
    .sort((a, b) => a.digit - b.digit);

  return {
    frequency2D,
    heatmapDigit,
    clusters: { low, mid, high }
  };
};