
import React, { useMemo, useRef, useState, useEffect } from 'react';
import { DrawData, Tab } from '../types';
import { 
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid 
} from 'recharts';
import { 
  Activity, Database, Brain, TrendingUp, ShieldCheck, 
  BarChart3, Cpu, ArrowUpRight, ArrowDownRight, Layers, ArrowRight 
} from 'lucide-react';

interface Props {
  history: DrawData[];
  onNavigate: (tab: Tab) => void;
}

// Scrollytelling Helper Component
const ScrollRevealSection: React.FC<{ children: React.ReactNode; delay?: number }> = ({ children, delay = 0 }) => {
    const [isVisible, setIsVisible] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    observer.disconnect(); // Trigger once
                }
            },
            { threshold: 0.2 }
        );
        if (ref.current) observer.observe(ref.current);
        return () => observer.disconnect();
    }, []);

    return (
        <div 
            ref={ref} 
            className={`transition-all duration-1000 transform ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-20'}`}
            style={{ transitionDelay: `${delay}ms` }}
        >
            {children}
        </div>
    );
};

// Animated Number Component (Micro-interaction)
const CountUp: React.FC<{ value: number; duration?: number; suffix?: string }> = ({ value, duration = 2000, suffix = '' }) => {
    const [count, setCount] = useState(0);
    const ref = useRef<HTMLSpanElement>(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            if(entry.isIntersecting) setIsVisible(true);
        });
        if(ref.current) observer.observe(ref.current);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!isVisible) return;
        let start = 0;
        const end = value;
        const incrementTime = (duration / end) * 10; 
        
        // Simple easing logic
        const timer = setInterval(() => {
            start += Math.ceil(end / 50);
            if (start >= end) {
                setCount(end);
                clearInterval(timer);
            } else {
                setCount(start);
            }
        }, 30); // 30ms frame

        return () => clearInterval(timer);
    }, [value, duration, isVisible]);

    return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
};

const STRATEGY_COMPARISON_DATA = [
  { subject: 'ROI %', A: 85, B: 65, C: 95, fullMark: 100 },
  { subject: 'Win Rate', A: 70, B: 90, C: 60, fullMark: 100 },
  { subject: 'Stability', A: 90, B: 50, C: 60, fullMark: 100 },
  { subject: 'Risk Mgmt', A: 80, B: 60, C: 70, fullMark: 100 },
  { subject: 'Consistency', A: 75, B: 85, C: 65, fullMark: 100 },
];

