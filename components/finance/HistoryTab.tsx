"use client";

import { useEffect, useState } from 'react';

interface Snapshot {
    month: string;
    income: number;
    fixed_expenses: number;
    variable_expenses: number;
    savings_goal: number;
    buffer_spent: number;
    surplus: number;
    hp_percentage: number;
    details: string;
}

interface HistoryTabProps {
    onSelectMonth: (month: string) => void;
}

export default function HistoryTab({ onSelectMonth }: HistoryTabProps) {
    const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSnapshots = async () => {
            try {
                const res = await fetch('/api/finance/archive');
                const data = await res.json();
                if (Array.isArray(data)) {
                    setSnapshots(data);
                }
            } catch (error) {
                console.error('Failed to fetch snapshots:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchSnapshots();
    }, []);

    if (loading) {
        return <div className="p-8 text-center text-zinc-500 animate-pulse">正在加载历史存档...</div>;
    }

    if (snapshots.length === 0) {
        return (
            <div className="p-12 text-center border border-dashed border-white/5 rounded-[40px] text-zinc-500 italic">
                目前还没有月度结算存档。
                <br />
                <span className="text-[10px] mt-2 block not-italic uppercase tracking-widest opacity-50">Archive your first month to see data here</span>
            </div>
        );
    }

    return (
        <div className="glass-panel p-8 rounded-[40px] border border-white/5 bg-zinc-950/50 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between mb-8 shrink-0">
                <h2 className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-yellow-500 rounded-full"></span>
                    月度结算历史
                </h2>
                <span className="px-2 py-0.5 rounded bg-yellow-500/10 text-yellow-500 font-mono text-[10px]">ARCHIVES: {snapshots.length}</span>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-white/5 text-[10px] text-zinc-500 uppercase tracking-widest font-bold">
                            <th className="pb-4 pr-4">月份</th>
                            <th className="pb-4 px-4">收入</th>
                            <th className="pb-4 px-4 text-red-400">固定支出</th>
                            <th className="pb-4 px-4 text-orange-400">储蓄目标</th>
                            <th className="pb-4 px-4 text-blue-400">弹性支出</th>
                            <th className="pb-4 px-4 text-purple-400">变动支出</th>
                            <th className="pb-4 px-4 text-emerald-400">最终盈余</th>
                            <th className="pb-4 pl-4 text-right">操作</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {snapshots.map((s) => {
                            const netSurplus = Number(s.surplus) - Number(s.savings_goal);
                            return (
                                <tr key={s.month} className="group hover:bg-white/5 transition-colors">
                                    <td className="py-4 pr-4">
                                        <span className="font-mono text-xs font-bold text-white">{s.month}</span>
                                    </td>
                                    <td className="py-4 px-4 text-zinc-400 font-mono text-xs">¥{Number(s.income).toFixed(0)}</td>
                                    <td className="py-4 px-4 text-zinc-400 font-mono text-xs">¥{Number(s.fixed_expenses).toFixed(0)}</td>
                                    <td className="py-4 px-4 text-zinc-400 font-mono text-xs">¥{Number(s.savings_goal).toFixed(0)}</td>
                                    <td className="py-4 px-4 text-zinc-400 font-mono text-xs">¥{Number(s.buffer_spent).toFixed(0)}</td>
                                    <td className="py-4 px-4 text-zinc-400 font-mono text-xs">¥{Number(s.variable_expenses).toFixed(0)}</td>
                                    <td className="py-4 px-4">
                                        <span className={`font-mono text-sm ${netSurplus >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                            ¥{netSurplus.toFixed(0)}
                                        </span>
                                    </td>
                                    <td className="py-4 pl-4 text-right">
                                        <button 
                                            onClick={() => onSelectMonth(s.month)}
                                            className="text-white bg-white/10 hover:bg-white hover:text-black px-3 py-1 rounded-lg text-xs font-bold transition-all"
                                        >
                                            查看
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
