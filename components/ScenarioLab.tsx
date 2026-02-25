
import React, { useState, useMemo } from 'react';
import { StrategyConfig, BacktestSummary, SensitivityResult, DrawData } from '../types';
import { runBacktest, runSensitivityAnalysis } from '../services/backtestEngine';
import { Layers, Table, Activity, DollarSign, TrendingUp, TrendingDown, Target, Info, Sparkles, Scale, BarChart3, Zap, Plus, Minus, Calculator, PieChart as PieIcon, AlertCircle, ShieldAlert, Microscope, BookOpen, CheckCircle2 } from 'lucide-react';
import { DEFAULT_CONFIG } from '../constants';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface Props {
  history: DrawData[];
}

const PRIZE_STRUCTURE = [
  { label: 'รางวัลที่ 1', value: 6000000, key: 'reward1', countLabel: 'รางวัลละ' },
  { label: 'รางวัลที่ 2', value: 200000, key: 'reward2', countLabel: 'รางวัลละ' },
  { label: 'เลขหน้า 3 ตัว', value: 4000, key: 'front3', countLabel: '2 รางวัลๆ ละ' },
  { label: 'เลขท้าย 3 ตัว', value: 4000, key: 'back3', countLabel: '2 รางวัลๆ ละ' },
  { label: 'เลขท้าย 2 ตัว', value: 2000, key: 'last2', countLabel: '1 รางวัลๆ ละ' },
];