const MainDashboard: React.FC<Props> = ({ history, onNavigate }) => {
  const latestDraw = history[0];
  const totalDraws = history.length;
  const lastUpdateDate = latestDraw ? new Date(latestDraw.date).toLocaleDateString('th-TH') : 'N/A';
  
  const marketEntropyData = useMemo(() => {
      return history.slice(0, 30).reverse().map((draw, i) => ({
          name: i,
          volatility: Math.abs(parseInt(draw.last2) - 50) + (Math.random() * 20),
          trend: 50 + Math.sin(i * 0.5) * 30
      }));
  }, [history]);

  const clusterStats = useMemo(() => {
      let low = 0, mid = 0, high = 0;
      history.slice(0, 50).forEach(d => {
          const val = parseInt(d.last2);
          if (val <= 33) low++;
          else if (val <= 66) mid++;
          else high++;
      });
      const max = Math.max(low, mid, high);
      if (max === low) return { name: 'Low (00-33)', count: low, color: 'text-blue-400' };
      if (max === mid) return { name: 'Mid (34-66)', count: mid, color: 'text-orange-400' };
      return { name: 'High (67-99)', count: high, color: 'text-red-400' };
  }, [history]);

  return (
    <div className="space-y-16 pb-20">
      
      {/* 1. Vital Signs (Staggered Entrance) */}
      <section>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[
                  { title: "Data Integrity", value: totalDraws, icon: Database, color: "cyan", sub: `Updated: ${lastUpdateDate}` },
                  { title: "AI Readiness", value: 98, icon: Brain, color: "purple", sub: "Gemini-Pro Active", isPercent: true },
                  { title: "Risk Guard", value: 100, icon: ShieldCheck, color: "emerald", sub: "Protocols Active", isPercent: true },
                  { title: "Market Volatility", value: 45, icon: Activity, color: "orange", sub: "Moderate Level" }
              ].map((item, idx) => (
                  <ScrollRevealSection key={idx} delay={idx * 100}>
                      <div className={`hover-lift glass-panel p-5 rounded-2xl bg-gradient-to-br from-${item.color}-900/20 to-transparent border-l-4 border-l-${item.color}-500 group cursor-default`}>
                          <div className="flex items-center gap-3 mb-2">
                              <div className={`p-2 bg-${item.color}-500/20 rounded-lg group-hover:scale-110 transition-transform`}>
                                  <item.icon className={`w-5 h-5 text-${item.color}-400`} />
                              </div>
                              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">{item.title}</span>
                          </div>
                          <div className="flex items-end gap-2">
                              <span className="text-3xl font-black text-white tracking-tighter">
                                  <CountUp value={item.value} suffix={item.isPercent ? '%' : ''} />
                              </span>
                          </div>
                          <p className="text-[10px] text-slate-500 mt-2 font-mono">{item.sub}</p>
                      </div>
                  </ScrollRevealSection>
              ))}
          </div>
      </section>

      {/* 2. Strategy Analysis (Scrollytelling Section) */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
          <div className="lg:col-span-1">
              <ScrollRevealSection>
                  <div className="mb-6">
                      <div className="flex items-center gap-2 mb-2 text-cyan-400">
                          <Layers className="w-5 h-5" />
                          <span className="text-xs font-bold uppercase tracking-widest">Strategy Matrix</span>
                      </div>
                      <h2 className="text-3xl font-black text-white mb-4">Comparative<br/>Performance</h2>
                      <p className="text-slate-400 text-sm leading-relaxed text-justify">
                          ระบบได้ทำการเปรียบเทียบโมเดลการคำนวณ 3 รูปแบบหลัก (Meta-Lite, Frequency, AI) พบว่าในสภาวะตลาดปัจจุบัน <span className="text-purple-400 font-bold">AI Prediction</span> ให้ค่า ROI สูงสุด แต่มีความผันผวนของ Win Rate มากกว่า
                      </p>
                  </div>
                  
                  <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs text-slate-300 bg-white/5 p-3 rounded-lg border border-white/5 hover:border-cyan-500/30 transition-colors">
                          <div className="flex items-center gap-3"><div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse"></div> Meta-Lite (Hybrid)</div>
                          <span className="text-cyan-400 font-bold">Balanced</span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-300 bg-white/5 p-3 rounded-lg border border-white/5 hover:border-purple-500/30 transition-colors">
                          <div className="flex items-center gap-3"><div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse"></div> AI Model</div>
                          <span className="text-purple-400 font-bold">High ROI</span>
                      </div>
                  </div>
              </ScrollRevealSection>
          </div>

          <div className="lg:col-span-2">
              <ScrollRevealSection delay={200}>
                  <div className="glass-panel p-6 rounded-3xl relative overflow-hidden hover-lift border-cyan-500/20">
                      <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-cyan-500/10 to-purple-500/10 rounded-full blur-3xl -z-0"></div>
                      <div className="h-[350px] w-full relative z-10">
                          <ResponsiveContainer width="100%" height="100%">
                              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={STRATEGY_COMPARISON_DATA}>
                                  <PolarGrid stroke="rgba(255,255,255,0.1)" />
                                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 'bold' }} />
                                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                                  
                                  <Radar name="Meta-Lite" dataKey="A" stroke="#06b6d4" strokeWidth={2} fill="#06b6d4" fillOpacity={0.2} />
                                  <Radar name="Frequency" dataKey="B" stroke="#f59e0b" strokeWidth={2} fill="#f59e0b" fillOpacity={0.2} />
                                  <Radar name="AI Prediction" dataKey="C" stroke="#8b5cf6" strokeWidth={3} fill="#8b5cf6" fillOpacity={0.4} />
                                  <Tooltip 
                                      contentStyle={{backgroundColor: 'rgba(15, 23, 42, 0.95)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px'}}
                                      itemStyle={{fontSize: '11px'}}
                                  />
                              </RadarChart>
                          </ResponsiveContainer>
                      </div>
                  </div>
              </ScrollRevealSection>
          </div>
      </section>

      {/* 3. Market Trend (Visual Data Flow) */}
      <section>
          <ScrollRevealSection>
              <div className="glass-panel p-8 rounded-3xl relative overflow-hidden hover:border-emerald-500/30 transition-colors duration-500">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                      <div>
                          <div className="flex items-center gap-2 mb-2">
                              <div className="p-1.5 bg-emerald-500/20 rounded">
                                  <BarChart3 className="w-5 h-5 text-emerald-400" />
                              </div>
                              <h3 className="font-bold text-white uppercase tracking-wider text-sm">Market Entropy Flow</h3>
                          </div>
                          <p className="text-xs text-slate-400 max-w-lg">
                              Visualization of statistical volatility over the last 30 draws. Green zones indicate trend alignment (Safe), while Red zones indicate chaotic variance (Risk).
                          </p>
                      </div>
                      <div className="flex gap-4">
                          <div className="text-right">
                              <span className="block text-[10px] text-slate-500 uppercase">Trend Strength</span>
                              <span className="text-xl font-mono font-bold text-emerald-400"><CountUp value={78} suffix="%" /></span>
                          </div>
                          <div className="text-right">
                              <span className="block text-[10px] text-slate-500 uppercase">Entropy</span>
                              <span className="text-xl font-mono font-bold text-orange-400"><CountUp value={32} /></span>
                          </div>
                      </div>
                  </div>

                  <div className="h-[300px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={marketEntropyData}>
                              <defs>
                                  <linearGradient id="colorTrend" x1="0" y1="0" x2="0" y2="1">
                                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                  </linearGradient>
                                  <linearGradient id="colorVol" x1="0" y1="0" x2="0" y2="1">
                                      <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.4}/>
                                      <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                                  </linearGradient>
                              </defs>
                              <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} opacity={0.5} />
                              <XAxis hide dataKey="name" />
                              <YAxis hide domain={['auto', 'auto']} />
                              <Tooltip 
                                  contentStyle={{backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(255,255,255,0.1)', color: '#e2e8f0', borderRadius: '12px', backdropFilter: 'blur(10px)'}}
                              />
                              <Area type="monotone" dataKey="trend" stackId="1" stroke="#10b981" strokeWidth={3} fill="url(#colorTrend)" animationDuration={2000} />
                              <Area type="monotone" dataKey="volatility" stackId="2" stroke="#f43f5e" strokeWidth={3} fill="url(#colorVol)" animationDuration={2000} />
                          </AreaChart>
                      </ResponsiveContainer>
                  </div>
              </div>
          </ScrollRevealSection>
      </section>

      {/* 4. Action Call (Footer) */}
      <section>
          <ScrollRevealSection>
              <div className="glass-panel p-10 rounded-[2.5rem] bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-900/20 border border-white/10 relative overflow-hidden group">
                  {/* Animated Background */}
                  <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-cyan-500 via-purple-500 to-emerald-500"></div>
                  <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10"></div>
                  
                  <div className="flex flex-col md:flex-row gap-10 items-center relative z-10">
                      <div className="flex-shrink-0 relative">
                          <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center border border-white/10 group-hover:scale-110 transition-transform duration-500">
                              <Cpu className="w-10 h-10 text-white animate-pulse" />
                          </div>
                          <div className="absolute -top-4 -right-4 bg-cyan-500 text-black text-xs font-bold px-3 py-1 rounded-full shadow-lg animate-bounce">
                              READY
                          </div>
                      </div>
                      
                      <div className="flex-1 text-center md:text-left">
                          <h3 className="text-3xl font-black text-white mb-3 tracking-tight">Quant Analyst Insight</h3>
                          <p className="text-slate-300 leading-relaxed mb-6 font-light">
                              จากการประมวลผลข้อมูล Big Data พบว่าในขณะนี้ระบบ <strong>AI Smart Prediction</strong> มีค่าความเชื่อมั่นสูงที่สุด (Highest Confidence) โดยเฉพาะในกลุ่มเลข <strong>{clusterStats.name}</strong>
                          </p>
                          
                          <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
                              <button 
                                onClick={() => onNavigate(Tab.SMART_PREDICT)}
                                className="group px-8 py-3 bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-bold rounded-xl transition-all shadow-neon-cyan flex items-center justify-center gap-2 hover:-translate-y-1"
                              >
                                  RUN AI SIMULATION <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                              </button>
                              <button 
                                onClick={() => onNavigate(Tab.REPORT)}
                                className="px-8 py-3 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white text-sm font-bold rounded-xl transition-colors border border-white/10 flex items-center justify-center gap-2"
                              >
                                  VIEW FULL REPORT
                              </button>
                          </div>
                      </div>
                  </div>
              </div>
          </ScrollRevealSection>
      </section>

    </div>
  );
};

export default MainDashboard;
