import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  public static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
    this.setState({ errorInfo });
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleReset = () => {
      this.setState({ hasError: false, error: null, errorInfo: null });
      window.location.href = "/";
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#020617] flex items-center justify-center p-4 font-sans text-slate-200 relative overflow-hidden">
            {/* Background Texture */}
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 pointer-events-none"></div>
            <div className="absolute inset-0 bg-gradient-to-br from-red-900/20 via-[#020617] to-cyan-900/20 pointer-events-none"></div>

            <div className="max-w-xl w-full glass-panel p-8 rounded-2xl border border-red-500/30 shadow-[0_0_50px_rgba(239,68,68,0.2)] relative z-10 text-center">
                <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-red-500/30 animate-pulse">
                    <AlertTriangle className="w-10 h-10 text-red-500" />
                </div>
                
                <h1 className="text-2xl font-bold text-white mb-2 tracking-wide uppercase">System Malfunction</h1>
                <p className="text-slate-400 text-sm mb-6 leading-relaxed">
                    ระบบตรวจพบข้อผิดพลาดที่ไม่คาดคิด เพื่อความปลอดภัยและการทำงานที่ถูกต้องของข้อมูล โปรดรีสตาร์ทระบบ
                </p>

                <div className="bg-black/40 p-4 rounded-xl border border-white/5 text-left mb-8 overflow-auto max-h-40 custom-scrollbar">
                    <p className="text-[10px] font-mono text-red-300">
                        {this.state.error?.toString()}
                    </p>
                    <p className="text-[10px] font-mono text-slate-500 mt-2 whitespace-pre-wrap">
                        {this.state.errorInfo?.componentStack}
                    </p>
                </div>

                <div className="flex gap-4 justify-center">
                    <button 
                        onClick={this.handleReload}
                        className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-500 text-white rounded-xl font-bold transition-all shadow-lg hover:shadow-red-500/40"
                    >
                        <RefreshCw className="w-4 h-4" /> System Reboot
                    </button>
                    <button 
                        onClick={this.handleReset}
                        className="flex items-center gap-2 px-6 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl font-bold transition-all border border-white/10"
                    >
                        <Home className="w-4 h-4" /> Return Home
                    </button>
                </div>
            </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;