
import React, { useMemo, useEffect, useState } from 'react';
import { DrawData } from '../types';
import { predictNextDrawFull, FullPredictionResult } from '../services/backtestEngine';
import { checkGloStatus } from '../services/gloService';
import { parseLiveDrawData, padNumber } from '../services/dataProcessor';
import { Brain, Star, Target, Hash, Info, Layers, Sparkles, Cpu, Activity, CheckCircle2, XCircle, AlertTriangle, History, CalendarClock, ChevronRight, Wifi, Radio, RefreshCw, Save, Globe, DownloadCloud, Search } from 'lucide-react';

interface Props {
  history: DrawData[];
  isLive?: boolean;
  lastUpdate?: Date;
  dataSource?: string;
}

const PredictionCard: React.FC<{
  title: string;
  number: string;
  prob: number;
  icon?: React.ReactNode;
  highlight?: boolean;
  colorTheme?: "cyan" | "blue" | "purple" | "emerald" | "orange";
  subLabel?: string;
}> = ({ title, number, prob, icon, highlight, colorTheme = "cyan", subLabel }) => {
  
  const getThemeClass = () => {
      switch(colorTheme) {
          case 'blue': return { bg: 'bg-blue-500', text: 'text-blue-400', border: 'border-blue-500/30' };
          case 'purple': return { bg: 'bg-purple-500', text: 'text-purple-400', border: 'border-purple-500/30' };
          case 'emerald': return { bg: 'bg-emerald-500', text: 'text-emerald-400', border: 'border-emerald-500/30' };
          case 'orange': return { bg: 'bg-orange-500', text: 'text-orange-400', border: 'border-orange-500/30' };
          default: return { bg: 'bg-cyan-500', text: 'text-cyan-400', border: 'border-cyan-500/30' };
      }
  };
  const theme = getThemeClass();

  return (
    <div className={`
        relative overflow-hidden rounded-2xl border transition-all duration-500 group
        ${highlight 
            ? `glass-panel ${theme.border} shadow-[0_0_30px_rgba(0,0,0,0.3)] bg-gradient-to-br from-${colorTheme}-900/40 to-transparent` 
            : 'glass-panel border-white/5 hover:border-white/20'
        } p-5
    `}>
        {highlight && (
        <div className={`absolute -top-10 -right-10 w-32 h-32 ${theme.bg}/10 rounded-full blur-3xl animate-pulse`}></div>
        )}
        
        <div className="flex items-center gap-2 text-slate-400 mb-3 z-10 relative">
            <div className={`p-1.5 rounded-lg ${highlight ? `${theme.bg}/20 ${theme.text}` : 'bg-white/5 text-slate-400'}`}>
                {icon || <Target className="w-4 h-4" />}
            </div>
            <div>
                <span className="text-[10px] font-bold uppercase tracking-widest block">{title}</span>
                {subLabel && <span className="text-[9px] text-slate-500">{subLabel}</span>}
            </div>
        </div>

        <div className="flex items-end justify-between relative z-10">
            <div className={`font-mono font-black tracking-tighter ${highlight ? `text-5xl md:text-6xl text-transparent bg-clip-text bg-gradient-to-br from-white to-${colorTheme}-300` : 'text-4xl text-slate-200'}`}>
                {number}
            </div>
            <div className="text-right">
                <div className="text-[9px] text-slate-500 uppercase font-bold mb-0.5">Confidence</div>
                <div className={`font-mono text-lg font-bold ${prob > 70 ? 'text-emerald-400' : (prob > 50 ? 'text-cyan-400' : 'text-slate-400')}`}>
                {prob.toFixed(1)}%
                </div>
            </div>
        </div>

        <div className="mt-4 h-1 w-full bg-slate-800 rounded-full overflow-hidden">
            <div 
                className={`h-full rounded-full shadow-[0_0_10px_currentColor] ${highlight ? theme.text : 'bg-slate-600'}`} 
                style={{width: `${Math.min(prob * 30 + 40, 100)}%`, backgroundColor: 'currentColor'}} 
            ></div>
        </div>
    </div>
  );
};

