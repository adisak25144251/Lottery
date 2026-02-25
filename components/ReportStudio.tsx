import React, { useState } from 'react';
import { BacktestSummary, AIReport } from '../types';
import { generateAIReport } from '../services/geminiService';
import { FileText, Sparkles, Download, AlertCircle, Cpu, Hexagon, Quote, ShieldCheck } from 'lucide-react';

interface Props {
  results: BacktestSummary | null;
}

const ReportStudio: React.FC<Props> = ({ results }) => {
  const [report, setReport] = useState<AIReport | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!results) return;
    setLoading(true);
    try {
      const aiResult = await generateAIReport(results);
      setReport(aiResult);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (!results) {
     return (
        <div className="flex flex-col items-center justify-center h-64 text-slate-500 glass-panel rounded-2xl border-dashed border-slate-700/50">
            <Cpu className="w-16 h-16 mb-4 opacity-20 animate-spin-slow text-cyan-500" />
            <p className="uppercase tracking-widest text-sm font-medium">Data Stream Required for Synthesis</p>
        </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in">
      
      {/* Control Panel */}
      <div className="glass-panel p-10 rounded-2xl text-center border border-cyan-500/30 relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
        
        <h2 className="text-3xl font-black text-white mb-4 neon-text-cyan tracking-tight flex justify-center items-center gap-3">
            <Hexagon className="w-8 h-8 text-cyan-400 fill-cyan-400/20" />
            AI RESEARCH GENERATOR
        </h2>
        <p className="text-slate-400 mb-8 max-w-2xl mx-auto text-sm leading-relaxed">
          Deploy Google Gemini 2.5 neural networks to synthesize backtest metrics into a professional quantitative analysis report. 
          Focuses on statistical significance, risk assessment, and anomaly detection.
        </p>
        
        <button 
          onClick={handleGenerate}
          disabled={loading}
          className={`px-12 py-4 rounded-xl font-bold text-white shadow-[0_0_30px_rgba(6,182,212,0.3)] flex items-center gap-3 mx-auto transition-all transform hover:scale-105 border border-white/10 ${loading ? 'bg-slate-800 cursor-wait' : 'bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500'}`}
        >
          {loading ? (
             <><Sparkles className="w-5 h-5 animate-spin" /> SYNTHESIZING NEURAL NET...</>
          ) : (
             <><Sparkles className="w-5 h-5" /> GENERATE INTELLIGENCE REPORT</>
          )}
        </button>
      </div>

      {/* Report Container */}
      {report && (
        <div className="glass-panel p-1 rounded-2xl border-t border-t-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.5)] animate-fade-in-up">
            <div className="bg-[#0f172a]/80 backdrop-blur-xl p-12 rounded-xl border border-white/5 relative overflow-hidden">
                {/* Watermark/Background */}
                <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                    <Cpu className="w-64 h-64 text-cyan-500" />
                </div>

                {/* Report Header */}
                <div className="border-b border-white/10 pb-8 mb-10 flex flex-col md:flex-row justify-between items-start gap-6">
                    <div>
                        <div className="flex items-center gap-3 mb-2 text-cyan-400">
                            <ShieldCheck className="w-5 h-5" />
                            <span className="text-xs font-bold uppercase tracking-[0.3em]">Confidential Research</span>
                        </div>
                        <h1 className="text-4xl font-black text-white tracking-tight leading-tight">{report.title}</h1>
                        <p className="text-slate-500 font-mono text-xs mt-3 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                            Generated via Quantum Lab AI • {new Date().toLocaleDateString('th-TH')}
                        </p>
                    </div>
                    <div className="text-right">
                        <div className="inline-block bg-white/5 border border-white/10 px-4 py-2 rounded-lg text-center">
                            <span className="block text-[10px] text-slate-500 uppercase font-bold">Security Level</span>
                            <span className="block text-cyan-400 font-mono font-bold">EYES ONLY</span>
                        </div>
                    </div>
                </div>

                {/* Report Body */}
                <div className="space-y-12">
                    {/* Executive Summary */}
                    <section className="relative">
                        <div className="absolute -left-12 top-0 bottom-0 w-1 bg-gradient-to-b from-cyan-500 to-transparent opacity-50"></div>
                        <h3 className="text-sm font-bold text-cyan-400 mb-4 uppercase tracking-widest flex items-center gap-2">
                            <FileText className="w-4 h-4" /> Executive Summary
                        </h3>
                        <p className="leading-relaxed text-slate-300 text-lg font-light italic border-l-4 border-white/10 pl-6 py-2 bg-white/5 rounded-r-lg">
                            "{report.executiveSummary}"
                        </p>
                    </section>

                    {/* Grid: Methodology & Risk */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        <section>
                            <h3 className="text-xs font-bold text-slate-500 mb-4 uppercase tracking-widest border-b border-white/10 pb-2">Methodology</h3>
                            <p className="text-sm leading-relaxed text-slate-400 text-justify">{report.methodology}</p>
                        </section>
                        <section>
                            <h3 className="text-xs font-bold text-slate-500 mb-4 uppercase tracking-widest border-b border-white/10 pb-2">Risk Analysis</h3>
                            <p className="text-sm leading-relaxed text-red-300/80 text-justify">{report.riskAnalysis}</p>
                        </section>
                    </div>

                    {/* Key Findings */}
                    <section className="bg-black/20 p-8 rounded-2xl border border-white/5">
                        <h3 className="text-sm font-bold text-purple-400 mb-6 uppercase tracking-widest flex items-center gap-2">
                            <Sparkles className="w-4 h-4" /> Key Findings
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {report.keyFindings.map((item, idx) => (
                            <div key={idx} className="bg-white/5 p-5 rounded-xl border border-white/5 hover:border-purple-500/30 transition-colors flex justify-between items-center group">
                                <div>
                                    <span className="font-bold text-slate-300 block mb-1 group-hover:text-white transition-colors">{item.metric}</span>
                                    <p className="text-xs text-slate-500 max-w-[200px] leading-snug">{item.insight}</p>
                                </div>
                                <span className="font-mono font-bold text-xl text-purple-400 group-hover:scale-110 transition-transform">{item.value}</span>
                            </div>
                            ))}
                        </div>
                    </section>

                    {/* Conclusion */}
                    <section>
                        <h3 className="text-sm font-bold text-cyan-400 mb-4 uppercase tracking-widest">Conclusion</h3>
                        <p className="leading-relaxed text-slate-300">{report.conclusion}</p>
                    </section>

                    {/* Disclaimer Footer */}
                    <div className="border-t border-white/10 pt-8 mt-12 flex items-start gap-4">
                        <AlertCircle className="w-6 h-6 flex-shrink-0 text-slate-600" />
                        <p className="text-xs text-slate-600 font-medium leading-relaxed max-w-3xl">
                            {report.disclaimer}
                        </p>
                    </div>
                </div>
            </div>
            
            {/* Export Button */}
            <div className="mt-8 mb-4 flex justify-center print:hidden">
                <button 
                    onClick={() => window.print()} 
                    className="flex items-center gap-3 text-slate-400 hover:text-white transition-colors font-bold uppercase text-xs tracking-widest hover:bg-white/5 px-6 py-3 rounded-full border border-transparent hover:border-white/10"
                >
                    <Download className="w-4 h-4" /> Export Protocol to PDF
                </button>
            </div>
        </div>
      )}

    </div>
  );
};

export default ReportStudio;