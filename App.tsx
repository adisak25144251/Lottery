
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Page, Tab, StrategyConfig, BacktestSummary, DrawData } from './types';
import { DEFAULT_CONFIG, MOCK_HISTORY } from './constants';
import { RAW_OCR_DATA } from './data/rawOcrData';
import { parseThaiOcrData } from './services/dataProcessor';
import { runBacktest, runBacktestAsync } from './services/backtestEngine';
import { checkGloStatus, subscribeToGloUpdates } from './services/gloService';
import { parseLiveDrawData } from './services/dataProcessor';
import DisclaimerGate from './components/DisclaimerGate';
import MainDashboard from './components/MainDashboard';
import StrategyBuilder from './components/StrategyBuilder';
import ResultsView from './components/ResultsView';
import ScenarioLab from './components/ScenarioLab';
import StatisticsView from './components/StatisticsView';
import ReportStudio from './components/ReportStudio';
import SmartPredictionView from './components/SmartPredictionView';
import DataManager from './components/DataManager';
import QuantumLab from './components/QuantumLab';
import MoneyManagement from './components/MoneyManagement';
import UserManual from './components/UserManual';
import { ToastProvider, useToast } from './components/ToastProvider';
import { LayoutDashboard, Database, Sliders, LineChart, FileText, Menu, X, Box, PieChart, Wifi, Globe, Radio, Brain, Bell, Zap, Monitor, Atom, Wallet, Book, Command } from 'lucide-react';

