"use client";

import { useState } from 'react';

interface Summary {
  fixedExpenses: number;
  variableExpenses: number;
  fixedDetails?: { id?: number, name: string, amount: number }[];
  isArchived?: boolean;
}

interface RecordsTabProps {
  summary: Summary | null;
  realFixedList: any[];
  purchasedItems: any[];
  handleRemoveFixed: (id: number) => Promise<void>;
  loadData: (silent?: boolean) => Promise<void>;
  isAdmin?: boolean;
}

export default function RecordsTab({ 
  summary, 
  realFixedList, 
  purchasedItems, 
  handleRemoveFixed, 
  loadData,
  isAdmin = false
}: RecordsTabProps) {
  const [isAddingFixed, setIsAddingFixed] = useState(false);
  const [newFixedName, setNewFixedName] = useState('');
  const [newFixedAmount, setNewFixedAmount] = useState('');
  const [newFixedMonths, setNewFixedMonths] = useState('1');

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {summary?.isArchived && (
        <div className="p-4 rounded-2xl bg-zinc-900/50 border border-white/5 flex items-center gap-3 text-xs text-zinc-400">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-yellow-500">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/>
            <line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
          当前处于归档模式。若要修改明细，请先在“概览”页解除存档，或在修改后点击“同步最新计算”。
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        {/* 固定支出明细 */}
        <div className="glass-panel p-8 rounded-[40px] border border-white/5 bg-zinc-950/50 flex flex-col min-h-[600px]">
        <div className="flex items-center justify-between mb-6 shrink-0">
          <h2 className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"></span>
            固定支出库
          </h2>
          <span className="px-2 py-0.5 rounded bg-red-500/10 text-red-500 font-mono text-[10px]">ITEMS: {summary?.fixedDetails?.length || 0}</span>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto pr-2 custom-scrollbar min-h-[300px]">
          {summary?.fixedDetails?.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 group hover:bg-white/10 transition-all">
              <div className="space-y-1">
                <div className="text-sm font-medium">{item.name}</div>
                <div className="text-[10px] text-zinc-500 font-mono uppercase">Monthly_Cycle</div>
              </div>
              <div className="flex items-center justify-end flex-1 gap-4">
                <span className="font-mono text-sm text-zinc-300">¥{item.amount.toFixed(2)}</span>
                {isAdmin && realFixedList.find(r => r.name === item.name) ? (
                  <button 
                    onClick={() => handleRemoveFixed(realFixedList.find(r => r.name === item.name).id)}
                    className="opacity-0 group-hover:opacity-100 p-2 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                  </button>
                ) : (
                  <div className="w-[30px]"></div>
                )}
              </div>
            </div>
          ))}
          {(!summary?.fixedDetails || summary.fixedDetails.length === 0) && (
            <div className="text-center py-12 text-zinc-700 italic border-2 border-dashed border-white/5 rounded-3xl">暂无固定支出数据</div>
          )}
        </div>

        <div className="mt-6 pt-6 border-t border-white/5 space-y-4 shrink-0">
          {isAdmin && (!isAddingFixed ? (
            <button 
              onClick={() => setIsAddingFixed(true)}
              className="w-full py-4 bg-zinc-900/40 border border-zinc-800 border-dashed rounded-[20px] text-zinc-500 hover:text-zinc-300 hover:border-zinc-700 transition-all text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
              添加月度固定支出
            </button>
          ) : (
            <div className="p-6 rounded-3xl bg-white/5 border border-white/5 space-y-4 shadow-inner animate-in fade-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between">
                <h3 className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold flex items-center gap-2">
                  <span className="w-1 h-1 bg-zinc-500 rounded-full"></span>
                  快速增加记录
                </h3>
                <button onClick={() => setIsAddingFixed(false)} className="text-[10px] text-zinc-600 hover:text-zinc-400">取消</button>
              </div>
              <div className="space-y-3">
                <input 
                  type="text" 
                  placeholder="名称 (如：房租/书本)"
                  value={newFixedName}
                  onChange={e => setNewFixedName(e.target.value)}
                  className="w-full bg-zinc-900/80 border border-zinc-800 rounded-xl p-3 text-xs font-mono focus:ring-1 focus:ring-white/20 transition-all text-white"
                />
                <div className="grid grid-cols-2 gap-3">
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600 text-xs">¥</span>
                    <input 
                      type="number" 
                      placeholder="金额"
                      value={newFixedAmount}
                      onChange={e => setNewFixedAmount(e.target.value)}
                      className="w-full bg-zinc-900/80 border border-zinc-800 rounded-xl pl-6 p-3 text-xs font-mono focus:ring-1 focus:ring-white/20 transition-all text-white"
                    />
                  </div>
                  <div className="relative">
                    <input 
                      type="number" 
                      placeholder="分摊月数"
                      value={newFixedMonths}
                      onChange={e => setNewFixedMonths(e.target.value)}
                      className="w-full bg-zinc-900/80 border border-zinc-800 rounded-xl p-3 text-xs font-mono focus:ring-1 focus:ring-white/20 transition-all text-white"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-600 text-[10px] uppercase">Mos</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={async () => {
                  const amount = Number(newFixedAmount) / (Number(newFixedMonths) || 1);
                  await fetch('/api/finance/action', {
                    method: 'POST',
                    body: JSON.stringify({
                      action: 'addFixedExpense',
                      data: { name: newFixedMonths !== '1' ? `${newFixedName} (${newFixedMonths}月分摊)` : newFixedName, amount }
                    })
                  });
                  setNewFixedName('');
                  setNewFixedAmount('');
                  setNewFixedMonths('1');
                  setIsAddingFixed(false);
                  loadData(true);
                }}
                className="w-full py-3 bg-white text-black rounded-xl hover:bg-zinc-200 transition-all text-xs font-bold uppercase tracking-widest active:scale-95"
              >
                确认结算同步
              </button>
            </div>
          ))}
          <p className="text-[10px] text-zinc-600 leading-relaxed italic">
            * 已有的“订阅项”请在 <a href="/memberships" className="text-blue-500/80 hover:underline">订阅管理页面</a> 进行维护，系统将按月自动同步。
          </p>
        </div>
      </div>

      {/* 购物明细 */}
      <div className="glass-panel p-8 rounded-[40px] border border-white/5 bg-zinc-950/50 flex flex-col min-h-[600px] relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-[50px] -mr-16 -mt-16"></div>
        <div className="flex items-center justify-between mb-6 relative z-10 shrink-0">
          <h2 className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse"></span>
            账单明细 (本月已购)
          </h2>
          <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-500 font-mono text-[10px]">ITEMS: {purchasedItems.length}</span>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto pr-2 custom-scrollbar relative z-10 min-h-[300px]">
          {purchasedItems.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 group hover:bg-white/10 transition-all">
              <div className="space-y-1">
                <div className="text-sm font-medium text-zinc-200">{item.name}</div>
                <div className="text-[10px] text-zinc-500 font-mono uppercase">
                  {item.purchasedAt ? 
                    (item.purchasedAt.includes('T') ? item.purchasedAt.split('T')[0] : item.purchasedAt.slice(0, 10)) 
                    : 'DATE_UNKNOWN'}
                </div>
              </div>
              <div className="flex items-center justify-end flex-1 gap-4">
                <span className="font-mono text-sm text-zinc-300">¥{(item.price || 0).toFixed(2)}</span>
                <a 
                  href="/shopping"
                  className="opacity-0 group-hover:opacity-100 p-2 hover:text-blue-400 hover:bg-blue-400/10 rounded-lg transition-all"
                  title="查看清单详情"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" x2="21" y1="14" y2="3"/></svg>
                </a>
              </div>
            </div>
          ))}
          {purchasedItems.length === 0 && (
            <div className="text-center py-20 text-zinc-700 italic border-2 border-dashed border-white/5 rounded-[32px]">
              本月暂无已完成的采购结算
            </div>
          )}
        </div>

        <div className="mt-6 pt-6 border-t border-white/5 space-y-4 relative z-10 shrink-0">
          <div className="p-6 rounded-[30px] bg-white/5 border border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-500">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
              </div>
              <div>
                <p className="text-sm font-bold font-mono text-white">¥{(summary?.variableExpenses || 0).toFixed(2)}</p>
                <p className="text-[10px] text-zinc-500 uppercase font-mono tracking-tighter">Settled_Shopping_Total</p>
              </div>
            </div>
            <a href="/shopping" className="px-5 py-3 bg-zinc-800 hover:bg-zinc-700 rounded-xl text-[10px] font-bold text-zinc-300 transition-all uppercase tracking-widest border border-white/10 active:scale-95">
              Manage
            </a>
          </div>
          <p className="text-[10px] text-zinc-600 leading-relaxed italic">
            * 此处仅同步展示“购买日期”在当前月份的已购物品。
          </p>
        </div>
      </div>
    </div>
  </div>
  );
}
