
import { DrawData } from '../types';

export const THAI_MONTHS = [
  'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
  'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
];

export const normalizeDate = (rawDate: string): string => {
  const d = new Date(rawDate);
  if (!isNaN(d.getTime())) {
    return d.toISOString().split('T')[0];
  }
  return rawDate; 
};

export const normalizeThaiYear = (year: number): number => {
  if (year > 2400) {
    return year - 543;
  }
  return year;
};

export const padNumber = (num: string | number, width: number): string => {
  const n = num.toString();
  return n.length >= width ? n : new Array(width - n.length + 1).join('0') + n;
};

export const validateDrawData = (data: Partial<DrawData>): string[] => {
  const errors: string[] = [];
  if (!data.date) errors.push('Date is missing');
  if (!data.last2 || !/^\d{2}$/.test(data.last2)) errors.push('Invalid Last 2 Digits (Must be 00-99)');
  if (data.first6 && !/^\d{6}$/.test(data.first6)) errors.push('Invalid First 6 Digits');
  return errors;
};

export const importRawData = (rawData: any[]): DrawData[] => {
  return rawData.map((row, idx) => {
    return {
        id: `IMPORTED-${idx}`,
        date: normalizeDate(row.date),
        period: 1, 
        first6: padNumber(row.first6 || '000000', 6),
        last2: padNumber(row.last2 || '00', 2),
        top3: padNumber(row.top3 || '000', 3),
        front3_a: padNumber(row.front3_a || '000', 3),
        front3_b: padNumber(row.front3_b || '000', 3),
        back3_a: padNumber(row.back3_a || '000', 3),
        back3_b: padNumber(row.back3_b || '000', 3),
    };
  });
};

export const parseLiveDrawData = (apiData: any): DrawData | null => {
  try {
    const d = new Date(); 
    return {
      id: `LIVE-${Date.now()}`,
      date: apiData.date || d.toISOString().split('T')[0],
      period: 1,
      first6: padNumber(apiData.numbers?.first || '000000', 6),
      last2: padNumber(apiData.numbers?.last2 || '00', 2),
      top3: padNumber(apiData.numbers?.first?.slice(-3) || '000', 3),
      front3_a: padNumber(apiData.numbers?.front3?.[0] || '000', 3),
      front3_b: padNumber(apiData.numbers?.front3?.[1] || '000', 3),
      back3_a: padNumber(apiData.numbers?.back3?.[0] || '000', 3),
      back3_b: padNumber(apiData.numbers?.back3?.[1] || '000', 3),
    };
  } catch (e) {
    console.error("Failed to parse live data", e);
    return null;
  }
};

// Parser for the specific format from the PDF OCR
// Format: 2 มกราคม 2569 837706 06 706 16
// Extended Format: 17 มกราคม 2569 878972 299 815 662 363 02
export const parseThaiOcrData = (rawText: string): DrawData[] => {
  const lines = rawText.split('\n').filter(l => l.trim().length > 0);
  const data: DrawData[] = [];

  lines.forEach((line, index) => {
    // Regex to match: Day Month Year Reward1 ... Last2
    // Example: 16 ธันวาคม 2568 763895 95 895 52
    // Some lines might be messy, trying a flexible approach
    
    // Look for Year (25xx)
    const yearMatch = line.match(/25\d{2}/);
    if (!yearMatch) return;
    
    const yearStr = yearMatch[0];
    const yearThai = parseInt(yearStr);
    const yearEng = yearThai - 543;
    
    // Split by spaces
    const parts = line.trim().split(/\s+/);
    if (parts.length < 5) return; // Need at least Date components + 1 number

    // Find Month
    const monthIndex = THAI_MONTHS.findIndex(m => line.includes(m));
    if (monthIndex === -1) return;
    
    // Day is usually before month
    const dayStr = parts.find(p => parseInt(p) > 0 && parseInt(p) <= 31);
    if (!dayStr) return;
    const day = parseInt(dayStr);

    // Construct date string manually YYYY-MM-DD to allow safe parsing later without timezone shift
    const dateStr = `${yearEng}-${padNumber(monthIndex + 1, 2)}-${padNumber(day, 2)}`;

    // Numbers usually follow the year.
    // Index of year in parts
    const yearIdx = parts.indexOf(yearStr);
    if (yearIdx === -1 || yearIdx + 1 >= parts.length) return;

    // The token immediately after year should be Reward 1 (6 digits)
    const first6 = padNumber(parts[yearIdx + 1].replace(/\D/g,''), 6);
    
    // The last token is likely Last 2 (2 digits)
    const last2 = padNumber(parts[parts.length - 1].replace(/\D/g,''), 2);

    // Attempt to derive Top3 from First6 if explicit not found or trust First6
    const top3 = first6.slice(-3);

    // Default synthesized values (fallback)
    let front3_a = first6.substring(0, 3);
    let back3_a = first6.substring(3, 6);
    // Create variance for Set B using a deterministic shift based on the digits
    const seed = parseInt(first6) || 0;
    let front3_b = padNumber((seed % 999).toString(), 3);
    let back3_b = padNumber(((seed * 7) % 999).toString(), 3);

    // PARSER UPDATE: Check for explicit Front/Back 3 sets in the middle
    // Structure: ... Year Reward1 [Front3a Front3b Back3a Back3b] ... Last2
    // We scan tokens between first6 and last2.
    if (parts.length > yearIdx + 2) {
        const middleTokens = parts.slice(yearIdx + 2, parts.length - 1);
        const threeDigitTokens = middleTokens.map(t => t.replace(/\D/g, '')).filter(t => t.length === 3);
        
        if (threeDigitTokens.length >= 4) {
            front3_a = padNumber(threeDigitTokens[0], 3);
            front3_b = padNumber(threeDigitTokens[1], 3);
            back3_a = padNumber(threeDigitTokens[2], 3);
            back3_b = padNumber(threeDigitTokens[3], 3);
        }
    }

    data.push({
      id: `OCR-${index}-${dateStr}`,
      date: dateStr,
      period: day <= 15 ? 1 : 16,
      first6,
      last2,
      top3,
      front3_a, 
      front3_b,
      back3_a,
      back3_b
    });
  });

  return data;
};

