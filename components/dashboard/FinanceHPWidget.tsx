
"use client";

import { useEffect, useState } from 'react';
import { FinancialSummary } from '@/lib/dashboard-types';

interface FinanceHPWidgetProps {
  summary: FinancialSummary | null;
}

export default function FinanceHPWidget({ summary }: FinanceHPWidgetProps) {
    const [aiInsight, setAiInsight] = useState<string | null>(null);
    const [loadingInsight, setLoadingInsight] = useState(false);

    const fetchInsight = async (force = false) => {
        if (!summary) return;
        setLoadingInsight(true);
        try {
            const res = await fetch('/api/finance/insight');
            const data = await res.json();
            if (data.insight) setAiInsight(data.insight);
        } catch (e) {
            console.error(e);
        } finally {
            setLoadingInsight(false);
        }
    };

    useEffect(() => {
        if (summary && !aiInsight) {
            const cached = sessionStorage.getItem('finance_insight');
            const cachedTime = sessionStorage.getItem('finance_insight_time');
            const isToday = cachedTime && new Date(cachedTime).toDateString() === new Date().toDateString();
            
            if (cached && isToday) {
                setAiInsight(cached);
            } else {
                fetchInsight();
            }
        }
    }, [summary]);

    useEffect(() => {
        if (aiInsight) {
            sessionStorage.setItem('finance_insight', aiInsight);
            sessionStorage.setItem('finance_insight_time', new Date().toISOString());
        }
    }, [aiInsight]);

    if (!summary) return null;

    const hpColor = summary.hpPercentage > 50 ? 'bg-green-500' : summary.hpPercentage > 20 ? 'bg-yellow-500' : 'bg-red-500';
    const hpShadow = summary.hpPercentage > 50 ? 'shadow-[0_0_20px_rgba(34,197,94,0.3)]' : summary.hpPercentage > 20 ? 'shadow-[0_0_20px_rgba(234,179,8,0.3)]' : 'shadow-[0_0_20px_rgba(239,68,68,0.3)]';
    const hpWidth = Math.max(0, Math.min(100, summary.hpPercentage));
    const hpDisplay = Math.max(0, Math.floor(summary.hpPercentage));

    return (
        <div className="glass-panel p-6 lg:p-8 rounded-[32px] relative group border-white/5 bg-gradient-to-br from-zinc-900/50 via-transparent to-transparent">
            {/* HUD Scanline Effect */}
            <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.1)_50%),linear-gradient(90deg,rgba(255,0,0,0.02),rgba(0,255,0,0.01),rgba(0,0,255,0.02))] bg-[length:100%_2px,3px_100%] opacity-20 rounded-[32px] overflow-hidden"></div>

            <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-10 transition-opacity pointer-events-none select-none overflow-hidden rounded-[32px] w-full h-full">
                <span className="absolute right-8 top-8 text-7xl font-black italic tracking-tighter">FLEX</span>
            </div>
            
            <div className="flex flex-col md:flex-row gap-8 items-center relative z-10">
                <div className="flex-1 w-full space-y-6">
                    <div className="flex justify-between items-end">
                        <div className="flex items-center gap-4">
                             <div className="flex items-center gap-2">
                                <span className={`w-2 h-2 rounded-full ${hpColor} animate-pulse`}></span>
                                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-zinc-900/80 text-zinc-400 border border-white/5 uppercase tracking-widest">
                                    状态: {summary.hpPercentage > 70 ? '充裕' : summary.hpPercentage > 40 ? '可控' : '紧绷'}
                                </span>
                             </div>
                             <h2 className="text-xl font-light text-zinc-100 tracking-tight flex items-center gap-2"> 
                                生活弹性 (Flex)
                                <div className="group/tooltip relative inline-flex items-center">
                                    <span className="w-4 h-4 rounded-full border border-zinc-700 text-zinc-500 flex items-center justify-center text-[10px] cursor-help hover:border-zinc-500 hover:text-zinc-300 transition-colors">?</span>
                                    <div className="absolute top-6 left-0 w-[520px] max-w-[calc(100vw-120px)] p-4 bg-zinc-900/95 backdrop-blur-2xl border border-white/10 rounded-xl text-[11px] text-zinc-400 opacity-0 group-hover/tooltip:opacity-100 transition-all pointer-events-none z-[100] shadow-[0_20px_60px_rgba(0,0,0,0.5)] transform scale-95 group-hover/tooltip:scale-100 origin-top-left max-h-[360px] overflow-auto">
                                        <div className="absolute -top-1.5 left-2 w-3 h-3 bg-zinc-900 border-l border-t border-white/10 rotate-45"></div>

                                        <div className="space-y-3">
                                            <div className="flex items-center gap-2">
                                                <span className="w-1 h-3 bg-emerald-500 rounded-full"></span>
                                                <p className="text-white font-semibold text-xs">生活弹性 (Flex)</p>
                                            </div>
                                            <p className="text-[10px] text-zinc-500 leading-relaxed">
                                                衡量“在不动用储蓄目标的前提下，还能按计划花多久”。100% 代表正好覆盖本月剩余天数；&gt;100% 说明有余力，&lt;100% 说明需要收紧。
                                            </p>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                <div className="space-y-2 bg-black/40 p-3 rounded-lg border border-white/5">
                                                    <div className="text-[11px] text-zinc-200 font-semibold">核心定义</div>
                                                    <ul className="space-y-1 text-[10px] leading-relaxed list-disc list-inside text-zinc-500">
                                                        <li>可动用总额 = 预计收入 - 固定开支 - 本月预留缓冲</li>
                                                        <li>生活弹性分数 = max(0, 剩余自由资金 / “按计划花完本月剩余天数所需”)</li>
                                                        <li>储蓄目标视为必扣，Flex 先求存后谈花。</li>
                                                    </ul>
                                                </div>
                                                <div className="space-y-2 bg-black/40 p-3 rounded-lg border border-white/5">
                                                    <div className="text-[11px] text-zinc-200 font-semibold">本月速览</div>
                                                    <div className="text-[10px] text-zinc-500 space-y-1">
                                                        <p>当前盈余（含储蓄）: <span className="text-zinc-200 font-mono">¥{summary.currentBalance.toFixed(0)}</span></p>
                                                        <p>储蓄目标: <span className="text-orange-400 font-mono">¥{summary.savingsGoal}</span></p>
                                                        <p>可自由支配余额: <span className="text-emerald-400 font-mono">¥{summary.disposableBalance.toFixed(0)}</span></p>
                                                        {typeof summary.runwayDays === 'number' && summary.runwayDays >= 0 && (
                                                            <p>按计划可撑: <span className="text-blue-400 font-mono">{summary.runwayDays.toFixed(1)} 天</span></p>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                             </h2>
                        </div>
                        <div className="text-right">
                             <span className="text-2xl font-bold font-mono text-white tracking-tighter">
                                {hpDisplay}<span className="text-sm opacity-50 ml-0.5">%</span>
                            </span>
                        </div>
                    </div>

                    <div className="h-4 w-full bg-zinc-950/50 rounded-full border border-white/10 p-0.5 overflow-hidden">
                        <div 
                            className={`h-full rounded-full transition-all duration-1000 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${hpColor} ${hpShadow} relative`}
                            style={{ width: `${hpWidth}%` }}
                        >
                            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                        </div>
                    </div>

                    {typeof summary.runwayDays === 'number' && summary.runwayDays >= 0 && (
                        <div className="flex items-center justify-between text-[10px] text-zinc-500">
                            <span>按计划可撑 {summary.runwayDays.toFixed(1)} 天</span>
                            <span>本月剩余 {summary.daysRemaining} 天</span>
                        </div>
                    )}

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 mt-8">
                        <div className="space-y-1 group/stat">
                            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-[0.15em] group-hover:text-zinc-400 transition-colors">每日自由额度</p>
                            <p className="text-2xl font-bold font-mono text-white">￥{summary.dailyAllowance.toFixed(0)}</p>
                            <p className={`text-[9px] font-medium ${summary.dailyAllowance > 50 ? 'text-emerald-500' : 'text-zinc-600'}`}>
                                {summary.dailyAllowance > 50 ? '↑ 消费力充足' : '↓ 建议精简'}
                            </p>
                        </div>
                        <div className="space-y-1 group/stat">
                            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-[0.15em] group-hover:text-zinc-400 transition-colors">当前资产盈余</p>
                            <p className="text-2xl font-bold font-mono text-primary">￥{summary.currentBalance.toFixed(0)}</p>
                            <p className={`text-[9px] font-medium ${summary.currentBalance >= summary.savingsGoal ? 'text-blue-400' : 'text-rose-500'}`}>
                                {summary.currentBalance >= summary.savingsGoal ? `包含 ¥${summary.savingsGoal} 储蓄` : `欠缺 ¥${(summary.savingsGoal - summary.currentBalance).toFixed(0)} 达标`}
                            </p>
                        </div>
                        <div className="space-y-1 group/stat">
                            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-[0.15em] group-hover:text-zinc-400 transition-colors">本月基准预算</p>
                            <p className="text-sm font-mono text-zinc-300">￥{summary.monthlyIncome.toFixed(0)}</p>
                            <p className="text-[9px] text-zinc-600 font-medium italic">Budget Baseline</p>
                        </div>
                        <div className="space-y-1 group/stat">
                           <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-[0.15em] group-hover:text-zinc-400 transition-colors">距离结算周期</p>
                           <p className="text-sm font-mono text-zinc-400">{summary.daysRemaining} <span className="text-[10px] opacity-50">DAYS</span></p>
                           <p className="text-[9px] text-zinc-600 font-medium uppercase font-mono tracking-tighter">
                            {((summary.daysInMonth - summary.daysRemaining) / summary.daysInMonth * 100).toFixed(0)}% Elapsed
                           </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
