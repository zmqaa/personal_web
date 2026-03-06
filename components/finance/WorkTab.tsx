"use client";

import { useState } from 'react';

interface WorkTabProps {
  income: string;
  setIncome: (v: string) => void;
  leaveHours: string;
  setLeaveHours: (v: string) => void;
  handleUpdateSalary: () => Promise<void>;
  workSettings: any;
  otLogs: any[];
  handleLogOvertime: (date: string, hours: string, note: string) => Promise<void>;
  showSettings: boolean;
  setShowSettings: (v: boolean) => void;
  isAdmin?: boolean;
}

export default function WorkTab({
  income,
  setIncome,
  leaveHours,
  setLeaveHours,
  handleUpdateSalary,
  workSettings,
  otLogs,
  handleLogOvertime,
  showSettings,
  setShowSettings,
  isAdmin = false
}: WorkTabProps) {
  const [newOtDate, setNewOtDate] = useState(new Date().toISOString().slice(0, 10));
  const [newOtHours, setNewOtHours] = useState('');
  const [newOtNote, setNewOtNote] = useState('');

  const onCreateOt = async () => {
    await handleLogOvertime(newOtDate, newOtHours, newOtNote);
    setNewOtHours('');
    setNewOtNote('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* 工作结算录入 */}
      <div className="lg:col-span-1 space-y-6">
        <div className="glass-panel p-8 rounded-[40px] border border-white/5 space-y-8 bg-zinc-900/20">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full shadow-[0_0_8px_rgba(34,197,94,0.5)]"></span>
              薪资结算
            </h2>
            <span className="text-xs font-mono text-zinc-600 uppercase">Input_Console</span>
          </div>
          
          <div className="space-y-6">
            <div className="space-y-4">
              <div className="group">
                <label className="block text-[10px] text-zinc-500 mb-2 uppercase tracking-tighter group-focus-within:text-green-500 transition-colors">本月实到工资 (CNY)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600 font-mono">¥</span>
                  <input 
                    type="number" 
                    value={income} 
                    onChange={e => setIncome(e.target.value)}
                    disabled={!isAdmin}
                    className="w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl pl-8 p-4 focus:outline-none focus:ring-2 focus:ring-green-500/20 transition-all font-mono text-lg disabled:opacity-50"
                    placeholder="0.00"
                  />
                </div>
              </div>
              <div className="group">
                <label className="block text-[10px] text-zinc-500 mb-2 uppercase tracking-tighter group-focus-within:text-red-500 transition-colors">本月请假工时 (HRS)</label>
                <div className="relative">
                  <input 
                    type="number" 
                    value={leaveHours} 
                    onChange={e => setLeaveHours(e.target.value)}
                    disabled={!isAdmin}
                    className="w-full bg-zinc-900/50 border border-zinc-800 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-red-500/20 transition-all font-mono text-lg pl-4 disabled:opacity-50"
                    placeholder="0.0"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-600 font-mono text-xs">HOURS</span>
                </div>
              </div>
            </div>

            {isAdmin && (
              <button 
                onClick={handleUpdateSalary}
                className="w-full py-5 bg-white text-black rounded-2xl hover:bg-zinc-200 active:scale-95 transition-all font-bold text-xs uppercase tracking-widest shadow-xl shadow-white/5"
              >
                同步结算数据
              </button>
            )}
          </div>
        </div>

        {/* Work System Shortcut */}
        <div className="p-6 rounded-[30px] border border-white/5 bg-zinc-900/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-orange-500/10 text-orange-500">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
            </div>
            <div>
              <p className="text-xs font-bold font-mono">{workSettings.work_days_per_week || 5}d / {workSettings.hours_per_day || 8}h</p>
              <p className="text-[10px] text-zinc-600 uppercase font-mono tracking-tighter">Work_System_Config</p>
            </div>
          </div>
          {isAdmin && (
            <button onClick={() => setShowSettings(!showSettings)} className="text-zinc-500 hover:text-white transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>
            </button>
          )}
        </div>
      </div>

      {/* Overtime Logs */}
      <div className="lg:col-span-2 glass-panel p-8 rounded-[40px] border border-white/5 space-y-8 h-fit">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full shadow-[0_0_8px_rgba(234,179,8,0.5)]"></span>
            额外加班流水
          </h2>
          <div className="flex gap-2">
            <div className="px-2 py-0.5 rounded bg-yellow-500/10 text-yellow-500 font-mono text-[10px]">TOTAL_OT: {Array.isArray(otLogs) ? otLogs.reduce((acc, log) => acc + Number(log.hours), 0) : 0}h</div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            {isAdmin ? (
              <div className="p-6 rounded-[32px] bg-white/5 border border-white/5 space-y-4">
                <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">录入工作记录</p>
                <div className="flex flex-col gap-3">
                  <input type="date" value={newOtDate} onChange={e => setNewOtDate(e.target.value)} className="bg-zinc-900 border border-zinc-800 rounded-xl p-3 font-mono text-xs focus:ring-1 focus:ring-yellow-500/50 outline-none text-white" />
                  <div className="grid grid-cols-1 gap-3">
                    <div className="relative">
                      <input type="number" placeholder="加班时长 (小时)" value={newOtHours} onChange={e => setNewOtHours(e.target.value)} className="w-full bg-zinc-900 border border-zinc-800 rounded-xl p-3 font-mono text-xs focus:ring-1 focus:ring-yellow-500/50 outline-none text-white" />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-700 text-[10px] font-mono">HRS</span>
                    </div>
                    <input type="text" placeholder="加班备注 (选填)" value={newOtNote} onChange={e => setNewOtNote(e.target.value)} className="bg-zinc-900 border border-zinc-800 rounded-xl p-3 font-mono text-xs focus:ring-1 focus:ring-yellow-500/50 outline-none text-white" />
                  </div>
                  <button onClick={onCreateOt} className="w-full bg-yellow-600/10 hover:bg-yellow-600/20 text-yellow-500 border border-yellow-500/20 py-4 rounded-xl transition-all font-bold uppercase tracking-widest text-xs active:scale-[0.98]">
                    将加班计入当月
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-6 rounded-[32px] bg-white/5 border border-white/5 flex flex-col items-center justify-center text-center gap-4 py-12">
                <div className="p-3 rounded-full bg-zinc-800/50 text-zinc-500">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/></svg>
                </div>
                <p className="text-xs text-zinc-500 italic">您处于访问者模式，无法记录加班工时</p>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest px-2">RECENT_LOGS</p>
            <div className="overflow-y-auto space-y-2 custom-scrollbar max-h-[300px] pr-2">
              {Array.isArray(otLogs) && otLogs.map((log, i) => (
                <div key={i} className="flex justify-between items-center bg-white/5 p-4 rounded-2xl border border-white/5 group hover:border-yellow-500/20 hover:bg-white/10 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-lg bg-yellow-500/5 text-yellow-500">
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                    </div>
                    <div>
                      <p className="text-xs font-bold">{log.date?.slice(5, 10) || 'N/A'}</p>
                      <p className="text-[10px] text-zinc-600 font-mono truncate max-w-[120px]">{log.note || 'NO_NOTE'}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-sm text-yellow-500 font-bold font-mono">+{log.hours}.00</span>
                    <span className="text-[10px] text-zinc-600 uppercase font-mono">Hours</span>
                  </div>
                </div>
              ))}
              {(!Array.isArray(otLogs) || otLogs.length === 0) && (
                <div className="text-center py-16 border-2 border-dashed border-white/5 rounded-[32px]">
                  <p className="text-xs text-zinc-700 italic">本月暂无加班记录</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
