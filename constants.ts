import { DrawData, StrategyConfig, StrategyType } from './types';
import { padNumber } from './services/dataProcessor';

// Generate mock data for the last 5 years (approx 120 draws)
const generateMockData = (): DrawData[] => {
  const data: DrawData[] = [];
  const startDate = new Date('2019-01-17');
  
  for (let i = 0; i < 120; i++) {
    const currentDate = new Date(startDate);
    currentDate.setDate(startDate.getDate() + (i * 15)); // Approx every 15 days
    
    // Generate random mock results
    const first6 = padNumber(Math.floor(Math.random() * 1000000), 6);
    const last2 = first6.slice(-2); // Usually separate, but for mock let's just random
    // In real lottery, last2 is separate draw. Let's make it random.
    const realLast2 = padNumber(Math.floor(Math.random() * 100), 2);

    data.push({
      id: `DRAW-${i + 1}`,
      date: currentDate.toISOString().split('T')[0],
      period: currentDate.getDate() <= 15 ? 1 : 16,
      first6: first6,
      last2: realLast2,
      top3: first6.slice(-3),
      front3_a: padNumber(Math.floor(Math.random() * 1000), 3),
      front3_b: padNumber(Math.floor(Math.random() * 1000), 3),
      back3_a: padNumber(Math.floor(Math.random() * 1000), 3),
      back3_b: padNumber(Math.floor(Math.random() * 1000), 3),
    });
  }
  return data;
};

export const MOCK_HISTORY: DrawData[] = generateMockData();

export const DEFAULT_CONFIG: StrategyConfig = {
  initialBankroll: 1000000,
  betSizePercent: 0.2, // 0.2%
  topK: 20,
  prizeType: '2D',
  payoutRatio: 90,
  strategyModel: StrategyType.FREQUENCY,
  historyWindow: 24, // Look back 24 draws (1 year approx)
};

// Responsible Gaming Warning
export const DISCLAIMER_TEXT_TH = `
คำเตือนสำคัญ (Important Disclaimer) - Research Only:

1. ระบบนี้เป็น "เครื่องมือวิจัยเชิงปริมาณ (Quantitative Research Lab)" เพื่อการศึกษาเชิงสถิติและการบริหารหน้าตัก (Money Management) เท่านั้น
2. ข้อมูลในอดีต (Historical Data) ไม่สามารถบ่งบอกหรือการันตีผลลัพธ์ในอนาคตได้ (Past performance is not indicative of future results)
3. ระบบนี้ "ไม่มี" ฟังก์ชันในการทำนายเลขเด็ด หรือแนะนำให้ซื้อสลากจริงในงวดถัดไป
4. การใช้งานเพื่อการพนันมีความเสี่ยงสูง ผู้ใช้งานควรใช้วิจารณญาณ และระบบไม่มีส่วนรับผิดชอบต่อความเสียหายใดๆ
5. รายงานและอินไซต์จาก AI มีไว้เพื่อการวิเคราะห์แพทเทิร์นย้อนหลังเท่านั้น ห้ามนำไปใช้ตัดสินใจทางการเงินทันที
`;