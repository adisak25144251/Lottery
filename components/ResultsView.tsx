
import React, { useState, useMemo } from 'react';
import { BacktestSummary } from '../types';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, Activity, AlertTriangle, Scale, Target, Skull, Crosshair, HelpCircle, BookOpen, Info, ChevronLeft, ChevronRight } from 'lucide-react';

interface Props {
  results: BacktestSummary | null;
  isLoading?: boolean;
}

const KPICard: React.FC<{ title: string; value: string; icon: React.ReactNode; subtext?: string; color: "cyan" | "emerald" | "red" | "orange" | "purple" }> = ({ title, value, icon, subtext, color }) => {
    
    let borderClass = "";
    let textClass = "";
    let shadowClass = "";
    let hoverShadowClass = "";

    switch(color) {
        case 'cyan': 
            borderClass = "border-cyan-500/30"; 
            textClass = "text-cyan-400"; 
            shadowClass = "shadow-[0_0_15px_rgba(6,182,212,0.1)]"; 
            hoverShadowClass = "group-hover:shadow-[0_0_25px_rgba(6,182,212,0.3)]";
            break;
        case 'emerald': 
            borderClass = "border-emerald-500/30"; 
            textClass = "text-emerald-400"; 
            shadowClass = "shadow-[0_0_15px_rgba(16,185,129,0.1)]"; 
            hoverShadowClass = "group-hover:shadow-[0_0_25px_rgba(16,185,129,0.3)]";
            break;
        case 'red': 
            borderClass = "border-red-500/30"; 
            textClass = "text-red-400"; 
            shadowClass = "shadow-[0_0_15px_rgba(239,68,68,0.1)]"; 
            hoverShadowClass = "group-hover:shadow-[0_0_25px_rgba(239,68,68,0.3)]";
            break;
        case 'orange': 
            borderClass = "border-orange-500/30"; 
            textClass = "text-orange-400"; 
            shadowClass = "shadow-[0_0_15px_rgba(249,115,22,0.1)]"; 
            hoverShadowClass = "group-hover:shadow-[0_0_25px_rgba(249,115,22,0.3)]";
            break;
        case 'purple': 
            borderClass = "border-purple-500/30"; 
            textClass = "text-purple-400"; 
            shadowClass = "shadow-[0_0_15px_rgba(139,92,246,0.1)]"; 
            hoverShadowClass = "group-hover:shadow-[0_0_25px_rgba(139,92,246,0.3)]";
            break;
    }

    return (
        <div className={`glass-panel p-5 rounded-2xl border ${borderClass} ${shadowClass} ${hoverShadowClass} relative overflow-hidden group transition-all duration-300 hover:-translate-y-1`}>
            <div className={`absolute top-0 right-0 p-3 opacity-20 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500 ${textClass}`}>
                {icon}
            </div>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">{title}</p>
            <h3 className={`text-2xl font-mono font-bold ${textClass} drop-shadow-md`}>{value}</h3>
            {subtext && <p className="text-[10px] text-slate-500 mt-2 font-mono">{subtext}</p>}
        </div>
    )
};

const SkeletonLoader: React.FC = () => (
    <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-white/5 rounded-2xl"></div>)}
        </div>
        <div className="h-64 bg-white/5 rounded-2xl"></div>
        <div className="h-96 bg-white/5 rounded-2xl"></div>
    </div>
);

