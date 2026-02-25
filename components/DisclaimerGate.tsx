
import React, { useState } from 'react';
import { AlertTriangle, CheckCircle, ShieldAlert } from 'lucide-react';
import { DISCLAIMER_TEXT_TH } from '../constants';

interface Props {
  onAccept: () => void;
}

const DisclaimerGate: React.FC<Props> = ({ onAccept }) => {
  const [checked, setChecked] = useState(false);

  return (
    <div className="fixed inset-0 z-50 bg-[#020617] flex items-center justify-center p-4">
        {/* Background Effects */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-cyan-900/20 via-[#020617] to-[#020617]"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>

      <div className="max-w-2xl w-full glass-panel border border-cyan-500/30 rounded-2xl shadow-[0_0_50px_rgba(6,182,212,0.15)] p-1 relative overflow-hidden backdrop-blur-2xl">
        {/* Top Accent Line */}
        <div className="h-1 w-full bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 absolute top-0 left-0"></div>
        
        <div className="p-8 relative z-10">
            <div className="flex items-center gap-4 mb-8">
                <div className="p-3 bg-red-500/10 rounded-xl border border-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.2)]">
                    <ShieldAlert className="w-8 h-8 text-red-500" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-white tracking-wide">SYSTEM DISCLAIMER</h1>
                    <p className="text-slate-400 text-sm">Protocol: Quantitative Research Only</p>
                </div>
            </div>
            
            <div className="bg-black/40 p-6 rounded-xl border border-white/5 text-slate-300 text-sm leading-relaxed whitespace-pre-line mb-8 h-64 overflow-y-auto custom-scrollbar shadow-inner">
            {DISCLAIMER_TEXT_TH}
            </div>

            <div 
                className="flex items-center gap-4 mb-8 group cursor-pointer select-none" 
                onClick={() => setChecked(!checked)}
            >
                <div className={`w-6 h-6 rounded-md border-2 flex items-center justify-center transition-all duration-300 ${checked ? 'bg-cyan-500 border-cyan-500 shadow-[0_0_10px_#06b6d4] scale-110' : 'bg-transparent border-slate-600 group-hover:border-cyan-400'}`}>
                    {checked && <CheckCircle className="w-4 h-4 text-black font-bold animate-pop" />}
                </div>
                <label className={`text-sm transition-colors cursor-pointer ${checked ? 'text-white font-medium' : 'text-slate-400 group-hover:text-slate-200'}`}>
                    ข้าพเจ้ายอมรับเงื่อนไขและเข้าใจความเสี่ยง (I Acknowledge)
                </label>
            </div>

            <button
            disabled={!checked}
            onClick={onAccept}
            className={`w-full py-4 rounded-xl font-bold text-lg tracking-widest uppercase transition-all duration-300 transform ${
                checked 
                ? 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white shadow-neon-cyan scale-100 hover:scale-[1.02] active:scale-95' 
                : 'bg-slate-800 text-slate-600 cursor-not-allowed scale-95 opacity-50'
            }`}
            >
            Initialize Lab
            </button>
        </div>
      </div>
    </div>
  );
};

export default DisclaimerGate;
