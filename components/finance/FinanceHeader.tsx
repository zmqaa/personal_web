"use client";

interface FinanceHeaderProps {
  month: string;
  setMonth: (month: string) => void;
  showSettings: boolean;
  setShowSettings: (show: boolean) => void;
  isAdmin?: boolean;
}

export default function FinanceHeader({ month, setMonth, showSettings, setShowSettings, isAdmin = false }: FinanceHeaderProps) {
  return (
    <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
      <div>
        <h1 className="text-4xl font-light tracking-tight text-white flex items-center gap-4">
          财务控制中心
          {isAdmin && (
            <button 
              onClick={() => setShowSettings(!showSettings)}
              className={`p-2 rounded-xl border border-white/5 transition-all ${showSettings ? 'bg-purple-500/20 border-purple-500/50' : 'bg-zinc-900/50'}`}
              title="设置"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>
            </button>
          )}
        </h1>
        <p className="text-zinc-500 mt-2 font-mono text-sm">FINANCIAL_OS v1.2 // {new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long' })}</p>
      </div>
      <div className="flex flex-col items-end gap-2">
          <div className="flex items-center gap-3 bg-zinc-900/50 border border-white/5 p-2 px-4 rounded-2xl">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-xs font-mono text-zinc-400">DATABASE_SYNC: ONLINE</span>
          </div>
          <div className="flex gap-2">
              <input 
                  type="month" 
                  value={month} 
                  onChange={e => setMonth(e.target.value)}
                  className="bg-zinc-900/50 border border-zinc-800 rounded-xl px-4 py-2 focus:outline-none focus:ring-1 focus:ring-purple-500 transition-all font-mono text-sm"
              />
          </div>
      </div>
    </header>
  );
}