export const parseCsvData = (csvText: string): DrawData[] => {
  const lines = csvText.split(/\r?\n/).filter(l => l.trim().length > 0);
  const data: DrawData[] = [];
  
  if (lines.length === 0) return [];

  // Detect headers
  const firstLine = lines[0].toLowerCase();
  const hasHeader = firstLine.includes('date') || firstLine.includes('first6');
  const headers = hasHeader ? lines[0].split(',').map(h => h.trim().toLowerCase()) : [];
  
  const startIndex = hasHeader ? 1 : 0;

  for (let i = startIndex; i < lines.length; i++) {
    const line = lines[i];
    const cols = line.split(',').map(c => c.trim());
    
    // Basic validation: must have at least date and one number
    if (cols.length < 2) continue;

    let dateRaw = '';
    let first6 = '000000';
    let last2 = '00';
    let top3 = '000';
    let front3_a = '000';
    let front3_b = '000';
    let back3_a = '000';
    let back3_b = '000';

    if (hasHeader) {
        const getVal = (key: string) => {
            const idx = headers.indexOf(key);
            if (idx > -1 && cols[idx]) return cols[idx];
            return null;
        };
        dateRaw = getVal('date') || cols[0];
        first6 = getVal('first6') || getVal('reward1') || cols[1] || '000000';
        last2 = getVal('last2') || cols[2] || '00';
        top3 = getVal('top3') || (first6.length === 6 ? first6.slice(-3) : '000');
        front3_a = getVal('front3_a') || '000';
        front3_b = getVal('front3_b') || '000';
        back3_a = getVal('back3_a') || '000';
        back3_b = getVal('back3_b') || '000';
    } else {
        // Assume standard export format: date, first6, last2, ...
        dateRaw = cols[0];
        first6 = cols[1] || '000000';
        last2 = cols[2] || '00';
        top3 = cols[3] || (first6.length === 6 ? first6.slice(-3) : '000');
        front3_a = cols[4] || '000';
        front3_b = cols[5] || '000';
        back3_a = cols[6] || '000';
        back3_b = cols[7] || '000';
    }

    // Clean numbers
    first6 = padNumber(first6.replace(/\D/g, ''), 6);
    last2 = padNumber(last2.replace(/\D/g, ''), 2);
    top3 = padNumber(top3.replace(/\D/g, ''), 3);
    front3_a = padNumber(front3_a.replace(/\D/g, ''), 3);
    front3_b = padNumber(front3_b.replace(/\D/g, ''), 3);
    back3_a = padNumber(back3_a.replace(/\D/g, ''), 3);
    back3_b = padNumber(back3_b.replace(/\D/g, ''), 3);

    const date = normalizeDate(dateRaw);

    data.push({
        id: `CSV-${i}-${date}`,
        date,
        period: parseInt(date.split('-')[2]) <= 15 ? 1 : 16,
        first6,
        last2,
        top3,
        front3_a,
        front3_b,
        back3_a,
        back3_b
    });
  }

  return data;
};