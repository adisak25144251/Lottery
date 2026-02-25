import React, { useState } from 'react';
import { DrawData } from '../types';
import { parseThaiOcrData, parseCsvData, importRawData } from '../services/dataProcessor';
import { RAW_OCR_DATA } from '../data/rawOcrData';
import { Database, Upload, RefreshCw, AlertCircle, FileText, CheckCircle2 } from 'lucide-react';

interface Props {
  history: DrawData[];
  setHistory: React.Dispatch<React.SetStateAction<DrawData[]>>;
}

const DataManager: React.FC<Props> = ({ history, setHistory }) => {
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isResetting, setIsResetting] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    setSuccessMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        // Basic check if it's JSON, CSV or Text
        let newData: DrawData[] = [];
        
        if (file.name.endsWith('.json')) {
            newData = JSON.parse(text);
        } else if (file.name.endsWith('.csv')) {
            newData = parseCsvData(text);
        } else {
            // Assume it is the OCR format text file
            newData = parseThaiOcrData(text);
        }

        if (newData.length === 0) {
            setError("No valid data found in file. Ensure format matches the OCR structure or CSV format.");
            return;
        }

        setHistory(newData);
        setSuccessMsg(`Successfully imported ${newData.length} records.`);
      } catch (err) {
        console.error(err);
        setError("Failed to parse file. Please check the format.");
      }
    };
    reader.readAsText(file);
  };

  const loadSeedData = () => {
      setIsResetting(true);
      setError(null);
      setSuccessMsg(null);
      
      setTimeout(() => {
          try {
            const seed = parseThaiOcrData(RAW_OCR_DATA);
            setHistory(seed);
            setSuccessMsg(`Loaded Official Dataset (1992 - 2026) with ${seed.length} draws.`);
          } catch (e) {
            setError("Failed to load internal seed data.");
          } finally {
            setIsResetting(false);
          }
      }, 800); // Fake loading delay for UX
  };

  return (
    <div className="animate-fade-in-up space-y-8">
      
      {/* Header */}
      <div className="glass-panel p-8 rounded-2xl border-b border-cyan-500/30">
        <div className="flex items-center gap-4">
            <div className="p-3 bg-cyan-500/20 rounded-xl border border-cyan-500/30">
                <Database className="w-8 h-8 text-cyan-400" />
            </div>
            <div>
                <h2 className="text-2xl font-bold text-white tracking-wide">DATA MANAGER</h2>
                <p className="text-slate-400 text-sm">Import, Validate, and Manage Historical Draw Data</p>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Import Section */}
        <div className="glass-panel p-8 rounded-2xl border border-white/5 relative group">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Upload className="w-5 h-5 text-purple-400" /> Import External Data
            </h3>
            <p className="text-slate-400 text-sm mb-6">
                Upload your own CSV, JSON, or Text file containing historical draw results.
            </p>
            
            <div className="relative border-2 border-dashed border-slate-600 rounded-xl p-8 text-center hover:border-purple-500 transition-colors bg-black/20">
                <input 
                    type="file" 
                    accept=".txt,.csv,.json"
                    onChange={handleFileUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                <div className="flex flex-col items-center justify-center text-slate-500 group-hover:text-purple-400 transition-colors">
                    <FileText className="w-12 h-12 mb-2 opacity-50" />
                    <span className="text-sm font-bold uppercase tracking-wider">Drag & Drop or Click to Browse</span>
                </div>
            </div>
        </div>

        {/* Reset Section */}
        <div className="glass-panel p-8 rounded-2xl border border-white/5 bg-gradient-to-br from-cyan-900/10 to-transparent">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <RefreshCw className="w-5 h-5 text-emerald-400" /> Load Official Dataset
            </h3>
            <p className="text-slate-400 text-sm mb-6">
                Reset database to the curated dataset (1 April 1992 - 2 Jan 2026).
            </p>
            
            <button 
                onClick={loadSeedData}
                disabled={isResetting}
                className="w-full py-4 rounded-xl bg-slate-800 hover:bg-emerald-900/30 border border-white/10 hover:border-emerald-500/50 text-white font-bold transition-all flex items-center justify-center gap-2 group"
            >
                {isResetting ? (
                    <RefreshCw className="w-5 h-5 animate-spin text-emerald-500" />
                ) : (
                    <Database className="w-5 h-5 text-emerald-500 group-hover:scale-110 transition-transform" />
                )}
                {isResetting ? 'LOADING...' : 'LOAD STANDARD DATASET (1992-2026)'}
            </button>
        </div>

      </div>

      {/* Status Messages */}
      {error && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 flex items-center gap-3 animate-fade-in-up">
              <AlertCircle className="w-5 h-5" />
              {error}
          </div>
      )}
      {successMsg && (
          <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center gap-3 animate-fade-in-up">
              <CheckCircle2 className="w-5 h-5" />
              {successMsg}
          </div>
      )}

      {/* Summary Stats */}
      <div className="glass-panel p-6 rounded-2xl border-t border-white/10">
          <div className="flex justify-between items-center text-sm">
              <span className="text-slate-400 uppercase tracking-widest font-bold">Current Database Status</span>
              <span className="text-cyan-400 font-mono font-bold bg-cyan-900/20 px-3 py-1 rounded-full border border-cyan-500/30">
                  {history.length} DRAWS
              </span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4">
              <div className="bg-black/20 p-3 rounded-lg">
                  <span className="block text-[10px] text-slate-500 uppercase">Newest Entry</span>
                  <span className="text-white font-mono text-xs">{history[0]?.date || 'N/A'}</span>
              </div>
              <div className="bg-black/20 p-3 rounded-lg">
                  <span className="block text-[10px] text-slate-500 uppercase">Oldest Entry</span>
                  <span className="text-white font-mono text-xs">{history[history.length-1]?.date || 'N/A'}</span>
              </div>
          </div>
      </div>

    </div>
  );
};

export default DataManager;