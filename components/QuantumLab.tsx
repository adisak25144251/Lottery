
import React, { useState, useEffect, useRef } from 'react';
import { DrawData } from '../types';
import { runQuantumAnnealing, OptimizationLog, QuantumResultItem } from '../services/quantumEngine';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Atom, Zap, Cpu, Sliders, Activity, Play, RefreshCw, Briefcase, TrendingUp, Wallet } from 'lucide-react';

interface Props {
  history: DrawData[];
}

const QuantumLab: React.FC<Props> = ({ history }) => {
  const [running, setRunning] = useState(false);
  const [logs, setLogs] = useState<OptimizationLog[]>([]);
  const [finalSet, setFinalSet] = useState<QuantumResultItem[]>([]);
  
  // Params
  const [topK, setTopK] = useState(20);
  const [diversity, setDiversity] = useState(0.5);
  const [iterations, setIterations] = useState(2000);

  const [currentTemp, setCurrentTemp] = useState(100);
  const [currentEnergy, setCurrentEnergy] = useState(0);

  const executeOptimization = async () => {
    if (running) return;
    setRunning(true);
    setLogs([]);
    setFinalSet([]);
    
    try {
        const result = await runQuantumAnnealing(
            history, 
            {
                K: topK,
                diversityWeight: diversity,
                temperature: 100,
                coolingRate: 0.98,
                iterations: iterations
            },
            (log) => {
                // Update live stats (throttled by the engine's stepSize)
                setCurrentTemp(log.temperature);
                setCurrentEnergy(log.energy);
                setLogs(prev => [...prev, log]);
            }
        );
        setFinalSet(result.bestSet);
    } catch (e) {
        console.error(e);
    } finally {
        setRunning(false);
    }
  };

  // Mock calculation for investment planning
  const baseInvestment = 1000000; // 1M THB Bankroll
  const riskPerTrade = 0.2; // 0.2%
  const amountPerNumber = (baseInvestment * riskPerTrade) / 100;

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      
      {/* Hero Header */}
      <div className="glass-panel p-8 rounded-2xl relative overflow-hidden border-b-2 border-emerald-500/30">
        <div className="absolute top-0 right-0 p-8 opacity-10 animate-spin-slow pointer-events-none">
            <Atom className="w-64 h-64 text-emerald-500" />
        </div>
        <div className="relative z-10">
            <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-emerald-500/20 rounded-lg border border-emerald-500/30 shadow-[0_0_15px_#10b981]">
                    <Atom className="w-6 h-6 text-emerald-400" />
                </div>
                <h2 className="text-2xl font-black text-white tracking-tight">QUANTUM OPTIMIZATION LAB</h2>
            </div>
            <p className="text-slate-400 max-w-2xl text-sm leading-relaxed border-l-2 border-emerald-500/50 pl-4 mt-4">
                ใช้เทคนิค <strong>Simulated Annealing (SA)</strong> และฟังก์ชันวัตถุประสงค์แนว QUBO เพื่อแก้ปัญหาการจัดชุดตัวเลข 
                ระบบจะทำการค้นหาชุดตัวเลขจำนวน K ตัวที่ดีที่สุด โดยการลดค่าพลังงานรวม (Minimize Energy) ซึ่งเป็นการรักษาสมดุลระหว่าง <em>น้ำหนักความน่าจะเป็น (Probability)</em> และ <em>การกระจายตัวของกลุ่มตัวเลข (Cluster Diversity)</em>
            </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Controls */}
          <div className="glass-panel p-6 rounded-2xl space-y-6 border-t border-emerald-500/20">
              <div className="flex items-center gap-2 text-emerald-400 mb-4">
                  <Sliders className="w-5 h-5" />
                  <h3 className="font-bold text-sm uppercase tracking-wider">พารามิเตอร์ควบคุม (Hyperparameters)</h3>
              </div>

              <div>
                  <label className="flex justify-between text-xs font-bold text-slate-400 mb-2 uppercase">
                      <span>จำนวนที่เลือก (Selection Size K)</span>
                      <span className="text-emerald-400 font-mono">{topK}</span>
                  </label>
                  <input 
                    type="range" min="10" max="50" step="1" 
                    value={topK} onChange={(e) => setTopK(parseInt(e.target.value))}
                    className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
              </div>

              <div>
                  <label className="flex justify-between text-xs font-bold text-slate-400 mb-2 uppercase">
                      <span>ค่าปรับความกระจายตัว (Alpha Penalty)</span>
                      <span className="text-emerald-400 font-mono">{diversity.toFixed(2)}</span>
                  </label>
                  <input 
                    type="range" min="0" max="2" step="0.1" 
                    value={diversity} onChange={(e) => setDiversity(parseFloat(e.target.value))}
                    className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">ค่า Alpha ที่สูงขึ้นจะบังคับให้ตัวเลขกระจายตัวสม่ำเสมอในแต่ละกลุ่ม (Low/Mid/High) มากขึ้น</p>
              </div>

              <div>
                  <label className="flex justify-between text-xs font-bold text-slate-400 mb-2 uppercase">
                      <span>รอบการคำนวณ (Annealing Steps)</span>
                      <span className="text-emerald-400 font-mono">{iterations}</span>
                  </label>
                  <input 
                    type="range" min="500" max="5000" step="100" 
                    value={iterations} onChange={(e) => setIterations(parseInt(e.target.value))}
                    className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
              </div>

              <button 
                  onClick={executeOptimization}
                  disabled={running}
                  className={`w-full py-4 rounded-xl font-bold text-white shadow-lg transition-all flex items-center justify-center gap-2 ${
                      running 
                      ? 'bg-slate-700 cursor-not-allowed text-slate-400' 
                      : 'bg-emerald-600 hover:bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:-translate-y-1'
                  }`}
              >
                  {running ? (
                      <><RefreshCw className="w-5 h-5 animate-spin" /> กำลังประมวลผล...</>
                  ) : (
                      <><Play className="w-5 h-5 fill-white" /> เริ่มกระบวนการค้นหา (Solver)</>
                  )}
              </button>
          </div>

          {/* Visualization Chart */}
          <div className="lg:col-span-2 glass-panel p-6 rounded-2xl flex flex-col">
              <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-2 text-cyan-400">
                      <Activity className="w-5 h-5" />
                      <h3 className="font-bold text-sm uppercase tracking-wider">แนวโน้มการลู่เข้าของค่าพลังงาน (Energy Landscape)</h3>
                  </div>
                  <div className="text-right">
                      <div className="text-[10px] text-slate-500 uppercase font-bold">อุณหภูมิระบบ (Temp)</div>
                      <div className="font-mono text-xl text-orange-400">{currentTemp.toFixed(2)} K</div>
                  </div>
              </div>

              <div className="flex-1 min-h-[250px] w-full relative bg-black/20 rounded-xl border border-white/5 overflow-hidden">
                   {logs.length > 0 ? (
                       <ResponsiveContainer width="100%" height="100%">
                           <AreaChart data={logs}>
                               <defs>
                                   <linearGradient id="colorEnergy" x1="0" y1="0" x2="0" y2="1">
                                       <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                                       <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                   </linearGradient>
                               </defs>
                               <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                               <XAxis hide dataKey="iteration" />
                               <YAxis width={40} stroke="#64748b" tick={{fontSize: 10}} domain={['auto', 'auto']} />
                               <Tooltip 
                                   contentStyle={{backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(16,185,129,0.3)', color: '#e2e8f0'}}
                                   itemStyle={{color: '#34d399'}}
                                   labelStyle={{color: '#94a3b8'}}
                               />
                               <Area 
                                   type="monotone" 
                                   dataKey="energy" 
                                   stroke="#10b981" 
                                   fillOpacity={1} 
                                   fill="url(#colorEnergy)" 
                                   isAnimationActive={false}
                               />
                           </AreaChart>
                       </ResponsiveContainer>
                   ) : (
                       <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500">
                           <Cpu className="w-12 h-12 mb-2 opacity-20" />
                           <span className="text-xs tracking-widest uppercase">รอการเริ่มระบบควอนตัม (Awaiting State)</span>
                       </div>
                   )}
              </div>
          </div>
      </div>

      {/* Results Grid & Plan */}
      {finalSet.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fade-in-up">
              
              {/* Visual Grid */}
              <div className="glass-panel p-8 rounded-2xl border-t border-white/10 flex flex-col">
                  <div className="flex items-center justify-between mb-6">
                      <h3 className="font-bold text-white flex items-center gap-2">
                          <Zap className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                          ชุดตัวเลขที่เหมาะสมที่สุด (Optimized Set)
                      </h3>
                      <span className="text-xs font-mono text-emerald-400 bg-emerald-900/20 px-3 py-1 rounded-full border border-emerald-500/30">
                          Energy: {currentEnergy.toFixed(4)}
                      </span>
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3 mb-6">
                      {finalSet.map((item, idx) => (
                          <div key={idx} className={`aspect-square flex flex-col items-center justify-center rounded-xl border font-mono shadow-lg transition-transform hover:scale-105 cursor-default relative overflow-hidden group ${
                              idx < 5 ? 'bg-emerald-900/40 border-emerald-500/50 text-emerald-300' : 'bg-black/40 border-white/10 text-slate-400'
                          }`}>
                              {idx < 3 && <div className="absolute top-0 right-0 w-3 h-3 bg-yellow-400 rounded-bl-lg shadow-[0_0_5px_#facc15]"></div>}
                              <span className="text-lg font-bold">{item.number}</span>
                              <div className="h-1 w-8 bg-slate-700 rounded-full mt-1 overflow-hidden">
                                  <div className={`h-full ${idx < 5 ? 'bg-emerald-400' : 'bg-slate-500'}`} style={{width: `${item.probability * 100}%`}}></div>
                              </div>
                          </div>
                      ))}
                  </div>
                  
                  <div className="mt-auto p-4 rounded-xl bg-slate-800/50 border border-white/5 flex items-start gap-3">
                      <div className="p-1 bg-yellow-500/10 rounded">
                          <Zap className="w-4 h-4 text-yellow-500" />
                      </div>
                      <div className="text-xs text-slate-400 leading-relaxed">
                          <strong>บทวิเคราะห์:</strong> ชุดตัวเลขนี้คือจุดสมดุลที่ดีที่สุด (Local Minimum) ระหว่างโอกาสถูกรางวัล (Probability) และการกระจายความเสี่ยง (Diversity) ตามเงื่อนไขที่คุณกำหนด
                      </div>
                  </div>
              </div>

              {/* Investment Plan Table */}
              <div className="glass-panel p-8 rounded-2xl border-t border-white/10 flex flex-col h-full">
                  <div className="flex items-center gap-2 mb-6 text-cyan-400">
                      <Briefcase className="w-5 h-5" />
                      <h3 className="font-bold text-white uppercase tracking-wider">แผนการจัดสรรเงินลงทุน (Portfolio Allocation)</h3>
                  </div>

                  <div className="flex items-center justify-between mb-4 text-xs font-mono text-slate-500 bg-black/20 p-3 rounded-lg border border-white/5">
                        <div className="flex items-center gap-2">
                             <Wallet className="w-4 h-4" />
                             <span>ทุนสมมติ: {(1000000).toLocaleString()} THB</span>
                        </div>
                        <div className="flex items-center gap-2 text-cyan-400">
                             <TrendingUp className="w-4 h-4" />
                             <span>0.2% = {amountPerNumber.toLocaleString()} THB/เลข</span>
                        </div>
                  </div>

                  <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 max-h-[400px]">
                      <table className="w-full text-sm text-left text-slate-400">
                          <thead className="text-[10px] uppercase bg-black/40 text-slate-500 font-bold sticky top-0 z-10 backdrop-blur-md">
                              <tr>
                                  <th className="px-4 py-3 rounded-l-lg">Rank</th>
                                  <th className="px-4 py-3">Number</th>
                                  <th className="px-4 py-3 text-right">Probability Score</th>
                                  <th className="px-4 py-3 text-right">Cluster</th>
                                  <th className="px-4 py-3 text-right rounded-r-lg">Action</th>
                              </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5">
                              {finalSet.map((item, idx) => (
                                  <tr key={idx} className="hover:bg-white/5 transition-colors group">
                                      <td className="px-4 py-2 font-mono text-xs">
                                          {idx + 1}
                                          {idx < 5 && <span className="ml-2 text-[8px] px-1.5 py-0.5 bg-yellow-500/20 text-yellow-500 rounded border border-yellow-500/30">TOP</span>}
                                      </td>
                                      <td className={`px-4 py-2 font-mono font-bold text-lg ${idx < 5 ? 'text-emerald-400' : 'text-slate-300'}`}>{item.number}</td>
                                      <td className="px-4 py-2 text-right font-mono text-xs">
                                          {(item.probability * 100).toFixed(2)}%
                                      </td>
                                      <td className="px-4 py-2 text-right text-[10px] uppercase tracking-wider">
                                          <span className={`px-2 py-1 rounded-full border ${
                                              item.cluster === 'Low' ? 'bg-blue-500/10 text-blue-400 border-blue-500/30' :
                                              item.cluster === 'Mid' ? 'bg-orange-500/10 text-orange-400 border-orange-500/30' :
                                              'bg-red-500/10 text-red-400 border-red-500/30'
                                          }`}>
                                              {item.cluster}
                                          </span>
                                      </td>
                                      <td className="px-4 py-2 text-right font-mono text-cyan-300 font-bold">
                                          ฿{amountPerNumber.toLocaleString()}
                                      </td>
                                  </tr>
                              ))}
                          </tbody>
                      </table>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-white/10 text-right">
                      <span className="text-xs text-slate-500 uppercase mr-4">Total Estimated Cost</span>
                      <span className="text-xl font-mono font-bold text-white">฿{(amountPerNumber * finalSet.length).toLocaleString()}</span>
                  </div>
              </div>
          </div>
      )}

    </div>
  );
};

export default QuantumLab;