const ScenarioLab: React.FC<Props> = ({ history }) => {
    const [mode, setMode] = useState<'SENSITIVITY' | 'COMPARE' | 'ROI_SIMULATOR'>('ROI_SIMULATOR');
    
    // ROI Simulator State
    const [ticketPrice, setTicketPrice] = useState(80);
    const [counts, setCounts] = useState<Record<string, number>>({
        reward1: 0,
        reward2: 0,
        front3: 0,
        back3: 0,
        last2: 1
    });

    // --- State variables for Sensitivity and Comparison modes ---
    const [sensParam, setSensParam] = useState<keyof StrategyConfig>('topK');
    const [sensResults, setSensResults] = useState<SensitivityResult[] | null>(null);

    const [configA, setConfigA] = useState<StrategyConfig>({ ...DEFAULT_CONFIG, topK: 10 });
    const [configB, setConfigB] = useState<StrategyConfig>({ ...DEFAULT_CONFIG, topK: 40 });
    const [resultA, setResultA] = useState<BacktestSummary | null>(null);
    const [resultB, setResultB] = useState<BacktestSummary | null>(null);

    const handleCountChange = (key: string, val: number) => {
        setCounts(prev => ({ ...prev, [key]: Math.max(0, val) }));
    };

    const totalInvestment = useMemo(() => {
        return (Object.values(counts) as number[]).reduce((acc, c) => acc + (c * ticketPrice), 0);
    }, [counts, ticketPrice]);

    const roiData = useMemo(() => {
        return PRIZE_STRUCTURE.map(prize => {
            const ticketCount = counts[prize.key] || 0;
            const prizeValue = prize.value;
            const grossWinnings = ticketCount * prizeValue;
            const totalDeduction = grossWinnings * 0.015; // 0.5% + 1.0%
            const netReceived = grossWinnings - totalDeduction;
            const netProfit = ticketCount > 0 ? netReceived - totalInvestment : 0;
            
            return {
                ...prize,
                ticketCount,
                grossWinnings,
                totalDeduction,
                netReceived,
                netProfit,
                roi: (ticketCount > 0 && totalInvestment > 0) ? (netProfit / totalInvestment) * 100 : 0
            };
        });
    }, [ticketPrice, counts, totalInvestment]);

    // Enhanced Pie Data for Overall Portfolio Analysis
    const portfolioAnalysis = useMemo(() => {
        const totalGross = PRIZE_STRUCTURE.reduce((acc, prize) => {
            const count = counts[prize.key] || 0;
            return acc + (count * prize.value);
        }, 0);

        const totalFees = totalGross * 0.015;
        const totalNetReceived = totalGross - totalFees;
        const overallNetProfit = totalNetReceived - totalInvestment;

        // Dataset for "Winning Scenario" (Where does the prize money go?)
        const winChartData = totalGross > 0 ? [
            { name: 'กำไรสุทธิ (Net Profit)', value: Math.max(0, overallNetProfit), color: '#10b981' },
            { name: 'ทุนคืน (Capital Recovery)', value: totalInvestment, color: '#06b6d4' },
            { name: 'ภาษีและค่าธรรมเนียม (Tax & Fees)', value: totalFees, color: '#f59e0b' },
            { name: 'ส่วนที่ขาดทุน (Deficit)', value: overallNetProfit < 0 ? Math.abs(overallNetProfit) : 0, color: '#f43f5e' }
        ].filter(d => d.value > 0) : [];

        // Dataset for "Loss Scenario" (Total Risk)
        const lossChartData = [
            { name: 'ความเสี่ยงเงินต้น (Capital at Risk)', value: totalInvestment, color: '#ef4444' },
            { name: 'ความน่าจะเป็นที่ไม่ถูกรางวัล (Loss Prob.)', value: 0, color: '#1e293b' } // Placeholder for visual consistency
        ];

        return { totalGross, totalFees, totalNetReceived, overallNetProfit, winChartData, lossChartData };
    }, [totalInvestment, counts]);

    const formatCurr = (v: number) => new Intl.NumberFormat('th-TH').format(v);

    return (
        <div className="space-y-6 animate-fade-in pb-12">
            {/* Mode Switcher */}
            <div className="flex bg-black/40 p-1.5 rounded-2xl w-fit border border-white/10 mx-auto md:mx-0 shadow-2xl">
                <button 
                    onClick={() => setMode('ROI_SIMULATOR')}
                    className={`px-8 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${mode === 'ROI_SIMULATOR' ? 'bg-emerald-600 text-white shadow-[0_0_20px_rgba(16,185,129,0.4)] scale-105' : 'text-slate-500 hover:text-slate-300'}`}
                >
                    ROI Simulator Pro
                </button>
                <button 
                    onClick={() => setMode('SENSITIVITY')}
                    className={`px-8 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${mode === 'SENSITIVITY' ? 'bg-cyan-600 text-white shadow-[0_0_20px_rgba(6,182,212,0.4)] scale-105' : 'text-slate-500 hover:text-slate-300'}`}
                >
                    Sensitivity Analysis
                </button>
                <button 
                    onClick={() => setMode('COMPARE')}
                    className={`px-8 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${mode === 'COMPARE' ? 'bg-purple-600 text-white shadow-[0_0_20px_rgba(139,92,246,0.4)] scale-105' : 'text-slate-500 hover:text-slate-300'}`}
                >
                    A/B Comparison
                </button>
            </div>

            {mode === 'ROI_SIMULATOR' ? (
                <div className="space-y-8 animate-fade-in">
                    <div className="glass-panel p-8 rounded-[2rem] border-t-4 border-t-emerald-500 shadow-glass relative overflow-hidden">
                        <div className="absolute -top-24 -right-24 w-64 h-64 bg-emerald-500/10 rounded-full blur-[80px]"></div>
                        
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 relative z-10">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-emerald-500/20 rounded-2xl border border-emerald-500/30">
                                    <Calculator className="w-8 h-8 text-emerald-400" />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black text-white tracking-tight uppercase">ROI & Risk Simulator</h2>
                                    <p className="text-xs text-slate-400 font-medium tracking-wide">วิเคราะห์สัดส่วนกำไรหลังภาษี (1.5%) และความเสี่ยงสูงสุด (Capital Exposure)</p>
                                </div>
                            </div>
                            <div className="bg-black/40 border border-white/5 px-6 py-3 rounded-2xl backdrop-blur-md">
                                <span className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Total Portfolio Investment</span>
                                <span className="text-2xl font-mono font-bold text-white tracking-tighter italic">{formatCurr(totalInvestment)} <span className="text-sm not-italic text-emerald-500">THB</span></span>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-10 relative z-10">
                            {/* Left: Input Controller */}
                            <div className="lg:col-span-4 space-y-4">
                                <div className="p-5 bg-white/5 rounded-2xl border border-white/5 group hover:border-emerald-500/30 transition-all">
                                    <label className="text-[10px] text-slate-500 font-black uppercase tracking-[0.2em] block mb-3 text-emerald-500">ต้นทุนต่อใบ (Ticket Price)</label>
                                    <div className="flex items-center gap-4">
                                        <input 
                                            type="number" value={ticketPrice} 
                                            onChange={(e) => setTicketPrice(Math.max(0, parseInt(e.target.value)))}
                                            className="w-full bg-transparent text-3xl font-mono text-white outline-none"
                                        />
                                        <span className="text-slate-600 font-bold">THB</span>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    {PRIZE_STRUCTURE.map(prize => (
                                        <div key={prize.key} className="flex items-center justify-between p-4 bg-black/20 rounded-2xl border border-white/5 group hover:bg-white/5 transition-all">
                                            <div>
                                                <div className="text-sm font-bold text-slate-200">{prize.label}</div>
                                                <div className="text-[10px] text-slate-500 font-mono tracking-tighter">Value: {formatCurr(prize.value)}</div>
                                            </div>
                                            <div className="flex items-center gap-3 bg-black/40 p-1.5 rounded-xl border border-white/10">
                                                <button onClick={() => handleCountChange(prize.key, counts[prize.key] - 1)} className="w-8 h-8 rounded-lg hover:bg-red-500/20 flex items-center justify-center text-slate-400 hover:text-red-400 transition-colors"><Minus className="w-4 h-4" /></button>
                                                <input type="number" value={counts[prize.key]} onChange={(e) => handleCountChange(prize.key, parseInt(e.target.value))} className="w-10 text-center bg-transparent font-mono text-white font-bold outline-none" />
                                                <button onClick={() => handleCountChange(prize.key, counts[prize.key] + 1)} className="w-8 h-8 rounded-lg hover:bg-emerald-500/20 flex items-center justify-center text-slate-400 hover:text-emerald-400 transition-colors"><Plus className="w-4 h-4" /></button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Right: Analytical Table */}
                            <div className="lg:col-span-8">
                                <div className="glass-panel rounded-3xl overflow-hidden border border-white/10 h-full flex flex-col shadow-2xl">
                                    <div className="p-5 bg-white/5 border-b border-white/5 flex items-center gap-2">
                                        <Table className="w-4 h-4 text-emerald-400" />
                                        <span className="text-xs font-bold uppercase text-slate-300 tracking-[0.1em]">Profit/Loss Analysis (Breakdown)</span>
                                    </div>
                                    <div className="flex-1 overflow-x-auto">
                                        <table className="w-full text-left text-sm">
                                            <thead>
                                                <tr className="bg-black/40 text-[10px] text-slate-500 uppercase font-black tracking-widest">
                                                    <th className="px-6 py-4">ประเภทรางวัล</th>
                                                    <th className="px-6 py-4 text-center">จำนวน</th>
                                                    <th className="px-6 py-4 text-right">รวมรับ (Gross)</th>
                                                    <th className="px-6 py-4 text-right text-red-400">ภาษี 1.5%</th>
                                                    <th className="px-6 py-4 text-right">กำไรสุทธิ (Net)</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-white/5 font-mono">
                                                {roiData.map((row) => (
                                                    <tr key={row.key} className={`transition-colors ${row.ticketCount > 0 ? 'bg-emerald-500/5' : 'opacity-20 hover:opacity-40'}`}>
                                                        <td className="px-6 py-4 font-sans font-bold text-slate-300">{row.label}</td>
                                                        <td className="px-6 py-4 text-center text-white">{row.ticketCount}</td>
                                                        <td className="px-6 py-4 text-right text-slate-400">{formatCurr(row.grossWinnings)}</td>
                                                        <td className="px-6 py-4 text-right text-red-400/80">-{formatCurr(row.totalDeduction)}</td>
                                                        <td className={`px-6 py-4 text-right font-bold ${row.netProfit >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                                            {row.ticketCount > 0 ? (row.netProfit >= 0 ? `+${formatCurr(row.netProfit)}` : formatCurr(row.netProfit)) : '-'}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                    <div className="p-6 bg-black/60 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
                                        <div className="flex items-start gap-3">
                                            <div className="p-2 bg-blue-500/10 rounded-lg"><Info className="w-4 h-4 text-blue-400" /></div>
                                            <div>
                                                <p className="text-[10px] text-slate-400 font-medium leading-relaxed max-w-sm">
                                                    *Net Profit คำนวณจากรายรับหลังหักอากรแสตมป์ (0.5%) และค่าธรรมเนียมบริหาร (1.0%) ลบด้วยเงินลงทุนรวม (Total Investment)
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[10px] text-red-500 font-black uppercase tracking-widest mb-1">Max Capital Exposure</p>
                                            <p className="text-2xl font-mono font-black text-red-500">-{formatCurr(totalInvestment)} <span className="text-sm">THB</span></p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Pie Chart Section - Dual Scenario View */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-10 border-t border-white/10 relative z-10">
                            {/* Scenario 1: Winning Outcome */}
                            <div className="glass-panel p-8 rounded-[2rem] bg-emerald-950/10 border border-emerald-500/20">
                                <div className="flex items-center gap-3 mb-6">
                                    <TrendingUp className="w-5 h-5 text-emerald-400" />
                                    <h3 className="text-sm font-bold uppercase tracking-widest text-emerald-400">Winning Scenario (กรณีถูกรางวัล)</h3>
                                </div>
                                <div className="h-[280px]">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={portfolioAnalysis.winChartData}
                                                cx="50%" cy="50%" innerRadius={60} outerRadius={90}
                                                paddingAngle={8} dataKey="value" stroke="none"
                                            >
                                                {portfolioAnalysis.winChartData.map((entry, index) => (
                                                    <Cell key={`win-${index}`} fill={entry.color} />
                                                ))}
                                            </Pie>
                                            <Tooltip 
                                                contentStyle={{backgroundColor: 'rgba(15, 23, 42, 0.95)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)'}}
                                                itemStyle={{color: '#fff', fontSize: '12px'}}
                                                formatter={(v: number) => formatCurr(v) + ' THB'}
                                            />
                                            <Legend verticalAlign="bottom" height={36} wrapperStyle={{fontSize: '10px', paddingTop: '20px'}} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                                <p className="text-[10px] text-slate-500 italic text-center mt-4 border-t border-white/5 pt-3">
                                    "กราฟแสดงสัดส่วนการกระจายของเงินรางวัล: ส่วนที่เป็นการคืนทุน (สีฟ้า), ภาษี (สีส้ม) และกำไรจริง (สีเขียว)"
                                </p>
                            </div>

                            {/* Scenario 2: Total Loss (The Risk Case) */}
                            <div className="glass-panel p-8 rounded-[2rem] bg-red-950/10 border border-red-500/20 relative group">
                                <div className="absolute inset-0 bg-red-500/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none rounded-[2rem]"></div>
                                <div className="flex items-center gap-3 mb-6">
                                    <ShieldAlert className="w-5 h-5 text-red-500" />
                                    <h3 className="text-sm font-bold uppercase tracking-widest text-red-400">Worst Case Scenario (กรณีไม่ถูกรางวัล)</h3>
                                </div>
                                <div className="h-[280px]">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={portfolioAnalysis.lossChartData}
                                                cx="50%" cy="50%" innerRadius={60} outerRadius={90}
                                                paddingAngle={8} dataKey="value" stroke="none"
                                            >
                                                {portfolioAnalysis.lossChartData.map((entry, index) => (
                                                    <Cell key={`loss-${index}`} fill={entry.color} />
                                                ))}
                                            </Pie>
                                            <Tooltip 
                                                contentStyle={{backgroundColor: 'rgba(15, 23, 42, 0.95)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '16px'}}
                                                formatter={(v: number) => formatCurr(v) + ' THB'}
                                            />
                                            <Legend verticalAlign="bottom" height={36} wrapperStyle={{fontSize: '10px', paddingTop: '20px'}} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="mt-4 p-4 bg-red-500/10 rounded-2xl border border-red-500/20 text-center">
                                    <span className="text-[10px] text-red-400 font-bold uppercase block">ความเสี่ยงเงินต้น (Capital at Risk)</span>
                                    <span className="text-lg font-mono font-black text-red-500">100% Loss (-{formatCurr(totalInvestment)})</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Quant Insights Card */}
                    <div className="glass-panel p-10 rounded-[2.5rem] bg-gradient-to-br from-purple-900/20 to-cyan-900/20 border border-white/10 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:scale-110 transition-transform duration-1000">
                            <Zap className="w-40 h-40 text-white fill-white" />
                        </div>
                        
                        <div className="flex items-center gap-3 mb-8 relative z-10">
                            <Sparkles className="w-6 h-6 text-yellow-400 fill-yellow-400 animate-pulse" />
                            <h3 className="text-xl font-black text-white uppercase tracking-tighter">Strategic Quant Insights</h3>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
                            <div className="space-y-3">
                                <div className="flex items-center gap-2 text-cyan-400">
                                    <Scale className="w-5 h-5" />
                                    <h4 className="text-xs font-bold uppercase">Break-Even Analysis (จุดคุ้มทุน)</h4>
                                </div>
                                <p className="text-xs text-slate-400 leading-relaxed font-light">
                                    การถูกรางวัลเลขท้าย 2 ตัว 1 ใบ หลังหักภาษี 1.5% จะเหลือเงินรับ <span className="text-emerald-400 font-bold">1,970 บาท</span> 
                                    หมายความว่าหากคุณซื้อสลากราคา 80 บาท ชุดละเกิน 24 ใบ จะเริ่มเข้าสู่เขต <span className="text-red-400">Risk-Negative</span> (ขาดทุนแม้จะถูกรางวัล) ทันที
                                </p>
                            </div>
                            <div className="space-y-3 border-x border-white/10 px-0 md:px-8">
                                <div className="flex items-center gap-2 text-purple-400">
                                    <Activity className="w-5 h-5" />
                                    <h4 className="text-xs font-bold uppercase">Tax Optimization (ผลกระทบภาษี)</h4>
                                </div>
                                <p className="text-xs text-slate-400 leading-relaxed font-light">
                                    ระบบหักอากร 0.5% และค่าธรรมเนียม 1% รวมเป็น <span className="text-orange-400 font-bold">1.5%</span> กลยุทธ์ที่ดีควรเน้นสัดส่วนกำไร (Net Margin) ที่ครอบคลุมค่าธรรมเนียมแฝงเหล่านี้อย่างน้อย 2 เท่า เพื่อให้คุ้มค่าความเสี่ยง
                                </p>
                            </div>
                            <div className="space-y-3">
                                <div className="flex items-center gap-2 text-emerald-400">
                                    <AlertCircle className="w-5 h-5" />
                                    <h4 className="text-xs font-bold uppercase">Capital Protection (การปกป้องเงินต้น)</h4>
                                </div>
                                <p className="text-xs text-slate-400 leading-relaxed font-light">
                                    แนะนำให้ตั้งค่า <span className="text-white font-bold">Max Drawdown</span> ไว้ไม่เกิน 15% ของพอร์ตโฟลิโอรวมต่อหนึ่งงวด 
                                    การจำลองสถานการณ์ Worst Case (0-Hit) ด้านบนจะช่วยให้คุณวางแผนการเดินเงิน (Position Sizing) ได้แม่นยำขึ้น
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            ) : mode === 'SENSITIVITY' ? (
                <div className="glass-panel p-8 rounded-[2rem] border-t-4 border-t-cyan-500 animate-fade-in shadow-glass">
                    <div className="flex items-center gap-2 text-cyan-400 mb-4">
                        <Table className="w-6 h-6" />
                        <h2 className="text-2xl font-black text-white tracking-tight uppercase">Sensitivity Matrix Analysis</h2>
                    </div>
                    <p className="text-slate-400 mb-8 text-sm font-medium">การทดสอบ Stress-Test เพื่อดูการเปลี่ยนแปลงของผลกำไรเมื่อปรับเปลี่ยนตัวแปรสำคัญ</p>

                    <div className="flex flex-col md:flex-row items-end gap-4 mb-10 bg-black/30 p-6 rounded-2xl border border-white/5">
                        <div className="flex-1 w-full max-w-sm">
                            <label className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-3 block">Parameter to Stress Test</label>
                            <select 
                                value={sensParam}
                                onChange={(e) => setSensParam(e.target.value as any)}
                                className="w-full glass-input rounded-xl p-3.5 text-white text-sm cursor-pointer font-bold"
                            >
                                <option value="topK">Selection Size (Top-K)</option>
                                <option value="betSizePercent">Bet Size % (Kelly Scale)</option>
                            </select>
                        </div>
                        <button 
                            onClick={() => {
                                let values = sensParam === 'topK' ? [10, 20, 30, 40, 50, 60] : [0.1, 0.2, 0.5, 1.0, 2.0];
                                setSensResults(runSensitivityAnalysis(DEFAULT_CONFIG, history, sensParam, values));
                            }}
                            className="w-full md:w-auto bg-emerald-600 hover:bg-emerald-500 text-white px-10 py-3.5 rounded-xl font-black shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all hover:-translate-y-1 flex items-center justify-center gap-2"
                        >
                            <Activity className="w-4 h-4" /> RUN STRESS TEST
                        </button>
                    </div>

                    {sensResults && (
                        <>
                            <div className="overflow-hidden rounded-2xl border border-white/10 animate-fade-in-up mb-8">
                                <table className="w-full text-left">
                                    <thead className="bg-cyan-900/30 text-cyan-400 text-[10px] uppercase font-black tracking-widest border-b border-white/5">
                                        <tr>
                                            <th className="px-6 py-5">Parameter Value</th>
                                            <th className="px-6 py-5 text-right">Net Profit</th>
                                            <th className="px-6 py-5 text-right">ROI %</th>
                                            <th className="px-6 py-5 text-right text-orange-400">Max DD %</th>
                                            <th className="px-6 py-5 text-right">Win Rate</th>
                                            <th className="px-6 py-5 text-right">PF</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-black/20 divide-y divide-white/5 font-mono">
                                        {sensResults.map((row, idx) => (
                                            <tr key={idx} className="hover:bg-white/5 transition-colors group">
                                                <td className="px-6 py-5 font-black text-white group-hover:text-cyan-400">{row.paramValue}</td>
                                                <td className={`px-6 py-5 text-right ${row.netProfit >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                                    {Math.round(row.netProfit).toLocaleString()}
                                                </td>
                                                <td className={`px-6 py-5 text-right ${row.roi >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                                    {row.roi.toFixed(2)}%
                                                </td>
                                                <td className="px-6 py-5 text-right text-orange-400">-{row.maxDrawdown.toFixed(2)}%</td>
                                                <td className="px-6 py-5 text-right text-slate-300">{row.winRate.toFixed(2)}%</td>
                                                <td className="px-6 py-5 text-right text-purple-400 font-bold">{row.profitFactor.toFixed(2)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Interpretation Guide */}
                            <div className="glass-panel p-6 rounded-2xl border-l-4 border-l-cyan-500 bg-cyan-900/10">
                                <h3 className="text-sm font-bold text-cyan-400 mb-3 flex items-center gap-2">
                                    <Microscope className="w-4 h-4" /> คำอธิบายผลการวิเคราะห์ (Analysis Insight: The Sweet Spot)
                                </h3>
                                <p className="text-xs text-slate-300 leading-relaxed space-y-2">
                                    <span className="block">1. <strong>Law of Diminishing Returns:</strong> หากคุณเพิ่มค่า Top-K (จำนวนตัวเลขที่ซื้อ) แล้ว Win Rate เพิ่มขึ้น แต่ ROI หรือ Net Profit เริ่มลดลง แสดงว่าคุณกำลังเข้าสู่จุดที่ต้นทุนเพิ่มเร็วกว่ากำไร (Inefficient Zone)</span>
                                    <span className="block">2. <strong>Risk Tolerance:</strong> ค่า Max DD % ที่สูงขึ้นตาม Bet Size บ่งบอกถึงความเสี่ยงที่เงินทุนจะลดลงอย่างรวดเร็วในช่วงที่ผิดติดต่อกัน (Cold Streak) ควรเลือกค่าที่ Max DD ไม่เกิน 20-30%</span>
                                    <span className="block">3. <strong>Optimal Strategy:</strong> จุดที่เหมาะสมที่สุด (Sweet Spot) คือค่า Parameter ที่ให้ Profit Factor สูงสุด ไม่ใช่ Net Profit สูงสุดเสมอไป เพราะมันแสดงถึงประสิทธิภาพการทำกำไรต่อ 1 หน่วยความเสี่ยง</span>
                                </p>
                            </div>
                        </>
                    )}
                </div>
            ) : (
                 <div className="glass-panel p-8 rounded-[2rem] border-t-4 border-t-purple-500 animate-fade-in shadow-glass">
                 <div className="flex items-center gap-2 text-purple-400 mb-6">
                     <Layers className="w-6 h-6" />
                     <h2 className="text-2xl font-black text-white tracking-tight uppercase">Direct A/B Comparison</h2>
                 </div>
                 <p className="text-slate-400 mb-8 text-sm font-medium">เปรียบเทียบประสิทธิภาพระหว่าง 2 กลยุทธ์ (Conservative vs Aggressive) เพื่อตัดสินใจเลือกแผนการลงทุน</p>
 
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
                     <div className="bg-cyan-900/10 p-8 rounded-3xl border border-cyan-500/20 relative group">
                         <div className="absolute top-0 right-0 px-4 py-1.5 bg-cyan-900/80 rounded-bl-2xl border-l border-b border-cyan-500/30 text-[10px] text-cyan-400 font-black tracking-widest">STRATEGY A</div>
                         <h3 className="font-bold text-cyan-400 mb-6 tracking-widest text-sm uppercase flex items-center gap-2">
                             <ShieldAlert className="w-4 h-4" /> Conservative Model
                         </h3>
                         <div className="space-y-5">
                             <div>
                                <label className="text-[10px] text-slate-500 font-black block mb-2 uppercase tracking-widest">Selection Size (Top-K)</label>
                                <input type="number" value={configA.topK} onChange={(e) => setConfigA({...configA, topK: parseInt(e.target.value)})} className="w-full glass-input rounded-xl p-3 text-white font-mono font-bold focus:border-cyan-400" />
                             </div>
                             <div>
                                <label className="text-[10px] text-slate-500 font-black block mb-2 uppercase tracking-widest">Bet Risk % (Bankroll)</label>
                                <input type="number" value={configA.betSizePercent} onChange={(e) => setConfigA({...configA, betSizePercent: parseFloat(e.target.value)})} className="w-full glass-input rounded-xl p-3 text-white font-mono font-bold focus:border-cyan-400" />
                             </div>
                         </div>
                     </div>
                     <div className="bg-purple-900/10 p-8 rounded-3xl border border-purple-500/20 relative group">
                         <div className="absolute top-0 right-0 px-4 py-1.5 bg-purple-900/80 rounded-bl-2xl border-l border-b border-purple-500/30 text-[10px] text-purple-400 font-black tracking-widest">STRATEGY B</div>
                         <h3 className="font-bold text-purple-400 mb-6 tracking-widest text-sm uppercase flex items-center gap-2">
                             <TrendingUp className="w-4 h-4" /> Aggressive Alpha
                         </h3>
                         <div className="space-y-5">
                             <div>
                                <label className="text-[10px] text-slate-500 font-black block mb-2 uppercase tracking-widest">Selection Size (Top-K)</label>
                                <input type="number" value={configB.topK} onChange={(e) => setConfigB({...configB, topK: parseInt(e.target.value)})} className="w-full glass-input rounded-xl p-3 text-white font-mono font-bold focus:border-purple-400" />
                             </div>
                             <div>
                                <label className="text-[10px] text-slate-500 font-black block mb-2 uppercase tracking-widest">Bet Risk % (Bankroll)</label>
                                <input type="number" value={configB.betSizePercent} onChange={(e) => setConfigB({...configB, betSizePercent: parseFloat(e.target.value)})} className="w-full glass-input rounded-xl p-3 text-white font-mono font-bold focus:border-purple-400" />
                             </div>
                         </div>
                     </div>
                 </div>
 
                 <div className="flex justify-center mb-12">
                     <button 
                         onClick={() => {
                             setResultA(runBacktest(history, configA));
                             setResultB(runBacktest(history, configB));
                         }}
                         className="group relative bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-white px-16 py-4 rounded-2xl font-black shadow-neon-purple transition-all transform hover:scale-105"
                     >
                         <span className="relative z-10 flex items-center gap-3 tracking-widest">
                             <Zap className="w-5 h-5 fill-white" /> EXECUTE COMPETING SIMULATION
                         </span>
                     </button>
                 </div>
 
                 {resultA && resultB && (
                     <>
                        <div className="glass-panel rounded-3xl border border-white/10 p-8 animate-fade-in-up mb-8">
                            <div className="flex justify-between text-[10px] uppercase text-slate-500 font-black tracking-[0.2em] border-b border-white/10 pb-6 mb-6">
                                <span className="w-1/3 text-right pr-10 text-cyan-400">Strategy A Results</span>
                                <span className="w-1/3 text-center text-white bg-white/5 py-1 rounded-full">Comparative Metrics</span>
                                <span className="w-1/3 text-left pl-10 text-purple-400">Strategy B Results</span>
                            </div>
                            <MetricRow label="Net Profit (กำไรสุทธิ)" valA={resultA.totalNetProfit} valB={resultB.totalNetProfit} format={(v) => Math.round(v).toLocaleString()} />
                            <MetricRow label="ROI % (ผลตอบแทน)" valA={resultA.roi} valB={resultB.roi} />
                            <MetricRow label="Max Drawdown % (ความเสี่ยง)" valA={resultA.maxDrawdown} valB={resultB.maxDrawdown} inverse={true} />
                            <MetricRow label="Win Rate % (โอกาสชนะ)" valA={resultA.winRate} valB={resultB.winRate} />
                            <MetricRow label="Profit Factor (ความคุ้มค่า)" valA={resultA.profitFactor} valB={resultB.profitFactor} />
                            <MetricRow label="Payoff Ratio (สัดส่วน)" valA={resultA.payoffRatio} valB={resultB.payoffRatio} />
                        </div>

                        {/* Strategic Verdict */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in-up">
                            <div className={`p-6 rounded-2xl border ${resultA.profitFactor > resultB.profitFactor ? 'bg-cyan-900/20 border-cyan-500/50' : 'bg-black/20 border-white/5 opacity-50'}`}>
                                <h4 className="text-cyan-400 font-bold mb-2 flex items-center gap-2">
                                    <BookOpen className="w-4 h-4" /> Strategy A Verdict
                                </h4>
                                <p className="text-xs text-slate-300 leading-relaxed">
                                    เหมาะสำหรับตลาดที่มีความผันผวนสูง หรือผู้ที่มีเงินทุนจำกัด (Limited Capital) เนื่องจากเน้นการรักษาเงินต้น (Low Drawdown) แม้กำไรอาจจะไม่สูงเท่า B แต่มีความสม่ำเสมอมากกว่า
                                </p>
                            </div>
                            <div className={`p-6 rounded-2xl border ${resultB.profitFactor >= resultA.profitFactor ? 'bg-purple-900/20 border-purple-500/50' : 'bg-black/20 border-white/5 opacity-50'}`}>
                                <h4 className="text-purple-400 font-bold mb-2 flex items-center gap-2">
                                    <TrendingUp className="w-4 h-4" /> Strategy B Verdict
                                </h4>
                                <p className="text-xs text-slate-300 leading-relaxed">
                                    เหมาะสำหรับช่วงที่ตลาดเป็นใจ (Bullish/Trend) หรือผู้ที่รับความเสี่ยงได้สูง (High Risk Tolerance) เพื่อแลกกับผลตอบแทนแบบทวีคูณ (Exponential Growth) ต้องระวังช่วง Drawdown ที่ลึกกว่า
                                </p>
                            </div>
                        </div>
                     </>
                 )}
             </div>
            )}
        </div>
    );
};

const MetricRow = ({ label, valA, valB, format = (v: number) => v.toFixed(2), inverse = false }: { label: string, valA?: number, valB?: number, format?: (v: number) => string, inverse?: boolean }) => {
    if (valA === undefined || valB === undefined) return null;
    const diff = valB - valA;
    // Standard logic: Higher is better. Inverse logic (e.g. Drawdown): Lower is better.
    const isBBetter = inverse ? valB < valA : valB > valA;
    
    const colorB = isBBetter ? 'text-emerald-400 bg-emerald-500/10' : 'text-red-400 bg-red-500/10';
    const colorA = !isBBetter ? 'text-emerald-400 bg-emerald-500/10' : 'text-red-400 bg-red-500/10';
    
    return (
        <div className="flex justify-between items-center py-5 border-b border-white/5 last:border-0 hover:bg-white/5 transition-all px-4 rounded-xl">
            <div className="w-1/3 font-mono text-xl text-cyan-300 text-right pr-10 font-black relative">
                {format(valA)}
                {!isBBetter && <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-emerald-500">WIN</span>}
            </div>
            <div className="w-1/3 text-center text-[10px] text-slate-500 font-bold uppercase tracking-widest">{label}</div>
            <div className="w-1/3 font-mono text-xl text-purple-300 text-left pl-10 flex items-center gap-3 font-black relative">
                {format(valB)}
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isBBetter ? 'text-emerald-400 bg-emerald-500/10' : 'text-red-400 bg-red-500/10'}`}>
                    {diff > 0 ? '+' : ''}{format(diff)}
                </span>
                {isBBetter && <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-emerald-500">WIN</span>}
            </div>
        </div>
    );
};

export default ScenarioLab;