const AnalysisGuide: React.FC = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4 bg-slate-900/50 p-6 rounded-2xl border border-white/5 animate-fade-in">
        <div className="col-span-full flex items-center gap-2 mb-2 pb-2 border-b border-white/5">
            <BookOpen className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-bold text-white uppercase tracking-widest">คำอธิบายตัวชี้วัด (Metrics Glossary)</span>
        </div>
        
        <div className="space-y-1">
            <span className="text-[10px] text-emerald-400 font-bold uppercase">Net Profit (กำไรสุทธิ)</span>
            <p className="text-[10px] text-slate-400 leading-relaxed">
                ผลกำไรที่แท้จริงหลังจากหักต้นทุนการซื้อสลากทั้งหมดแล้ว หากเป็นลบแสดงว่ากลยุทธ์ขาดทุน
            </p>
        </div>
        <div className="space-y-1">
            <span className="text-[10px] text-orange-400 font-bold uppercase">Max Drawdown (ความเสี่ยงสูงสุด)</span>
            <p className="text-[10px] text-slate-400 leading-relaxed">
                เปอร์เซ็นต์การลดลงของพอร์ตจากจุดสูงสุดเดิมที่เคยทำได้ (Peak-to-Valley) ค่านี้ยิ่งน้อยยิ่งดี หากเกิน 20% ถือว่ามีความเสี่ยงสูง
            </p>
        </div>
        <div className="space-y-1">
            <span className="text-[10px] text-purple-400 font-bold uppercase">Profit Factor (ดัชนีความคุ้มค่า)</span>
            <p className="text-[10px] text-slate-400 leading-relaxed">
                สัดส่วน (กำไรทั้งหมด / ขาดทุนทั้งหมด) ค่ามาตรฐานควรเกิน 1.5 หากต่ำกว่า 1.0 คือระบบเทรดที่ขาดทุนในระยะยาว
            </p>
        </div>
        <div className="space-y-1">
            <span className="text-[10px] text-cyan-400 font-bold uppercase">Win Rate (อัตราการชนะ)</span>
            <p className="text-[10px] text-slate-400 leading-relaxed">
                ความถี่ในการถูกรางวัลเทียบกับจำนวนงวดทั้งหมด Win Rate ต่ำไม่ได้แปลว่าแย่ หาก Payoff Ratio สูงพอ
            </p>
        </div>
        <div className="space-y-1">
            <span className="text-[10px] text-blue-400 font-bold uppercase">Payoff Ratio (สัดส่วนผลตอบแทน)</span>
            <p className="text-[10px] text-slate-400 leading-relaxed">
                (กำไรเฉลี่ยต่อครั้ง / ขาดทุนเฉลี่ยต่อครั้ง) บ่งบอกว่าเมื่อถูกรางวัล ได้เงินคุ้มค่ากับความเสี่ยงที่เสียไปหรือไม่
            </p>
        </div>
        <div className="space-y-1">
            <span className="text-[10px] text-red-400 font-bold uppercase">Ruin Probability (โอกาสล้างพอร์ต)</span>
            <p className="text-[10px] text-slate-400 leading-relaxed">
                หากเส้นกราฟ Equity ลดลงแตะศูนย์ แสดงว่าเงินทุนไม่เพียงพอต่อการทนแรงเหวี่ยง (Volatility) ของกลยุทธ์
            </p>
        </div>
    </div>
);