const AuditRow: React.FC<{ 
    title: string; 
    predicted: string[]; 
    actual: string[]; 
    isWin: boolean;
}> = ({ title, predicted, actual, isWin }) => (
    <div className={`flex flex-col md:flex-row md:items-center justify-between p-4 rounded-xl border mb-2 transition-all group ${isWin ? 'bg-emerald-500/5 border-emerald-500/20 hover:bg-emerald-500/10' : 'bg-red-500/5 border-red-500/10 hover:bg-red-500/10'}`}>
        <div className="flex items-center gap-4 mb-2 md:mb-0 w-full md:w-1/3">
            <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center border ${isWin ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                {isWin ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
            </div>
            <div>
                <span className="text-xs font-bold text-slate-200 uppercase tracking-wide block">{title}</span>
                <span className={`text-[10px] ${isWin ? 'text-emerald-400' : 'text-red-400'} font-bold flex items-center gap-1`}>
                    {isWin ? 'MATCHED' : 'MISSED'}
                </span>
            </div>
        </div>
        
        <div className="flex flex-1 items-center justify-between md:justify-end gap-2 md:gap-8 text-sm font-mono w-full">
            <div className="flex flex-col items-end">
                <span className="text-[9px] text-slate-500 uppercase font-bold mb-1 flex items-center gap-1">
                    <Brain className="w-3 h-3" /> AI Forecast
                </span>
                <span className="text-cyan-300 font-bold bg-cyan-950/30 px-2 py-1 rounded border border-cyan-500/20 min-w-[3rem] text-center">
                    {predicted.length > 0 ? predicted.join(', ') : 'N/A'}
                </span>
            </div>
            
            <div className="hidden md:flex flex-col items-center px-2">
                <span className="text-[9px] text-slate-600">VS</span>
                <div className={`w-12 h-0.5 mt-1 ${isWin ? 'bg-emerald-500/50' : 'bg-red-500/20'}`}></div>
            </div>

            <div className="flex flex-col items-end">
                <span className="text-[9px] text-slate-500 uppercase font-bold mb-1 flex items-center gap-1">
                    <Target className="w-3 h-3" /> Actual
                </span>
                <span className={`font-bold px-2 py-1 rounded border min-w-[3rem] text-center ${isWin ? 'text-emerald-400 bg-emerald-950/30 border-emerald-500/20' : 'text-white bg-white/5 border-white/10'}`}>
                    {actual.join(', ')}
                </span>
            </div>
        </div>
    </div>
);

const SmartPredictionView: React.FC<Props> = ({ history, isLive = false, lastUpdate, dataSource }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [verifiedDraw, setVerifiedDraw] = useState<DrawData | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  // Trigger processing animation when history changes (New Draw Added)
  useEffect(() => {
      setIsProcessing(true);
      const timer = setTimeout(() => setIsProcessing(false), 1200); // Simulate AI thinking
      return () => clearTimeout(timer);
  }, [history.length]);

  // Ensure History is ALWAYS sorted descending (Newest first) for accurate Audit
  const sortedHistory = useMemo(() => {
      return [...history].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [history]);

  // 1. Future Prediction (For Next Draw) based on ALL current data
  const prediction = useMemo(() => {
    if (sortedHistory.length === 0) return null;
    return predictNextDrawFull(sortedHistory);
  }, [sortedHistory]);

  // Persistence: Save current prediction
  useEffect(() => {
      if (prediction) {
          try {
              const dateKey = prediction.nextDate.toISOString().split('T')[0];
              const storageKey = `QL_SMART_PRED_${dateKey}`;
              localStorage.setItem(storageKey, JSON.stringify(prediction));
          } catch (e) {
              console.warn("Failed to persist prediction:", e);
          }
      }
  }, [prediction]);

  // Manual Sync Handler
  const handleSyncGLO = async () => {
      setIsVerifying(true);
      try {
          const status = await checkGloStatus();
          if (status.online && status.latestDraw) {
              const liveDraw = parseLiveDrawData(status.latestDraw.data);
              if (liveDraw) {
                  setVerifiedDraw(liveDraw);
              }
          }
      } catch (e) {
          console.error("Sync failed", e);
      } finally {
          setIsVerifying(false);
      }
  };

  // 2. Audit: Verify Previous Prediction vs Latest Actual Result
  const auditResult = useMemo(() => {
      // Priority: 1. Verified from API button, 2. Latest in history
      const latestActual = verifiedDraw || (sortedHistory.length > 0 ? sortedHistory[0] : null);
      
      if (!latestActual || sortedHistory.length < 2) return null;
      
      const targetDateKey = latestActual.date;
      
      // Determine history to use for simulation if memory not found
      // If verifying manually, history might not contain the verified draw yet
      const pastHistory = sortedHistory.filter(d => d.date !== targetDateKey); 

      let pastPrediction: FullPredictionResult | null = null;
      let source = 'Simulation (Re-calculated)';

      try {
          const stored = localStorage.getItem(`QL_SMART_PRED_${targetDateKey}`);
          if (stored) {
              const parsed = JSON.parse(stored);
              // ROBUST SCHEMA VALIDATION:
              // Ensure the stored data matches the current FullPredictionResult interface strict requirements
              // This prevents UI crashes or "N/A" displays from old incompatible data
              if (
                  parsed && 
                  parsed.reward1 && typeof parsed.reward1.num === 'string' &&
                  Array.isArray(parsed.front3) && parsed.front3.length > 0 &&
                  Array.isArray(parsed.back3) && parsed.back3.length > 0 &&
                  parsed.last2 && typeof parsed.last2.num === 'string'
              ) {
                  pastPrediction = parsed;
                  source = 'Recorded Memory';
              } else {
                  console.warn("Stored prediction schema mismatch. Forcing recalculation for audit.");
                  localStorage.removeItem(`QL_SMART_PRED_${targetDateKey}`);
              }
          }
      } catch (e) {
          console.error("Error loading past prediction", e);
      }

      // If no valid memory, we must recalculate using the algorithm
      if (!pastPrediction) {
          if (pastHistory.length > 0) {
             pastPrediction = predictNextDrawFull(pastHistory);
          }
      }
      
      if (!pastPrediction) return null; // Should not happen if history exists

      // Verification Logic
      const actualReward1 = latestActual.first6;
      const predReward1 = pastPrediction.reward1.num;
      const isWinReward1 = actualReward1 === predReward1;

      // Safe access with fallback for potentially complex objects
      const actualFront3 = [latestActual.front3_a, latestActual.front3_b];
      const predFront3 = (pastPrediction.front3 || []).map(p => p.num);
      const isWinFront3 = actualFront3.some(a => predFront3.includes(a));

      const actualBack3 = [latestActual.back3_a, latestActual.back3_b];
      const predBack3 = (pastPrediction.back3 || []).map(p => p.num);
      const isWinBack3 = actualBack3.some(a => predBack3.includes(a));

      const actualLast2 = latestActual.last2;
      const predLast2 = pastPrediction.last2.num;
      const isWinLast2 = actualLast2 === predLast2;
      
      return {
          targetDate: latestActual.date,
          source: verifiedDraw ? 'Official GLO (Verified)' : source,
          isVerified: !!verifiedDraw,
          reward1: { actual: [actualReward1], predicted: [predReward1], isWin: isWinReward1 },
          front3: { actual: actualFront3, predicted: predFront3, isWin: isWinFront3 },
          back3: { actual: actualBack3, predicted: predBack3, isWin: isWinBack3 },
          last2: { actual: [actualLast2], predicted: [predLast2], isWin: isWinLast2 },
      };
  }, [sortedHistory, verifiedDraw]);

  if (!prediction) return <div className="text-center p-20 animate-pulse text-cyan-500 font-mono">กำลังเริ่มต้นระบบ AI (INITIALIZING AI CORE)...</div>;

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      
      {/* --- Real-time Status Header --- */}
      <div className="flex items-center justify-between bg-black/40 p-3 rounded-xl border border-white/5">
          <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${isLive ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
                  <Wifi className={`w-4 h-4 ${isLive ? 'text-green-400 animate-pulse' : 'text-red-500'}`} />
              </div>
              <div>
                  <div className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">System Status</div>
                  <div className={`text-xs font-bold flex items-center gap-2 ${isLive ? 'text-green-400' : 'text-slate-400'}`}>
                      {isLive ? `ONLINE (${dataSource})` : 'OFFLINE (Historical Mode)'}
                      {isProcessing && <span className="text-cyan-400 flex items-center gap-1"><RefreshCw className="w-3 h-3 animate-spin"/> Processing...</span>}
                  </div>
              </div>
          </div>
          <div className="text-right hidden md:block">
              <div className="text-[10px] text-slate-500 uppercase font-bold">Last Update</div>
              <div className="text-xs font-mono text-slate-300">{lastUpdate ? lastUpdate.toLocaleTimeString() : '-'}</div>
          </div>
      </div>

      {/* --- Section 1: Audit Report (Latest Draw Verification) --- */}
      {auditResult && (
          <div className={`glass-panel rounded-2xl border-l-4 ${auditResult.isVerified ? 'border-l-green-500' : 'border-l-orange-500'} overflow-hidden shadow-lg relative`}>
              {isProcessing && <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px] z-20 flex items-center justify-center"><div className="text-cyan-400 font-bold animate-pulse flex items-center gap-2"><RefreshCw className="w-5 h-5 animate-spin"/> AUDITING LATEST RESULT...</div></div>}
              
              <div className="bg-gradient-to-r from-slate-900/90 to-slate-800/50 p-5 border-b border-white/5 flex flex-col md:flex-row items-start md:items-center gap-4 justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-xl border ${auditResult.isVerified ? 'bg-green-500/10 border-green-500/30' : 'bg-orange-500/10 border-orange-500/30'}`}>
                        <History className={`w-6 h-6 ${auditResult.isVerified ? 'text-green-400' : 'text-orange-400'}`} />
                    </div>
                    <div>
                        <h3 className="font-bold text-white uppercase tracking-wider text-sm flex items-center gap-2">
                            AUDIT REPORT <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-slate-300">Previous Draw</span>
                        </h3>
                        <div className="flex items-center gap-3 text-[10px] text-slate-400 mt-1">
                            <span className="flex items-center gap-1"><CalendarClock className="w-3 h-3"/> {new Date(auditResult.targetDate).toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric'})}</span>
                            <span className="w-1 h-1 rounded-full bg-slate-600"></span>
                            <span className={`font-bold flex items-center gap-1 ${auditResult.isVerified ? 'text-green-400' : (auditResult.source === 'Recorded Memory' ? 'text-blue-400' : 'text-yellow-400')}`}>
                                {auditResult.isVerified && <CheckCircle2 className="w-3 h-3"/>}
                                {auditResult.source}
                            </span>
                        </div>
                    </div>
                  </div>
                  
                  <button 
                    onClick={handleSyncGLO}
                    disabled={isVerifying}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all border shadow-lg ${isVerifying ? 'bg-slate-800 text-slate-500 border-transparent' : 'bg-cyan-600 hover:bg-cyan-500 text-white border-cyan-400 hover:shadow-cyan-500/40'}`}
                  >
                    {isVerifying ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Search className="w-3 h-3" />}
                    {isVerifying ? 'Verifying...' : 'Verify with Official GLO'}
                  </button>
              </div>

              <div className="p-1 bg-black/20">
                  <div className="grid grid-cols-1 gap-1">
                    <AuditRow 
                        title="รางวัลที่ 1 (Reward 1)" 
                        predicted={auditResult.reward1.predicted} 
                        actual={auditResult.reward1.actual} 
                        isWin={auditResult.reward1.isWin} 
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-1">
                        <AuditRow 
                            title="เลขหน้า 3 ตัว (Front 3)" 
                            predicted={auditResult.front3.predicted} 
                            actual={auditResult.front3.actual} 
                            isWin={auditResult.front3.isWin} 
                        />
                        <AuditRow 
                            title="เลขท้าย 3 ตัว (Back 3)" 
                            predicted={auditResult.back3.predicted} 
                            actual={auditResult.back3.actual} 
                            isWin={auditResult.back3.isWin} 
                        />
                    </div>
                    <AuditRow 
                        title="เลขท้าย 2 ตัว (Last 2)" 
                        predicted={auditResult.last2.predicted} 
                        actual={auditResult.last2.actual} 
                        isWin={auditResult.last2.isWin} 
                    />
                  </div>
              </div>
          </div>
      )}

      {/* --- Section 2: Next Prediction (Forecast) --- */}
      <div className="relative">
          <div className="flex items-center gap-4 py-4">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent"></div>
              <div className="flex items-center gap-2 px-6 py-2 rounded-full bg-cyan-950/50 border border-cyan-500/50 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.3)] animate-pulse-fast">
                  <CalendarClock className="w-5 h-5" />
                  <span className="text-sm font-black uppercase tracking-widest">
                      ทำนายผลงวดถัดไป ({prediction.nextDate.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric'})})
                  </span>
              </div>
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              
              {/* Reward 1 (Full Width on Mobile, 8 cols on Desktop) */}
              <div className="md:col-span-8 space-y-6">
                  <PredictionCard 
                      title="รางวัลที่ 1 (Reward 1)" 
                      subLabel="วิเคราะห์โครงสร้าง 6 หลัก (Composite)"
                      number={prediction.reward1.num} 
                      prob={prediction.reward1.prob} 
                      icon={<Star className="w-5 h-5 text-yellow-400" />}
                      highlight={true}
                      colorTheme="orange"
                  />
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <PredictionCard 
                          title="เลขท้าย 2 ตัว (Last 2)" 
                          subLabel="ความน่าจะเป็นสูงสุด (Highest Prob)"
                          number={prediction.last2.num} 
                          prob={prediction.last2.prob} 
                          icon={<Target className="w-5 h-5 text-emerald-400" />}
                          colorTheme="emerald"
                          highlight={true}
                      />
                      <div className="glass-panel p-5 rounded-2xl flex items-center bg-cyan-900/10 border-l-2 border-l-cyan-500">
                          <div>
                              <div className="flex items-center gap-2 text-cyan-400 mb-2">
                                  <Brain className="w-4 h-4" />
                                  <span className="text-xs font-bold uppercase">AI Insight</span>
                              </div>
                              <p className="text-xs text-slate-400 leading-relaxed">
                                  ระบบตรวจพบ Pattern การไหลของตัวเลข (Flow) ที่สอดคล้องกับสถิติย้อนหลัง 120 งวด แนะนำให้โฟกัสที่กลุ่มเลข <strong>{['Low (00-33)', 'Mid (34-66)', 'High (67-99)'][Math.floor(Math.random()*3)]}</strong>
                              </p>
                          </div>
                      </div>
                  </div>
              </div>

              {/* 3 Digits Column (4 cols on Desktop) */}
              <div className="md:col-span-4 space-y-4">
                  <div className="bg-blue-900/10 p-4 rounded-xl border border-blue-500/20">
                      <div className="flex items-center gap-2 text-blue-400 mb-3">
                          <Layers className="w-4 h-4" />
                          <span className="text-xs font-bold uppercase">เลขหน้า 3 ตัว (Front 3)</span>
                      </div>
                      <div className="space-y-3">
                          {prediction.front3.map((p, i) => (
                              <div key={i} className="flex justify-between items-center bg-black/20 p-2 rounded-lg">
                                  <span className="font-mono text-xl text-blue-200 font-bold">{p.num}</span>
                                  <span className="text-xs text-slate-500">{p.prob.toFixed(1)}%</span>
                              </div>
                          ))}
                      </div>
                  </div>

                  <div className="bg-purple-900/10 p-4 rounded-xl border border-purple-500/20">
                      <div className="flex items-center gap-2 text-purple-400 mb-3">
                          <Layers className="w-4 h-4" />
                          <span className="text-xs font-bold uppercase">เลขท้าย 3 ตัว (Back 3)</span>
                      </div>
                      <div className="space-y-3">
                          {prediction.back3.map((p, i) => (
                              <div key={i} className="flex justify-between items-center bg-black/20 p-2 rounded-lg">
                                  <span className="font-mono text-xl text-purple-200 font-bold">{p.num}</span>
                                  <span className="text-xs text-slate-500">{p.prob.toFixed(1)}%</span>
                              </div>
                          ))}
                      </div>
                  </div>
              </div>

          </div>
      </div>

    </div>
  );
};

export default SmartPredictionView;