const AppContent: React.FC = () => {
  const [page, setPage] = useState<Page>(Page.DISCLAIMER);
  const [activeTab, setActiveTab] = useState<Tab>(Tab.OVERVIEW);
  const [config, setConfig] = useState<StrategyConfig>(DEFAULT_CONFIG);
  const [results, setResults] = useState<BacktestSummary | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const { addToast } = useToast();
  
  const [is3DMode, setIs3DMode] = useState(false);
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  
  // Parallax Refs
  const mainRef = useRef<HTMLDivElement>(null);
  const bgGridRef = useRef<HTMLDivElement>(null);
  const bgOrbRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number | null>(null);
  
  const [history, setHistory] = useState<DrawData[]>(() => parseThaiOcrData(RAW_OCR_DATA));
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [isConnected, setIsConnected] = useState(false);
  const [dataSource, setDataSource] = useState<string>("กำลังเริ่มต้น...");
  const [newUpdateAlert, setNewUpdateAlert] = useState<boolean>(false);

  // Responsive Check
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (mobile) setSidebarOpen(false);
      else setSidebarOpen(true);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Mouse Parallax Logic
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = {
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: (e.clientY / window.innerHeight) * 2 - 1
      };
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Live Data Subscription
  useEffect(() => {
    checkGloStatus().then(status => {
       setIsConnected(status.online);
       setDataSource(status.source);
    });

    const unsubscribe = subscribeToGloUpdates(
      (data) => {
         setLastUpdated(new Date());
         setIsConnected(true);
         setDataSource("Official GLO Stream (สด)");
         
         const newDraw = parseLiveDrawData(data);
         if (newDraw) {
            setHistory(prev => {
                const exists = prev.some(d => d.date === newDraw.date);
                if (exists) return prev;
                const updated = [newDraw, ...prev].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
                return updated;
            });
            setNewUpdateAlert(true);
            addToast("ได้รับข้อมูลผลรางวัลล่าสุดแล้ว", 'success');
            setTimeout(() => setNewUpdateAlert(false), 5000);
         }
      },
      (err) => {
         setIsConnected(false);
         setDataSource("กำลังเชื่อมต่อใหม่...");
      }
    );
    return () => unsubscribe();
  }, [addToast]);

  // Unified Parallax Animation Loop
  const animate = useCallback(() => {
    if (bgGridRef.current && bgOrbRef.current && mainRef.current) {
        const scrollTop = mainRef.current.scrollTop;
        const { x, y } = mouseRef.current;

        // Combine Scroll + Mouse Parallax
        // Grid moves slightly with mouse and scroll
        bgGridRef.current.style.transform = `
            translate3d(${x * -10}px, ${scrollTop * 0.5 + y * -10}px, 0) 
            scale(1.1)
        `;
        
        // Orbs float more significantly
        bgOrbRef.current.style.transform = `
            translate3d(${x * -30}px, ${scrollTop * 0.2 + y * -30}px, 0)
        `;
    }
    rafRef.current = requestAnimationFrame(animate);
  }, []);

  useEffect(() => {
    rafRef.current = requestAnimationFrame(animate);
    return () => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [animate]);

  const handleRunBacktest = async () => {
    setIsProcessing(true);
    try {
      const res = await runBacktestAsync(history, config);
      setResults(res);
      setActiveTab(Tab.RESULTS);
      if (isMobile) setSidebarOpen(false);
      addToast("การประมวลผล Backtest เสร็จสมบูรณ์", "success");
    } catch (error) {
      console.error(error);
      addToast("เกิดข้อผิดพลาดในการประมวลผล", "error");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleTabChange = (tab: Tab) => {
      setActiveTab(tab);
      if (isMobile) setSidebarOpen(false);
      // Reset scroll on tab change
      if(mainRef.current) mainRef.current.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (page === Page.DISCLAIMER) {
    return <DisclaimerGate onAccept={() => setPage(Page.DASHBOARD)} />;
  }

  const SidebarItem = ({ tab, icon: Icon, label, color = "cyan" }: { tab: Tab, icon: any, label: string, color?: "cyan" | "pink" | "purple" | "emerald" | "orange" | "blue" }) => {
    const isActive = activeTab === tab;
    
    // Dynamic styles based on color
    const colorStyles = {
        cyan: isActive ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/50 shadow-neon-cyan" : "hover:text-cyan-400 hover:bg-cyan-500/5",
        pink: isActive ? "bg-pink-500/10 text-pink-400 border-pink-500/50 shadow-neon-pink" : "hover:text-pink-400 hover:bg-pink-500/5",
        purple: isActive ? "bg-purple-500/10 text-purple-400 border-purple-500/50 shadow-[0_0_15px_rgba(139,92,246,0.2)]" : "hover:text-purple-400 hover:bg-purple-500/5",
        emerald: isActive ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.2)]" : "hover:text-emerald-400 hover:bg-emerald-500/5",
        orange: isActive ? "bg-orange-500/10 text-orange-400 border-orange-500/50 shadow-[0_0_15px_rgba(249,115,22,0.2)]" : "hover:text-orange-400 hover:bg-orange-500/5",
        blue: isActive ? "bg-blue-500/10 text-blue-400 border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.2)]" : "hover:text-blue-400 hover:bg-blue-500/5",
    };

    return (
      <button 
        onClick={() => handleTabChange(tab)}
        className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-300 border border-transparent group relative overflow-hidden ${colorStyles[color]} ${isActive ? 'scale-105 font-bold' : 'text-slate-400'}`}
      >
        <Icon className={`w-5 h-5 relative z-10 transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} />
        {(isSidebarOpen || isMobile) && <span className="relative z-10 tracking-wide font-sans">{label}</span>}
        {isActive && <div className="absolute left-0 top-0 bottom-0 w-1 bg-current opacity-80 rounded-r-full"></div>}
      </button>
    );
  };

  return (
    <div className={`min-h-screen text-slate-200 flex overflow-hidden bg-[#020617] relative ${is3DMode ? 'theme-crystal-3d' : ''}`}>
      
      {/* --- Parallax Background Layers --- */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
          <div className="absolute inset-0 opacity-30 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] mix-blend-overlay"></div>
          
          <div 
             ref={bgGridRef}
             className="absolute inset-[-50%] w-[200%] h-[200%] opacity-15 will-change-transform"
             style={{
                backgroundSize: '80px 80px',
                backgroundImage: `linear-gradient(0deg, transparent 24%, rgba(6, 182, 212, .05) 25%, rgba(6, 182, 212, .05) 26%, transparent 27%, transparent 74%, rgba(6, 182, 212, .05) 75%, rgba(6, 182, 212, .05) 76%, transparent 77%, transparent), 
                                  linear-gradient(90deg, transparent 24%, rgba(139, 92, 246, .05) 25%, rgba(139, 92, 246, .05) 26%, transparent 27%, transparent 74%, rgba(139, 92, 246, .05) 75%, rgba(139, 92, 246, .05) 76%, transparent 77%, transparent)`
             }}
          ></div>

          <div ref={bgOrbRef} className="absolute inset-0 will-change-transform">
             <div className="absolute top-[5%] left-[10%] w-[500px] h-[500px] bg-purple-900/20 rounded-full blur-[128px] mix-blend-screen"></div>
             <div className="absolute bottom-[10%] right-[5%] w-[600px] h-[600px] bg-cyan-900/15 rounded-full blur-[128px] mix-blend-screen"></div>
             <div className="absolute top-[40%] left-[50%] w-[300px] h-[300px] bg-emerald-900/10 rounded-full blur-[100px] mix-blend-screen"></div>
          </div>
      </div>

      {/* --- Responsive Sidebar --- */}
      {isMobile && isSidebarOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 animate-fade-in" onClick={() => setSidebarOpen(false)}></div>
      )}

      <aside className={`
          fixed md:relative z-50 h-full
          ${isMobile ? (isSidebarOpen ? 'translate-x-0 w-72' : '-translate-x-full w-72') : (isSidebarOpen ? 'w-72' : 'w-24')}
          transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]
          flex flex-col md:my-4 md:ml-4 rounded-2xl glass-panel border-white/5 shadow-2xl
      `}>
        <div className="p-6 flex items-center gap-3 border-b border-white/5 relative overflow-hidden shrink-0 group">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500"></div>
          <div className="relative">
            <div className="absolute inset-0 bg-cyan-500 blur-md opacity-20 animate-pulse-fast"></div>
            <div className="p-2 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg shadow-neon-cyan relative z-10">
                <Box className="w-6 h-6 text-white" />
            </div>
          </div>
          {(isSidebarOpen || isMobile) && (
              <div className="animate-fade-in">
                  <span className="font-bold text-lg tracking-wider text-white neon-text-cyan block">QUANT LAB</span>
                  <span className="text-[10px] text-slate-400 tracking-[0.2em] uppercase">Lottery Research</span>
              </div>
          )}
          {isMobile && (
              <button onClick={() => setSidebarOpen(false)} className="ml-auto text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
          )}
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto custom-scrollbar">
           <SidebarItem tab={Tab.OVERVIEW} icon={Command} label="ศูนย์บัญชาการ" />
           <div className="my-2 border-t border-white/5 mx-2"></div>
           <SidebarItem tab={Tab.DATA} icon={Database} label="จัดการข้อมูล" />
           <SidebarItem tab={Tab.STATS} icon={PieChart} label="วิเคราะห์สถิติ" />
           <SidebarItem tab={Tab.STRATEGY} icon={Sliders} label="สร้างกลยุทธ์" />
           <SidebarItem tab={Tab.RESULTS} icon={LineChart} label="ผลการทดสอบ" />
           
           <div className="my-4 border-t border-white/10 mx-2"></div>

           <button 
             onClick={() => handleTabChange(Tab.SMART_PREDICT)}
             className={`w-full group relative overflow-hidden flex items-center gap-3 p-3 rounded-xl transition-all duration-300 border ${activeTab === Tab.SMART_PREDICT ? 'border-purple-500/50 bg-purple-900/20 text-purple-300 shadow-neon-pink scale-105' : 'border-purple-500/20 hover:border-purple-500/40 text-slate-300 hover:bg-purple-900/10'}`}
           >
             <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>
             <Brain className={`w-5 h-5 relative z-10 ${activeTab === Tab.SMART_PREDICT ? 'text-purple-400 animate-pulse' : 'text-purple-500'}`} />
             {(isSidebarOpen || isMobile) && <span className="font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-300 to-pink-300 animate-fade-in relative z-10">ระบบทำนายผล</span>}
             {(isSidebarOpen || isMobile) && <Zap className="w-3 h-3 text-yellow-400 ml-auto fill-yellow-400 animate-bounce relative z-10" />}
           </button>

           <div className="my-1"></div>

           <SidebarItem tab={Tab.QUANTUM} icon={Atom} label="ควอนตัมแล็บ" color="emerald" />
           <SidebarItem tab={Tab.MONEY_MANAGEMENT} icon={Wallet} label="บริหารเงินทุน" color="orange" />

           <div className="my-4 border-t border-white/10 mx-2"></div>

           <SidebarItem tab={Tab.SCENARIO} icon={LayoutDashboard} label="จำลองสถานการณ์" />
           <SidebarItem tab={Tab.REPORT} icon={FileText} label="รายงาน AI" />
           <SidebarItem tab={Tab.MANUAL} icon={Book} label="คู่มือการใช้งาน" color="blue" />
        </nav>

        <div className="p-4 mx-4 mb-4 rounded-xl bg-black/20 border border-white/5 backdrop-blur-sm shrink-0 space-y-3">
           {(isSidebarOpen || isMobile) ? (
              <button 
                onClick={() => setIs3DMode(!is3DMode)}
                className={`w-full py-2 rounded-lg border transition-all duration-300 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-widest ${is3DMode ? 'bg-cyan-500/20 border-cyan-500 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.4)]' : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10 hover:text-white'}`}
              >
                <Monitor className="w-3 h-3" />
                {is3DMode ? 'โหมด 3D: เปิด' : 'โหมด 3D: ปิด'}
              </button>
           ) : (
             <button onClick={() => setIs3DMode(!is3DMode)} className={`w-full py-2 rounded-lg flex items-center justify-center transition-all ${is3DMode ? 'text-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.4)]' : 'text-slate-500'}`}>
                <Monitor className="w-4 h-4" />
             </button>
           )}

           {(isSidebarOpen || isMobile) && (
               <div className="text-xs space-y-3 animate-fade-in pt-2 border-t border-white/5">
                  <div className="flex items-center justify-between">
                     <span className="font-semibold text-slate-400">สถานะระบบ</span>
                     <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-400 shadow-[0_0_8px_#4ade80]' : 'bg-red-500'}`}></span>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] font-mono text-slate-500">
                    <Radio className={`w-3 h-3 ${isConnected ? 'text-cyan-500 animate-ping' : 'text-slate-600'}`} />
                    <span>{lastUpdated.toLocaleTimeString()}</span>
                  </div>
               </div>
           )}
        </div>
      </aside>

      {/* --- Main Content Area --- */}
      <main 
        ref={mainRef}
        className="flex-1 overflow-auto relative z-10 scroll-smooth md:p-4"
      >
        {/* Header */}
        <header className="h-20 flex items-center justify-between px-6 md:px-8 sticky top-0 z-30 mb-6">
           <div className="absolute inset-0 glass-panel border-b border-white/10 -z-10 rounded-b-2xl mx-2 md:mx-0"></div>
           
           <div className="flex items-center gap-4">
               <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-white/10 rounded-lg text-slate-300 transition-colors md:hidden">
                 <Menu className="w-5 h-5"/>
               </button>
               <div className="flex flex-col">
                   <h1 className="text-lg font-bold text-white tracking-tight leading-none">
                       {activeTab.replace(/_/g, ' ')}
                   </h1>
                   <span className="text-[10px] text-cyan-400 uppercase tracking-widest font-medium">ระบบทำงานปกติ</span>
               </div>
           </div>

           <div className="flex items-center gap-4">
              {newUpdateAlert && (
                  <div className="flex items-center gap-2 bg-green-500/20 text-green-300 px-3 py-1.5 rounded-full border border-green-500/50 shadow-neon-green animate-pulse cursor-pointer">
                      <Bell className="w-4 h-4" />
                      <span className="text-xs font-bold tracking-wide hidden md:inline">ข้อมูลใหม่</span>
                  </div>
              )}
              <div className="hidden md:flex flex-col items-end">
                  <span className="text-xs font-bold text-cyan-400 tracking-wider">SANDBOX (จำลอง)</span>
                  <span className="text-[10px] text-slate-500 font-mono">v3.0.2-stable</span>
              </div>
           </div>
        </header>

        {/* Content Render */}
        <div className="max-w-7xl mx-auto pb-20 px-2 md:px-4">
           {activeTab === Tab.OVERVIEW && <MainDashboard history={history} onNavigate={handleTabChange} />}
           {activeTab === Tab.DATA && <DataManager history={history} setHistory={setHistory} />}
           {activeTab === Tab.STATS && <div className="animate-fade-in-up"><StatisticsView history={history} setHistory={setHistory} /></div>}
           {activeTab === Tab.STRATEGY && <div className="animate-fade-in-up"><StrategyBuilder config={config} setConfig={setConfig} onRun={handleRunBacktest} isRunning={isProcessing} /></div>}
           {activeTab === Tab.RESULTS && <div className="animate-fade-in-up"><ResultsView results={results} isLoading={isProcessing} /></div>}
           {activeTab === Tab.SMART_PREDICT && <SmartPredictionView history={history} isLive={isConnected} dataSource={dataSource} lastUpdate={lastUpdated} />}
           {activeTab === Tab.QUANTUM && <QuantumLab history={history} />}
           {activeTab === Tab.MONEY_MANAGEMENT && <MoneyManagement />}
           {activeTab === Tab.SCENARIO && <div className="animate-fade-in-up"><ScenarioLab history={history} /></div>}
           {activeTab === Tab.REPORT && <div className="animate-fade-in-up"><ReportStudio results={results} /></div>}
           {activeTab === Tab.MANUAL && <UserManual />}
        </div>
      </main>
    </div>
  );
};

const App: React.FC = () => (
  <ToastProvider>
    <AppContent />
  </ToastProvider>
);

export default App;
