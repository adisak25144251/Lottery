
import React, { useState, useEffect, useMemo } from 'react';
import { MMLog, MMState, MMTradePlan, RiskProfileType, BetType } from '../types';
import { calculateTradePlan, executeTradeClose } from '../services/moneyManagementEngine';
import { Shield, Wallet, Activity, AlertTriangle, FileCheck, CheckCircle2, History, TrendingUp, TrendingDown, Save, Lock, ArrowRight, Clipboard, ChevronDown, ChevronUp, Trash2, RefreshCw } from 'lucide-react';

const INITIAL_MM_STATE: MMState = {
    currentBankroll: 0,
    athBankroll: 0,
    riskProfile: 'Standard',
    consecutiveLosses: 0,
    logs: [],
    pendingPlan: null
};

// Payout Defaults (approximate for typical Web/App)
const PAYOUT_DEFAULT: Record<BetType, number> = { 
    reward1: 6000000, // Usually fixed, but treat as 1 unit pays this for simplicity or treat as fixed value logic later
    top3: 900,
    top2: 90,
    last2: 90,
    front3: 450,
    back3: 450
};

const MoneyManagement: React.FC = () => {
    // Persistent State (Bankroll, Logs, Logic State)
    const [state, setState] = useState<MMState>(() => {
        const saved = localStorage.getItem('MM_STATE');
        return saved ? JSON.parse(saved) : INITIAL_MM_STATE;
    });

    useEffect(() => {
        localStorage.setItem('MM_STATE', JSON.stringify(state));
    }, [state]);

    // Load UI State (Inputs, Form Data)
    const savedUI = useMemo(() => {
        const s = localStorage.getItem('MM_UI_STATE');
        return s ? JSON.parse(s) : null;
    }, []);

    // Inputs
    const [setupMode, setSetupMode] = useState(state.currentBankroll === 0);
    const [drawDate, setDrawDate] = useState(savedUI?.drawDate || new Date().toISOString().split('T')[0]);
    
    // Candidate Strings
    const [candReward1, setCandReward1] = useState(savedUI?.candReward1 || "");
    const [candTop3, setCandTop3] = useState(savedUI?.candTop3 || "");
    const [candTop2, setCandTop2] = useState(savedUI?.candTop2 || "");
    const [candLast2, setCandLast2] = useState(savedUI?.candLast2 || "");
    const [candFront3, setCandFront3] = useState(savedUI?.candFront3 || "");
    const [candBack3, setCandBack3] = useState(savedUI?.candBack3 || "");

    const [unitBet, setUnitBet] = useState(savedUI?.unitBet || 100);
    const [payouts, setPayouts] = useState(savedUI?.payouts || PAYOUT_DEFAULT);
    const [tempPlan, setTempPlan] = useState<MMTradePlan | null>(savedUI?.tempPlan || null);

    // Closing Inputs
    const [actReward1, setActReward1] = useState(savedUI?.actReward1 || "");
    const [actLast2, setActLast2] = useState(savedUI?.actLast2 || "");
    const [actFront3a, setActFront3a] = useState(savedUI?.actFront3a || "");
    const [actFront3b, setActFront3b] = useState(savedUI?.actFront3b || "");
    const [actBack3a, setActBack3a] = useState(savedUI?.actBack3a || "");
    const [actBack3b, setActBack3b] = useState(savedUI?.actBack3b || "");

    // Persist UI State changes
    useEffect(() => {
        const uiState = {
            drawDate,
            candReward1, candTop3, candTop2, candLast2, candFront3, candBack3,
            unitBet,
            payouts,
            tempPlan,
            actReward1, actLast2, actFront3a, actFront3b, actBack3a, actBack3b
        };
        localStorage.setItem('MM_UI_STATE', JSON.stringify(uiState));
    }, [
        drawDate,
        candReward1, candTop3, candTop2, candLast2, candFront3, candBack3,
        unitBet,
        payouts,
        tempPlan,
        actReward1, actLast2, actFront3a, actFront3b, actBack3a, actBack3b
    ]);

    const handleSetup = (bankroll: number, profile: RiskProfileType) => {
        setState(prev => ({
            ...prev,
            currentBankroll: bankroll,
            athBankroll: bankroll,
            riskProfile: profile
        }));
        setSetupMode(false);
    };

    const parseInput = (str: string, digits: number) => {
        return str.split(/[\s,]+/).filter(x => x.length === digits && /^\d+$/.test(x));
    }

    const handlePlan = () => {
        const candidates = {
            reward1: parseInput(candReward1, 6),
            top3: parseInput(candTop3, 3),
            top2: parseInput(candTop2, 2),
            last2: parseInput(candLast2, 2),
            front3: parseInput(candFront3, 3),
            back3: parseInput(candBack3, 3),
        };
        
        const plan = calculateTradePlan(state, candidates, unitBet, drawDate);
        setTempPlan(plan);
    };

    const handleCommit = () => {
        if (!tempPlan) return;
        setState(prev => ({ ...prev, pendingPlan: tempPlan }));
        setTempPlan(null);
    };

    const handleClose = () => {
        if (!state.pendingPlan) return;
        const actual = { 
            reward1: actReward1,
            last2: actLast2, 
            front3a: actFront3a, 
            front3b: actFront3b,
            back3a: actBack3a,
            back3b: actBack3b
        };
        const { newState } = executeTradeClose(state.pendingPlan, state, actual, payouts);
        setState(newState);
        
        // Reset Inputs after successful close
        setActReward1(""); setActLast2("");
        setActFront3a(""); setActFront3b("");
        setActBack3a(""); setActBack3b("");
        
        setCandReward1(""); setCandTop3(""); setCandTop2("");
        setCandLast2(""); setCandFront3(""); setCandBack3("");
        
        // Clear temp plan from UI state
        setTempPlan(null);
    };

    const handleResetSystem = () => {
        if (confirm("⚠️ WARNING: This will WIPE ALL DATA (Bankroll, Logs, Current Plans). Are you sure?")) {
            localStorage.removeItem('MM_STATE');
            localStorage.removeItem('MM_UI_STATE');
            window.location.reload();
        }
    };

    const formatMoney = (n: number) => n.toLocaleString('th-TH', { style: 'currency', currency: 'THB', maximumFractionDigits: 0 });

    if (setupMode) {
        return (
            <div className="max-w-md mx-auto glass-panel p-8 rounded-2xl mt-10">
                <div className="text-center mb-8">
                    <Shield className="w-12 h-12 text-cyan-400 mx-auto mb-4" />
                    <h2 className="text-xl font-bold text-white">INITIALIZE OFFICER</h2>
                    <p className="text-slate-400 text-sm mt-2">ตั้งค่าเริ่มต้นพอร์ตการลงทุนของคุณ</p>
                </div>
                <div className="space-y-6">
                    <div>
                        <label className="text-xs font-bold text-cyan-400 uppercase">Starting Bankroll (THB)</label>
                        <input 
                            type="number" 
                            className="w-full glass-input p-3 rounded-xl mt-2 text-lg font-mono text-white" 
                            placeholder="e.g. 100000"
                            id="init-bankroll"
                        />
                    </div>
                    <div>
                        <label className="text-xs font-bold text-cyan-400 uppercase">Risk Profile</label>
                        <div className="grid grid-cols-3 gap-2 mt-2">
                            {['Conservative', 'Standard', 'Aggressive'].map((p) => (
                                <button 
                                    key={p}
                                    id={`btn-${p}`}
                                    className="p-2 rounded-lg border border-white/10 text-xs font-bold hover:bg-white/10 focus:ring-2 focus:ring-cyan-500"
                                    onClick={() => {
                                        const el = document.getElementById('init-bankroll') as HTMLInputElement;
                                        handleSetup(parseInt(el.value) || 0, p as RiskProfileType);
                                    }}
                                >
                                    {p}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const drawdownPct = state.athBankroll > 0 ? ((state.athBankroll - state.currentBankroll) / state.athBankroll) * 100 : 0;

    return (
        <div className="animate-fade-in space-y-6 pb-20">
            {/* Header / Stats Bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="glass-panel p-4 rounded-xl flex flex-col justify-center border-l-4 border-l-cyan-500 relative overflow-hidden">
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Current Equity</span>
                    <span className="text-2xl font-mono font-bold text-white mt-1">{formatMoney(state.currentBankroll)}</span>
                    <Wallet className="absolute right-2 top-2 w-12 h-12 text-cyan-500/10" />
                </div>
                <div className="glass-panel p-4 rounded-xl flex flex-col justify-center border-l-4 border-l-purple-500 relative">
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Risk Profile</span>
                    <span className="text-lg font-bold text-purple-400 mt-1">{state.riskProfile}</span>
                    <Activity className="absolute right-2 top-2 w-12 h-12 text-purple-500/10" />
                </div>
                <div className="glass-panel p-4 rounded-xl flex flex-col justify-center border-l-4 border-l-orange-500 relative">
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Drawdown</span>
                    <span className={`text-xl font-mono font-bold mt-1 ${drawdownPct > 20 ? 'text-red-500' : 'text-orange-400'}`}>
                        -{drawdownPct.toFixed(2)}%
                    </span>
                    <TrendingDown className="absolute right-2 top-2 w-12 h-12 text-orange-500/10" />
                </div>
                <div className="glass-panel p-4 rounded-xl flex flex-col justify-center border-l-4 border-l-emerald-500 relative">
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Logs</span>
                    <span className="text-2xl font-mono font-bold text-emerald-400 mt-1">{state.logs.length}</span>
                    <History className="absolute right-2 top-2 w-12 h-12 text-emerald-500/10" />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Main Action Panel */}
                <div className="lg:col-span-2 space-y-6">
                    
                    {/* Active Plan / Closing Phase */}
                    {state.pendingPlan && (
                        <div className="glass-panel p-6 rounded-2xl border border-yellow-500/30 bg-yellow-900/10 animate-pulse-fast">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2 text-yellow-400">
                                    <Lock className="w-5 h-5" />
                                    <h3 className="font-bold uppercase tracking-wider">Active Trade Locked</h3>
                                </div>
                                <span className="text-xs font-mono text-slate-400">{state.pendingPlan.drawDate}</span>
                            </div>
                            
                            <div className="bg-black/20 p-4 rounded-xl mb-6">
                                <div className="flex justify-between text-sm mb-2">
                                    <span className="text-slate-400">Total Commitment:</span>
                                    <span className="text-white font-mono">{formatMoney(state.pendingPlan.totalBet)}</span>
                                </div>
                                <div className="text-xs text-slate-500">
                                    Please enter official results to finalize PnL.
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                <div>
                                    <label className="text-[10px] text-yellow-400 uppercase font-bold">รางวัลที่ 1 (6 ตัว) - สำคัญ!</label>
                                    <input value={actReward1} onChange={e => setActReward1(e.target.value)} className="w-full glass-input p-3 rounded-lg mt-1 font-mono text-center text-xl tracking-widest" placeholder="XXXXXX" maxLength={6} />
                                    <p className="text-[9px] text-slate-400 mt-1">*ระบบจะตัดเกรด 3 ตัวบน/2 ตัวบน จากเลขนี้</p>
                                </div>
                                <div>
                                    <label className="text-[10px] text-yellow-400 uppercase font-bold">เลขท้าย 2 ตัว</label>
                                    <input value={actLast2} onChange={e => setActLast2(e.target.value)} className="w-full glass-input p-3 rounded-lg mt-1 font-mono text-center text-xl" placeholder="XX" maxLength={2} />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                                <div>
                                    <label className="text-[10px] text-yellow-400 uppercase font-bold">3 ตัวหน้า (A)</label>
                                    <input value={actFront3a} onChange={e => setActFront3a(e.target.value)} className="w-full glass-input p-2 rounded-lg mt-1 font-mono text-center" placeholder="XXX" maxLength={3} />
                                </div>
                                <div>
                                    <label className="text-[10px] text-yellow-400 uppercase font-bold">3 ตัวหน้า (B)</label>
                                    <input value={actFront3b} onChange={e => setActFront3b(e.target.value)} className="w-full glass-input p-2 rounded-lg mt-1 font-mono text-center" placeholder="XXX" maxLength={3} />
                                </div>
                                <div>
                                    <label className="text-[10px] text-yellow-400 uppercase font-bold">3 ตัวท้าย (A)</label>
                                    <input value={actBack3a} onChange={e => setActBack3a(e.target.value)} className="w-full glass-input p-2 rounded-lg mt-1 font-mono text-center" placeholder="XXX" maxLength={3} />
                                </div>
                                <div>
                                    <label className="text-[10px] text-yellow-400 uppercase font-bold">3 ตัวท้าย (B)</label>
                                    <input value={actBack3b} onChange={e => setActBack3b(e.target.value)} className="w-full glass-input p-2 rounded-lg mt-1 font-mono text-center" placeholder="XXX" maxLength={3} />
                                </div>
                            </div>

                            <button onClick={handleClose} className="w-full py-4 rounded-xl bg-gradient-to-r from-yellow-600 to-orange-600 font-bold text-white shadow-lg hover:scale-[1.02] transition-transform">
                                CLOSE PERIOD & RECORD LOG
                            </button>
                        </div>
                    )}

                    {/* Planning Phase */}
                    {!state.pendingPlan && (
                        <div className="glass-panel p-6 rounded-2xl">
                            <div className="flex items-center gap-2 mb-6 pb-4 border-b border-white/5">
                                <FileCheck className="w-5 h-5 text-cyan-400" />
                                <h3 className="font-bold text-white uppercase tracking-wider">New Trade Plan</h3>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                <div>
                                    <label className="text-[10px] text-slate-400 uppercase font-bold">Draw Date</label>
                                    <input type="date" value={drawDate} onChange={e => setDrawDate(e.target.value)} className="w-full glass-input p-2 rounded-lg mt-1 text-sm text-white" />
                                </div>
                                <div>
                                    <label className="text-[10px] text-slate-400 uppercase font-bold">Desired Unit Bet (THB)</label>
                                    <input type="number" value={unitBet} onChange={e => setUnitBet(parseInt(e.target.value))} className="w-full glass-input p-2 rounded-lg mt-1 text-sm text-white font-mono" />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                                <div className="space-y-4">
                                    <div className="p-3 bg-black/20 rounded-xl border border-white/5">
                                        <label className="text-[10px] text-yellow-400 uppercase font-bold flex justify-between">
                                            <span>รางวัลที่ 1 (6 Digits)</span>
                                            <span className="opacity-50">High Risk</span>
                                        </label>
                                        <textarea 
                                            value={candReward1} onChange={e => setCandReward1(e.target.value)}
                                            className="w-full glass-input p-2 rounded-lg mt-1 h-16 font-mono text-sm"
                                            placeholder="Example: 123456, 987654"
                                        />
                                    </div>
                                    <div className="p-3 bg-black/20 rounded-xl border border-white/5">
                                        <label className="text-[10px] text-purple-400 uppercase font-bold">3 ตัวบน (Top 3)</label>
                                        <textarea 
                                            value={candTop3} onChange={e => setCandTop3(e.target.value)}
                                            className="w-full glass-input p-2 rounded-lg mt-1 h-16 font-mono text-sm"
                                            placeholder="Example: 123, 456"
                                        />
                                    </div>
                                    <div className="p-3 bg-black/20 rounded-xl border border-white/5">
                                        <label className="text-[10px] text-blue-400 uppercase font-bold">2 ตัวบน (Top 2)</label>
                                        <textarea 
                                            value={candTop2} onChange={e => setCandTop2(e.target.value)}
                                            className="w-full glass-input p-2 rounded-lg mt-1 h-16 font-mono text-sm"
                                            placeholder="Example: 12, 45"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div className="p-3 bg-black/20 rounded-xl border border-white/5">
                                        <label className="text-[10px] text-emerald-400 uppercase font-bold">เลขท้าย 2 ตัว (Last 2)</label>
                                        <textarea 
                                            value={candLast2} onChange={e => setCandLast2(e.target.value)}
                                            className="w-full glass-input p-2 rounded-lg mt-1 h-16 font-mono text-sm"
                                            placeholder="Example: 88, 99, 00"
                                        />
                                    </div>
                                    <div className="p-3 bg-black/20 rounded-xl border border-white/5">
                                        <label className="text-[10px] text-orange-400 uppercase font-bold">3 ตัวหน้า (Front 3)</label>
                                        <textarea 
                                            value={candFront3} onChange={e => setCandFront3(e.target.value)}
                                            className="w-full glass-input p-2 rounded-lg mt-1 h-16 font-mono text-sm"
                                            placeholder="Example: 111, 222 (2 Sets)"
                                        />
                                    </div>
                                    <div className="p-3 bg-black/20 rounded-xl border border-white/5">
                                        <label className="text-[10px] text-orange-400 uppercase font-bold">3 ตัวท้าย (Back 3)</label>
                                        <textarea 
                                            value={candBack3} onChange={e => setCandBack3(e.target.value)}
                                            className="w-full glass-input p-2 rounded-lg mt-1 h-16 font-mono text-sm"
                                            placeholder="Example: 888, 999 (2 Sets)"
                                        />
                                    </div>
                                </div>
                            </div>

                            <button onClick={handlePlan} className="w-full py-3 rounded-xl bg-slate-700 hover:bg-slate-600 text-white font-bold transition-colors">
                                GENERATE PRE-TRADE PLAN
                            </button>
                        </div>
                    )}

                    {/* Plan Preview */}
                    {tempPlan && !state.pendingPlan && (
                        <div className="glass-panel p-6 rounded-2xl border border-cyan-500/30 animate-fade-in-up">
                            <h3 className="font-bold text-white mb-4 flex items-center gap-2">
                                <Clipboard className="w-5 h-5 text-cyan-400" /> PLAN PREVIEW
                            </h3>
                            
                            <div className="bg-black/30 p-4 rounded-xl space-y-3 mb-4">
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-400">Total Candidates</span>
                                    <span className="text-white font-mono">
                                        {Object.values(tempPlan.candidates).reduce((acc: number, curr: string[]) => acc + curr.length, 0)} Items
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-400">Total Cost</span>
                                    <span className="text-white font-mono">{formatMoney(tempPlan.totalBet)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-400">Bet per Number (Scaled)</span>
                                    <span className="text-cyan-400 font-mono font-bold">{formatMoney(tempPlan.betPerNumber)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-400">Risk Utilization</span>
                                    <span className="text-slate-200 font-mono">{(tempPlan.totalBet / state.currentBankroll * 100).toFixed(2)}% (Max {tempPlan.maxRiskPerDrawPct * 100}%)</span>
                                </div>
                            </div>

                            {tempPlan.warnings.length > 0 && (
                                <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
                                    <h4 className="text-red-400 font-bold text-xs uppercase mb-2 flex items-center gap-2">
                                        <AlertTriangle className="w-4 h-4" /> Risk Warnings
                                    </h4>
                                    <ul className="text-xs text-red-300 space-y-1 list-disc pl-4">
                                        {tempPlan.warnings.map((w, i) => <li key={i}>{w}</li>)}
                                    </ul>
                                </div>
                            )}

                            <div className="space-y-3">
                                <div className="flex items-center gap-2 text-xs text-slate-400">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-500" /> No Martingale Check
                                </div>
                                <div className="flex items-center gap-2 text-xs text-slate-400">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Position Sizing Cap Check
                                </div>
                                <div className="flex items-center gap-2 text-xs text-slate-400">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Drawdown Guard Check
                                </div>
                            </div>

                            <button onClick={handleCommit} className="w-full mt-6 py-4 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 text-white font-bold shadow-neon-cyan hover:scale-[1.02] transition-transform flex items-center justify-center gap-2">
                                <Save className="w-5 h-5" /> COMMIT & LOCK PLAN
                            </button>
                        </div>
                    )}

                </div>

                {/* History Sidebar */}
                <div className="space-y-6">
                    <div className="glass-panel p-6 rounded-2xl h-full flex flex-col">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-bold text-white uppercase tracking-wider text-sm flex items-center gap-2">
                                <History className="w-4 h-4 text-slate-400" /> Trade Log
                            </h3>
                            <button 
                                onClick={handleResetSystem}
                                className="p-2 hover:bg-red-500/20 rounded-lg text-slate-500 hover:text-red-400 transition-colors"
                                title="RESET SYSTEM DATA"
                            >
                                <Trash2 className="w-4 h-4" />
                            </button>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 max-h-[600px] pr-2">
                            {state.logs.map((log, idx) => (
                                <div key={idx} className="p-3 bg-white/5 rounded-lg border border-white/5 hover:border-white/10 transition-colors">
                                    <div className="flex justify-between items-start mb-2">
                                        <span className="text-[10px] text-slate-500 font-mono">{log.draw_date}</span>
                                        <span className={`text-[10px] px-1.5 py-0.5 rounded ${log.pnl && log.pnl >= 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                                            {log.pnl && log.pnl >= 0 ? 'WIN' : 'LOSS'}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-end">
                                        <div>
                                            <div className="text-xs text-slate-300">Invest: {formatMoney(log.total_bet)}</div>
                                            {log.hits && log.hits.length > 0 && (
                                                <div className="text-[10px] text-emerald-400 mt-1">Hits: {log.hits.length} items</div>
                                            )}
                                        </div>
                                        <div className={`font-mono font-bold ${log.pnl && log.pnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                            {log.pnl && log.pnl > 0 ? '+' : ''}{formatMoney(log.pnl || 0)}
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {state.logs.length === 0 && (
                                <div className="text-center text-xs text-slate-500 py-10">No records yet.</div>
                            )}
                        </div>
                        
                        <button 
                            className="mt-4 w-full py-2 bg-slate-800 text-xs font-bold text-slate-400 rounded-lg hover:text-white transition-colors"
                            onClick={() => {
                                const json = JSON.stringify(state.logs, null, 2);
                                const blob = new Blob([json], { type: "application/json" });
                                const url = URL.createObjectURL(blob);
                                const a = document.createElement('a');
                                a.href = url;
                                a.download = `mm_logs_${new Date().toISOString().split('T')[0]}.json`;
                                a.click();
                            }}
                        >
                            EXPORT LOGS (JSON)
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default MoneyManagement;
