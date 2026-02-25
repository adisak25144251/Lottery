
import React from 'react';
import { StrategyConfig, StrategyType } from '../types';
import { Settings, RefreshCw, BarChart2, Zap } from 'lucide-react';

interface Props {
  config: StrategyConfig;
  setConfig: (c: StrategyConfig) => void;
  onRun: () => void;
  isRunning?: boolean;
}

const InputGroup: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="space-y-2">
      <label className="text-xs font-bold text-cyan-300 uppercase tracking-wider">{label}</label>
      {children}
  </div>
);

const StrategyBuilder: React.FC<Props> = ({ config, setConfig, onRun, isRunning }) => {
  
  const handleChange = (key: keyof StrategyConfig, value: any) => {
    setConfig({ ...config, [key]: value });
  };

  return (
    <div className="glass-panel rounded-2xl p-8 relative overflow-hidden">
        {/* Decorator */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-3xl -z-10"></div>

      <div className="flex items-center gap-3 mb-8 pb-4 border-b border-white/5">
        <div className="p-2 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-lg shadow-lg">
            <Settings className="w-5 h-5 text-white" />
        </div>
        <div>
            <h2 className="text-xl font-bold text-white">STRATEGY CONFIGURATION</h2>
            <p className="text-xs text-slate-400">Define parameters for backtesting simulation</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        
        {/* Model Selection */}
        <InputGroup label="Ranking Model">
          <div className="relative">
            <select 
                disabled={isRunning}
                className="w-full glass-input rounded-xl p-3 text-sm text-slate-200 appearance-none cursor-pointer focus:ring-2 focus:ring-cyan-500/50 disabled:opacity-50"
                value={config.strategyModel}
                onChange={(e) => handleChange('strategyModel', e.target.value)}
            >
                <option value={StrategyType.FREQUENCY}>Frequency Count</option>
                <option value={StrategyType.RECENCY}>Recency Weighted</option>
                <option value={StrategyType.META_LITE}>Meta-Lite 3.0r5b</option>
                <option value={StrategyType.SMART_PREDICTION}>Smart Prediction (AI)</option>
                <option value={StrategyType.RANDOM}>Random Baseline</option>
            </select>
            <div className="absolute right-3 top-3.5 pointer-events-none">
                <Zap className="w-4 h-4 text-cyan-500" />
            </div>
          </div>
        </InputGroup>

        {/* Prize Type */}
        <InputGroup label="Target Prize">
          <div className="flex gap-3 bg-black/20 p-1 rounded-xl border border-white/5">
            <button 
                disabled={isRunning}
                onClick={() => handleChange('prizeType', '2D')}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all duration-300 disabled:opacity-50 ${config.prizeType === '2D' ? 'bg-cyan-600 text-white shadow-lg scale-105' : 'text-slate-500 hover:text-white hover:bg-white/5'}`}
            >
                2 Digits (00-99)
            </button>
            <button 
                disabled={isRunning}
                onClick={() => handleChange('prizeType', '3D')}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all duration-300 disabled:opacity-50 ${config.prizeType === '3D' ? 'bg-purple-600 text-white shadow-lg scale-105' : 'text-slate-500 hover:text-white hover:bg-white/5'}`}
            >
                3 Digits (000-999)
            </button>
          </div>
        </InputGroup>

        {/* Top-K */}
        <InputGroup label={`Selection (Top-${config.topK})`}>
          <div className="flex items-center gap-4 bg-black/20 p-3 rounded-xl border border-white/5">
             <input 
                type="range" min="1" max={config.prizeType === '2D' ? 99 : 200} step="1"
                disabled={isRunning}
                value={config.topK}
                onChange={(e) => handleChange('topK', parseInt(e.target.value))}
                className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500 hover:accent-cyan-400 transition-colors disabled:opacity-50"
            />
            <span className="font-mono text-cyan-400 font-bold min-w-[2rem] text-right">{config.topK}</span>
          </div>
        </InputGroup>

        {/* Money Management */}
        <InputGroup label="Position Sizing (%)">
            <div className="relative">
                <input 
                    type="number" step="0.1" min="0.1" max="10"
                    disabled={isRunning}
                    value={config.betSizePercent}
                    onChange={(e) => handleChange('betSizePercent', parseFloat(e.target.value))}
                    className="w-full glass-input rounded-xl p-3 text-sm font-mono focus:ring-2 focus:ring-cyan-500/50 disabled:opacity-50"
                />
                <span className="absolute right-3 top-3 text-slate-500 text-xs">% PER NUMBER</span>
            </div>
            <p className="text-[10px] text-slate-500 mt-1 pl-1">
                Start: <span className="text-cyan-400">{(config.initialBankroll * config.betSizePercent / 100).toLocaleString()}</span> THB
            </p>
        </InputGroup>

        {/* Payout */}
        <InputGroup label="Payout Ratio (x)">
            <input 
                type="number"
                disabled={isRunning}
                value={config.payoutRatio}
                onChange={(e) => handleChange('payoutRatio', parseFloat(e.target.value))}
                className="w-full glass-input rounded-xl p-3 text-sm font-mono text-emerald-400 focus:ring-2 focus:ring-emerald-500/50 disabled:opacity-50"
            />
        </InputGroup>

         {/* Window */}
         <InputGroup label="Lookback Window">
            <input 
                type="number"
                disabled={isRunning}
                value={config.historyWindow}
                onChange={(e) => handleChange('historyWindow', parseInt(e.target.value))}
                className="w-full glass-input rounded-xl p-3 text-sm font-mono focus:ring-2 focus:ring-purple-500/50 disabled:opacity-50"
            />
        </InputGroup>

      </div>

      <div className="mt-10 flex justify-end border-t border-white/5 pt-6">
        <button 
            onClick={onRun}
            disabled={isRunning}
            className={`group relative px-8 py-4 rounded-xl font-bold text-white overflow-hidden transition-all duration-300 transform 
                ${isRunning 
                    ? 'bg-slate-700 cursor-wait opacity-80' 
                    : 'hover:-translate-y-1 active:scale-95 shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_40px_rgba(6,182,212,0.5)]'
                }`}
        >
            {!isRunning && <div className="absolute inset-0 bg-gradient-to-r from-emerald-600 via-cyan-500 to-emerald-600 bg-[length:200%_auto] animate-shimmer"></div>}
            <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-20 transition-opacity"></div>
            <div className="relative flex items-center gap-3 tracking-wider">
                {isRunning ? (
                    <RefreshCw className="w-5 h-5 animate-spin" />
                ) : (
                    <RefreshCw className="w-5 h-5 group-hover:rotate-180 transition-transform duration-700" />
                )}
                {isRunning ? 'PROCESSING SIMULATION...' : 'EXECUTE BACKTEST'}
            </div>
        </button>
      </div>
    </div>
  );
};

export default StrategyBuilder;
