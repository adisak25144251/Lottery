
import { GoogleGenAI, Type } from "@google/genai";
import { BacktestSummary, AIReport } from '../types';

// NOTE: In a real environment, never expose API keys on the client. 
// This should be a server-side call. For this demo, we assume the environment is secure or this is a local tool.
// The key is injected via process.env.API_KEY as per instructions.

export const generateAIReport = async (summary: BacktestSummary): Promise<AIReport> => {
  if (!process.env.API_KEY) {
    throw new Error("ไม่พบ API Key ของ Gemini");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `
    Analyze the following lottery backtest strategy results.
    Strategy Config: ${JSON.stringify(summary.config)}
    Results: Net Profit ${summary.totalNetProfit}, ROI ${summary.roi}%, Max Drawdown ${summary.maxDrawdown}%, Win Rate ${summary.winRate}%.
    
    Context: This is a quantitative research project. 
    Strict Rule: DO NOT predict future numbers. DO NOT encourage gambling. Focus on statistical analysis of the past performance.
    
    Instruction: Generate a professional research report in Thai language (ภาษาไทย).
    Format: JSON.
  `;

  try {
    // Fixed: Updated to 'gemini-3-pro-preview' for complex text analysis tasks
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "Title in Thai" },
            executiveSummary: { type: Type.STRING, description: "Summary in Thai" },
            methodology: { type: Type.STRING, description: "Methodology in Thai" },
            keyFindings: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  metric: { type: Type.STRING },
                  value: { type: Type.STRING },
                  insight: { type: Type.STRING, description: "Insight in Thai" },
                },
                // Fixed: Added propertyOrdering as per guidelines
                propertyOrdering: ["metric", "value", "insight"],
              }
            },
            riskAnalysis: { type: Type.STRING, description: "Risk analysis in Thai" },
            conclusion: { type: Type.STRING, description: "Conclusion in Thai" },
            disclaimer: { type: Type.STRING, description: "Standard disclaimer in Thai" },
          },
          // Fixed: Added propertyOrdering as per guidelines
          propertyOrdering: ["title", "executiveSummary", "methodology", "keyFindings", "riskAnalysis", "conclusion", "disclaimer"],
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("ไม่ได้รับข้อมูลตอบกลับจาก AI");
    return JSON.parse(text) as AIReport;

  } catch (error) {
    console.error("Gemini Error:", error);
    // Fallback Mock Report if AI fails (or key invalid)
    return {
        title: "รายงานผลการทดสอบย้อนหลัง (โหมดออฟไลน์)",
        executiveSummary: "กลยุทธ์แสดงผลลัพธ์ที่ผสมผสานระหว่างกำไรและความเสี่ยง โดยมีความสัมพันธ์ชัดเจนระหว่างอัตราการชนะ (Win Rate) และขนาดการเดิมพัน จำเป็นต้องมีการบริหารหน้าตักที่รัดกุม",
        methodology: "การจำลองสถานการณ์ย้อนหลังโดยใช้วิธี Walk-Forward Analysis บนชุดข้อมูลทดสอบ",
        keyFindings: [
            { metric: "ROI (ผลตอบแทน)", value: `${summary.roi.toFixed(2)}%`, insight: "ผลตอบแทนมีความผันผวนสูงตามสภาวะความน่าจะเป็น" },
            { metric: "Max Drawdown (ความเสี่ยงสูงสุด)", value: `${summary.maxDrawdown.toFixed(2)}%`, insight: "พบความเสี่ยงของการขาดทุนสะสมต่อเนื่องที่ต้องระวังในช่วง Cold Streak" }
        ],
        riskAnalysis: "มีความน่าจะเป็นสูงที่จะสูญเสียเงินต้นหากไม่มีการตั้งจุดตัดขาดทุน (Stop Loss) ที่เหมาะสม",
        conclusion: "กลยุทธ์นี้ต้องการการปรับจูนค่า Top-K และขนาดการเดิมพันเพิ่มเติมเพื่อให้ได้ Risk/Reward ที่ดีขึ้น",
        disclaimer: "รายงานนี้สร้างขึ้นเพื่อการศึกษาเท่านั้น ข้อมูลในอดีตไม่สามารถยืนยันผลในอนาคต"
    };
  }
};