const ResultsView: React.FC<Props> = ({ results, isLoading }) => {
  const [showGuide, setShowGuide] = useState(true);
  const [page, setPage] = useState(1);
  const ITEMS_PER_PAGE = 20;

  if (isLoading) return <SkeletonLoader />;

  if (!results) {
    return (
        <div className="flex flex-col items-center justify-center h-64 text-slate-500 glass-panel rounded-2xl border-dashed border-slate-700">
            <Activity className="w-16 h-16 mb-4 text-slate-700 animate-pulse" />
            <p className="uppercase tracking-widest text-sm">Waiting for Execution...</p>
        </div>
    );
  }

  const formatMoney = (val: number | undefined) => {
      if (val === undefined || val === null || isNaN(val) || !Number.isFinite(val)) {
          return '0 THB';
      }
      return new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB', maximumFractionDigits: 0 }).format(val);
  };

  const isProfit = results.totalNetProfit >= 0;

  // Pagination Logic
  const totalPages = Math.ceil(results.dailyResults.length / ITEMS_PER_PAGE);
  const paginatedData = results.dailyResults.slice().reverse().slice(
      (page - 1) * ITEMS_PER_PAGE, 
      page * ITEMS_PER_PAGE
  );

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Header Actions */}
      <div className="flex justify-end">
          <button 
            onClick={() => setShowGuide(!showGuide)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all duration-300 hover:scale-105 active:scale-95 ${showGuide ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/50' : 'bg-slate-800 text-slate-500 border border-transparent hover:text-white'}`}
          >
            <HelpCircle className="w-3 h-3" />
            {showGuide ? 'Hide Analysis Guide' : 'Show Analysis Guide'}
          </button>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard 
            title="Final Bankroll" 
            value={formatMoney(results.finalBankroll)} 
            icon={results.isRuined ? <Skull className="w-6 h-6"/> : <DollarSign className="w-6 h-6" />}
            subtext={`Init: ${formatMoney(results.config.initialBankroll)}`}
            color={results.isRuined ? 'red' : (isProfit ? 'emerald' : 'orange')}
        />
        <KPICard 
            title="Net Profit/Loss" 
            value={(results.totalNetProfit > 0 ? '+' : '') + formatMoney(results.totalNetProfit)} 
            icon={<TrendingUp className="w-6 h-6"/>}
            subtext={`ROI: ${results.roi.toFixed(2)}%`}
            color={isProfit ? 'cyan' : 'red'}
        />
        <KPICard 
            title="Max Drawdown" 
            value={`-${results.maxDrawdown.toFixed(2)}%`} 
            icon={<AlertTriangle className="w-6 h-6"/>}
            subtext="Peak-to-Trough Decline"
            color="orange"
        />
        <KPICard 
            title="Win Rate" 
            value={`${results.winRate.toFixed(2)}%`} 
            icon={<Target className="w-6 h-6"/>}
            subtext={`PF: ${results.profitFactor.toFixed(2)}`}
            color="purple"
        />
      </div>

      {/* Advanced Metrics (Pro Stats) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <KPICard 
            title="Avg Win Trade" 
            value={formatMoney(results.avgWin)} 
            icon={<TrendingUp className="w-5 h-5"/>}
            color="emerald"
        />
        <KPICard 
            title="Avg Loss Trade" 
            value={formatMoney(results.avgLoss)} 
            icon={<TrendingDown className="w-5 h-5"/>}
            color="red"
        />
         <KPICard 
            title="Payoff Ratio" 
            value={`${results.payoffRatio.toFixed(2)}`} 
            icon={<Scale className="w-5 h-5"/>}
            color="cyan"
        />
      </div>

      {/* Glossary Section */}
      {showGuide && <AnalysisGuide />}

      {/* Equity Curve */}
      <div className="glass-panel p-6 rounded-2xl relative hover:border-white/20 transition-colors duration-500">
        <div className="flex justify-between items-center mb-6">
            <h3 className="text-sm font-bold text-slate-300 flex items-center gap-2 uppercase tracking-wide">
                <TrendingUp className="w-4 h-4 text-cyan-500" />
                Equity Curve Simulation
            </h3>
            <span className="text-[10px] text-slate-500 border border-white/10 px-2 py-1 rounded bg-black/20">
                Growth of ฿{results.config.initialBankroll.toLocaleString()} Investment
            </span>
        </div>
        
        <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={results.dailyResults}>
                    <defs>
                        <linearGradient id="colorBankroll" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={isProfit ? "#06b6d4" : "#ef4444"} stopOpacity={0.4}/>
                            <stop offset="95%" stopColor={isProfit ? "#06b6d4" : "#ef4444"} stopOpacity={0}/>
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                    <XAxis 
                        dataKey="date" 
                        stroke="#64748b" 
                        tick={{fontSize: 10, fill: '#94a3b8'}} 
                        tickFormatter={(val) => new Date(val).toLocaleDateString('th-TH', { month: 'short', day: 'numeric'})} 
                        axisLine={false}
                        tickLine={false}
                    />
                    <YAxis 
                        stroke="#64748b" 
                        tick={{fontSize: 10, fill: '#94a3b8'}} 
                        width={80} 
                        axisLine={false}
                        tickLine={false}
                    />
                    <Tooltip 
                        contentStyle={{backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(255,255,255,0.1)', color: '#e2e8f0', backdropFilter: 'blur(4px)', borderRadius: '12px'}}
                        formatter={(val: number) => formatMoney(val)}
                    />
                    <Area 
                        type="monotone" 
                        dataKey="bankroll" 
                        stroke={isProfit ? "#06b6d4" : "#ef4444"} 
                        strokeWidth={2}
                        fillOpacity={1} 
                        fill="url(#colorBankroll)" 
                        name="Equity"
                        animationDuration={1500}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
        <div className="mt-4 p-4 bg-cyan-900/10 rounded-xl border border-cyan-500/10 flex items-start gap-3">
            <Info className="w-4 h-4 text-cyan-500 mt-0.5" />
            <p className="text-[10px] text-slate-400 leading-relaxed">
                <strong>การอ่านกราฟ Equity Curve:</strong> กราฟที่ชันขึ้นแสดงถึงกำไรที่เติบโต กราฟที่เรียบแบน (Flat) แสดงถึงช่วงเวลาที่กลยุทธ์ไม่ทำงาน (Stagnation) หากกราฟดิ่งลงอย่างรุนแรง แสดงถึงความเสี่ยงที่ควบคุมไม่ได้ ควรพิจารณาลดขนาดการลงทุน (Bet Size) หรือปรับกลยุทธ์
            </p>
        </div>
      </div>

      {/* Drawdown Chart */}
      <div className="glass-panel p-6 rounded-2xl hover:border-white/20 transition-colors duration-500">
        <h3 className="text-sm font-bold text-slate-300 mb-6 uppercase tracking-wide">Drawdown Depth (Underwater Chart)</h3>
        <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={results.dailyResults}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                    <XAxis dataKey="date" hide />
                    <YAxis stroke="#64748b" width={50} domain={[0, 'auto']} tick={{fontSize: 10}} axisLine={false} tickLine={false}/>
                    <Tooltip 
                         contentStyle={{backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(255,255,255,0.1)', color: '#e2e8f0', borderRadius: '12px'}}
                         formatter={(val: number) => `-${val.toFixed(2)}%`}
                    />
                    <Area type="step" dataKey="drawdown" stroke="#f97316" strokeWidth={2} fill="#f97316" fillOpacity={0.2} name="Drawdown %" animationDuration={1500} />
                </AreaChart>
            </ResponsiveContainer>
        </div>
        <div className="mt-4 p-4 bg-orange-900/10 rounded-xl border border-orange-500/10 flex items-start gap-3">
            <Info className="w-4 h-4 text-orange-500 mt-0.5" />
            <p className="text-[10px] text-slate-400 leading-relaxed">
                <strong>การอ่านกราฟ Drawdown:</strong> พื้นที่สีส้มแสดงถึง "หลุมรายได้" หรือช่วงเวลาที่พอร์ตอยู่ต่ำกว่าจุดสูงสุดเดิม (High Water Mark) ความลึกของกราฟบอกถึงความเสียหายสูงสุด (Max Pain) และความกว้างบอกถึงระยะเวลาที่ใช้ในการฟื้นตัว (Recovery Time)
            </p>
        </div>
      </div>

      {/* Recent Trades Table with Pagination */}
      <div className="glass-panel rounded-2xl overflow-hidden shadow-lg flex flex-col">
        <div className="p-4 border-b border-white/5 bg-black/20 flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wide">Transaction Logs</h3>
            <div className="flex items-center gap-3">
                <span className="text-[10px] text-slate-500">Page {page} of {totalPages}</span>
                <div className="flex gap-1">
                    <button 
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        disabled={page === 1}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-400"
                    >
                        <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button 
                        onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                        disabled={page === totalPages}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-400"
                    >
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
        <div className="overflow-x-auto min-h-[400px]">
            <table className="w-full text-sm text-left text-slate-400">
                <thead className="text-xs text-slate-500 uppercase bg-black/40 font-bold sticky top-0 z-10 backdrop-blur-md">
                    <tr>
                        <th className="px-6 py-4">Date</th>
                        <th className="px-6 py-4">Result</th>
                        <th className="px-6 py-4 text-right">Invest</th>
                        <th className="px-6 py-4 text-right">Return</th>
                        <th className="px-6 py-4 text-right">Net P/L</th>
                        <th className="px-6 py-4 text-right">Balance</th>
                        <th className="px-6 py-4 text-center">Status</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                    {paginatedData.map((row) => (
                        <tr key={row.drawId} className="hover:bg-white/5 transition-colors group">
                            <td className="px-6 py-4 font-mono text-xs text-slate-400 group-hover:text-white transition-colors">{new Date(row.date).toLocaleDateString('th-TH')}</td>
                            <td className="px-6 py-4 font-mono text-white font-bold group-hover:scale-110 origin-left transition-transform">{row.actualNumber}</td>
                            <td className="px-6 py-4 text-right font-mono text-xs text-slate-300">{formatMoney(row.totalCost)}</td>
                            <td className="px-6 py-4 text-right font-mono text-xs text-emerald-400">{formatMoney(row.winnings)}</td>
                            <td className={`px-6 py-4 text-right font-mono font-bold ${row.netProfit >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                {row.netProfit >= 0 ? '+' : ''}{formatMoney(row.netProfit)}
                            </td>
                            <td className="px-6 py-4 text-right font-mono text-xs text-slate-300">{formatMoney(row.bankroll)}</td>
                            <td className="px-6 py-4 text-center">
                                {row.totalCost > 0 ? (
                                    <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded-full ${row.isWin ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50' : 'bg-slate-800 text-slate-500'}`}>
                                        {row.isWin ? 'WIN' : 'LOSS'}
                                    </span>
                                ) : (
                                    <span className="text-[10px] uppercase font-bold px-2 py-1 rounded-full bg-yellow-500/20 text-yellow-500 border border-yellow-500/50">
                                        SKIP
                                    </span>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
      </div>

    </div>
  );
};

export default ResultsView;
