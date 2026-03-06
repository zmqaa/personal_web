"use client";

interface FinanceTabsProps {
  activeTab: 'overview' | 'records' | 'work' | 'history';
  setActiveTab: (tab: 'overview' | 'records' | 'work' | 'history') => void;
}

export default function FinanceTabs({ activeTab, setActiveTab }: FinanceTabsProps) {
  return (
    <div className="flex gap-1 bg-zinc-900/50 p-1 rounded-2xl border border-white/5 w-fit max-w-full overflow-x-auto no-scrollbar">
      {[
        { id: 'overview', label: '数据概览' },
        { id: 'records', label: '账单明细' },
        { id: 'work', label: '工作结算' },
        { id: 'history', label: '历史存档' },
      ].map((tab) => (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id as any)}
          className={`px-4 md:px-6 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === tab.id 
              ? 'bg-white text-black shadow-lg shadow-white/5' 
              : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
