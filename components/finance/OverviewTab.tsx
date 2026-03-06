"use client";

interface Summary {
  monthlyIncome: number;
  fixedExpenses: number;
  variableExpenses: number;
  savingsGoal: number;
  currentBalance: number;
  disposableBalance: number;
  dailyAllowance: number;
  hpPercentage: number;
  daysRemaining: number;
  daysInMonth: number;
  hourlyWage: number;
  calculatedHourlyWage: number;
  insight?: string;
  isEstimation?: boolean;
  estimatedDailyBuffer: number;
  isArchived?: boolean;
  fixedDetails?: { name: string; amount: number }[];
  variableDetails?: { name: string; amount: number; date: string }[];
}

export default function OverviewTab({ summary, month, onRefresh }: { summary: Summary | null, month: string, onRefresh: () => void }) {
  if (!summary) return null;

  const monthlyIncome = Number(summary.monthlyIncome || 0);
  const fixedExpenses = Number(summary.fixedExpenses || 0);
  const bufferTotal = Number(summary.estimatedDailyBuffer || 0) * Number(summary.daysInMonth || 30);
  const bufferPct = monthlyIncome > 0 ? Math.min(100, (bufferTotal / monthlyIncome) * 100) : 0;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="glass-panel p-8 md:p-12 rounded-[40px] border border-white/5 bg-gradient-to-br from-purple-500/5 via-transparent to-green-500/5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/10 blur-[100px] -mr-32 -mt-32"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-green-500/10 blur-[100px] -ml-32 -mb-32"></div>
        
        <div className="relative z-10 space-y-8">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono text-zinc-400">
                {summary.isArchived ? 'RECORDS_ARCHIVED' : 'STATUS_CHECK'}
              </span>
              <span className={`px-3 py-1 rounded-full text-[10px] font-mono font-bold ${summary.hpPercentage > 50 ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                  {summary.hpPercentage > 50 ? 'PROSPEROUS' : 'CRITICAL'}
              </span>
            </div>
            <h3 className="text-3xl md:text-4xl font-light tracking-tight flex items-center gap-3">
              生活状态分析
              {summary.isEstimation && (
                <span className="px-3 py-1 rounded-full bg-orange-500/10 text-orange-400 text-[10px] font-mono font-bold border border-orange-500/20">
                  ESTIMATED_BUDGET
                </span>
              )}
            </h3>
            <p className="text-zinc-500 text-sm md:text-base leading-relaxed max-w-4xl">
              {summary.isEstimation ? '基于往月平均薪资预估，' : ''}当前月度收入 <span className="text-white font-medium">¥{monthlyIncome.toFixed(0)}</span>。
              系统已为您优先扣除 <span className="text-purple-400">¥{fixedExpenses.toFixed(0)} 固定开支</span>、
                <span className="text-orange-400">¥{summary.savingsGoal} 储蓄目标</span> 以及 <span className="text-yellow-500">¥{((summary.estimatedDailyBuffer || 0) * (summary.daysInMonth || 30)).toFixed(0)} 弹性缓冲金</span>。
                目前您的财务健康度（HP）处于 <span className="font-mono font-bold text-white">{(summary.hpPercentage || 0).toFixed(1)}%</span>。
                {summary.hpPercentage > 70 ? ' 表现优秀，资产流动性非常健康，有充足的自由裁量权。' : summary.hpPercentage > 40 ? ' 状态平稳，日常开销与预算契合，建议继续保持。' : 
                 (summary.currentBalance > summary.savingsGoal) ? ' 预算告急，自由挥霍空间已所剩无几，请严格控制非必要支出。' : ' 关键预警：支出已触及储蓄目标红线，正在透支本月储蓄计划。'}
            </p>
            
            {summary.isArchived && (
              <div className="p-6 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-between animate-in zoom-in-95 duration-500">
                <div>
                  <h4 className="text-[10px] text-zinc-500 uppercase tracking-widest mb-1">存档结算结果</h4>
                  <div className="text-xl font-bold">
                    {summary.currentBalance >= summary.savingsGoal ? (
                      <span className="text-emerald-400">成功达标并盈余 ¥{(summary.currentBalance - summary.savingsGoal).toFixed(0)}</span>
                    ) : (
                      <span className="text-red-400">未达标，储蓄缺口 ¥{(summary.savingsGoal - summary.currentBalance).toFixed(0)}</span>
                    )}
                  </div>
                </div>
                <div className="text-right font-mono text-[10px] text-zinc-500 hidden md:block uppercase tracking-widest opacity-50">
                   {summary.currentBalance >= summary.savingsGoal ? 'Target_Achieved ✅' : 'Budget_Overrun ⚠️'}
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            <div className="p-6 rounded-3xl bg-zinc-900/40 border border-white/5 backdrop-blur-sm group hover:border-purple-500/30 transition-all flex flex-col justify-between min-h-[180px]">
              <div>
                <h4 className="text-[10px] text-zinc-500 uppercase tracking-widest mb-4 flex justify-between items-center">
                  固定支出分配
                  <span className="text-[9px] opacity-0 group-hover:opacity-100 transition-opacity">BREAKDOWN</span>
                </h4>
                <div className="flex items-baseline gap-2">
                    <div className="text-3xl font-light">¥{(summary.fixedExpenses || 0).toFixed(0)}</div>
                    <div className="text-sm font-mono text-zinc-500">{(((summary.fixedExpenses || 0) / (summary.monthlyIncome || 1)) * 100).toFixed(0)}%</div>
                </div>
                {summary.fixedDetails && summary.fixedDetails.length > 0 && (
                  <div className="mt-3 space-y-1">
                    {summary.fixedDetails.slice(0, 3).map((d, i) => (
                      <div key={i} className="flex justify-between text-[9px] text-zinc-600">
                        <span>{d.name}</span>
                        <span>¥{d.amount.toFixed(0)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="mt-4">
                <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
                  <div 
                      className="h-full bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.4)]" 
                      style={{ width: `${Math.min(100, ((summary.fixedExpenses || 0) / (summary.monthlyIncome || 1)) * 100)}%` }}
                  ></div>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-zinc-900/40 border border-white/5 backdrop-blur-sm group hover:border-blue-500/30 transition-all flex flex-col justify-between min-h-[180px]">
              <div>
                <h4 className="text-[10px] text-zinc-500 uppercase tracking-widest mb-4 flex justify-between items-center">
                  变动支出统计
                  <span className="text-[9px] opacity-0 group-hover:opacity-100 transition-opacity">RECENT</span>
                </h4>
                <div className="flex items-baseline gap-2">
                    <div className="text-3xl font-light text-blue-400">¥{(summary.variableExpenses || 0).toFixed(0)}</div>
                    <div className="text-sm font-mono text-zinc-500">{(((summary.variableExpenses || 0) / (summary.monthlyIncome || 1)) * 100).toFixed(0)}%</div>
                </div>
                {summary.variableDetails && summary.variableDetails.length > 0 && (
                  <div className="mt-3 space-y-1">
                    {summary.variableDetails.slice(0, 3).map((d, i) => (
                      <div key={i} className="flex justify-between text-[9px] text-zinc-600">
                        <span className="truncate max-w-[100px]">{d.name}</span>
                        <span>¥{d.amount.toFixed(0)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="mt-4">
                <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
                  <div 
                      className="h-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.4)]" 
                      style={{ width: `${Math.min(100, ((summary.variableExpenses || 0) / (summary.monthlyIncome || 1)) * 100)}%` }}
                  ></div>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-zinc-900/40 border border-white/5 backdrop-blur-sm group hover:border-orange-500/30 transition-all flex flex-col justify-between min-h-[180px]">
              <div>
                <h4 className="text-[10px] text-zinc-500 uppercase tracking-widest mb-4 flex justify-between items-center">
                  储蓄目标分配
                  <span className="text-[9px] opacity-0 group-hover:opacity-100 transition-opacity">PROGRESS</span>
                </h4>
                <div className="flex items-baseline gap-2">
                    <div className="text-3xl font-light text-orange-400">¥{(summary.savingsGoal || 0).toFixed(0)}</div>
                    <div className="text-sm font-mono text-zinc-500">{(((summary.savingsGoal || 0) / (summary.monthlyIncome || 1)) * 100).toFixed(0)}%</div>
                </div>
                <div className="mt-3 text-[9px] text-zinc-600 leading-normal italic">
                  {(summary.currentBalance >= summary.savingsGoal) 
                    ? "✨ 储蓄目标已稳守，当前 surplus 已包含此项。" 
                    : "⚠️ 支出已触及储蓄红线，需注意节俭。"}
                </div>
              </div>
              <div className="mt-4">
                <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
                  <div 
                      className="h-full bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.4)]" 
                      style={{ width: `${Math.min(100, ((summary.savingsGoal || 0) / (summary.monthlyIncome || 1)) * 100)}%` }}
                  ></div>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-zinc-900/40 border border-white/5 backdrop-blur-sm group hover:border-emerald-500/30 transition-all flex flex-col justify-between min-h-[180px]">
              <div>
                <h4 className="text-[10px] text-zinc-500 uppercase tracking-widest mb-4 flex justify-between items-center">
                  当前结算盈余
                  <span className="text-[8px] bg-emerald-500/10 text-emerald-500 px-1.5 py-0.5 rounded">SAFE-TO-SPEND</span>
                </h4>
                <div className="flex items-baseline gap-2">
                    <div className="text-3xl font-light text-emerald-400">¥{(summary.disposableBalance || 0).toFixed(0)}</div>
                    <div className="text-sm font-mono text-zinc-500">{( ((summary.disposableBalance || 0) / (summary.monthlyIncome || 1)) * 100 ).toFixed(0)}%</div>
                </div>
                <div className="mt-3 text-[9px] text-zinc-600 font-mono leading-tight">
                  <div className="flex justify-between border-b border-white/5 pb-1 mb-1">
                    <span>月收入</span>
                    <span>+¥{monthlyIncome.toFixed(0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="opacity-50">已扣除固定+储蓄+缓冲</span>
                    <span>-¥{(summary.monthlyIncome - summary.disposableBalance - summary.variableExpenses).toFixed(0)}</span>
                  </div>
                </div>
              </div>
              <div className="mt-4">
                <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
                  <div 
                      className="h-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]" 
                      style={{ width: `${Math.max(0, Math.min(100, (summary.disposableBalance / (summary.monthlyIncome || 1)) * 100))}%` }}
                  ></div>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-zinc-900/40 border border-white/5 backdrop-blur-sm flex flex-col justify-between min-h-[180px]">
              <div>
                <h4 className="text-[10px] text-zinc-500 uppercase tracking-widest mb-4">本月时间进度</h4>
                <div className="flex items-end gap-2">
                    <div className="text-4xl font-light">{summary.daysInMonth - summary.daysRemaining}</div>
                    <div className="text-sm text-zinc-500 mb-1 font-mono uppercase">/ {summary.daysInMonth} Days</div>
                </div>
                <div className="mt-3 space-y-2">
                  <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-zinc-500 transition-all duration-1000"
                      style={{ width: `${((summary.daysInMonth - summary.daysRemaining) / summary.daysInMonth * 100).toFixed(0)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[9px] text-zinc-600 font-mono">
                    <span>PROGRESS: {(( (summary.daysInMonth - summary.daysRemaining) / summary.daysInMonth ) * 100).toFixed(0)}%</span>
                    <span>LEFT: {summary.daysRemaining}D</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-zinc-900/40 border border-white/5 backdrop-blur-sm flex flex-col justify-between min-h-[180px]">
              <div>
                <h4 className="text-[10px] text-zinc-500 uppercase tracking-widest mb-4 flex justify-between items-center">
                  每日额外预算
                  <span className="text-[8px] border border-zinc-800 px-1.5 py-0.5 rounded text-zinc-600">DAILY ALLOWANCE</span>
                </h4>
                <div className="flex items-end gap-2">
                    <div className="text-4xl font-light text-green-400">¥{(summary.dailyAllowance || 0).toFixed(0)}</div>
                    <div className="text-sm text-zinc-500 mb-1 font-mono uppercase">/day</div>
                </div>
                <div className="mt-3 text-[10px] text-zinc-600 font-mono leading-relaxed">
                  {(summary.dailyAllowance || 0) > 0 ? (
                    <>
                      可支持约 <span className="text-zinc-400">{(summary.dailyAllowance / 30).toFixed(1)}</span> 杯精品咖啡 <br/>
                      或 <span className="text-zinc-400">{(summary.dailyAllowance / 70).toFixed(1)}</span> 份豪华外卖
                    </>
                  ) : '本月无额外挥霍预算'}
                </div>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-zinc-900/40 border border-white/5 backdrop-blur-sm group hover:border-yellow-500/30 transition-all flex flex-col justify-between min-h-[180px]">
              <div>
                <h4 className="text-[10px] text-zinc-500 uppercase tracking-widest mb-4 flex justify-between items-center">
                  月度弹性缓冲
                  <span className="text-[8px] bg-yellow-500/10 text-yellow-500 px-1.5 py-0.5 rounded uppercase">Buffer</span>
                </h4>
                <div className="flex items-baseline gap-2">
                    <div className="text-3xl font-light text-yellow-500">
                      ¥{bufferTotal.toFixed(0)}
                    </div>
                    <div className="text-sm font-mono text-zinc-500">{bufferPct.toFixed(0)}%</div>
                </div>
                <div className="mt-3 text-[9px] text-zinc-600 leading-normal">
                  每天预留 <span className="text-yellow-500/70 font-mono">¥{summary.estimatedDailyBuffer}</span> 用于基础餐食/交通等未上报支出。
                </div>
              </div>
              <div className="mt-4">
                <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
                  <div 
                      className="h-full bg-yellow-500 shadow-[0_0_8px_rgba(234,179,8,0.4)]" 
                      style={{ width: `${bufferPct}%` }}
                  ></div>
                </div>
                <div className="mt-2 text-[9px] text-zinc-600 font-mono flex justify-between uppercase tracking-tighter">
                  <span>占收入 {bufferPct.toFixed(0)}%</span>
                  <span>Automatic deduct</span>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-zinc-900/40 border border-white/5 backdrop-blur-sm flex flex-col justify-between min-h-[180px]">
              <div>
                <h4 className="text-[10px] text-zinc-500 uppercase tracking-widest mb-4">实时计算时薪</h4>
                <div className="flex items-end gap-2">
                    <div className="text-4xl font-light text-cyan-400">¥{(summary.calculatedHourlyWage || 0).toFixed(0)}</div>
                    <div className="text-sm text-zinc-500 mb-1 font-mono uppercase">/hr</div>
                </div>
                <div className="mt-3 text-[10px] text-zinc-600 font-mono leading-relaxed">
                  基于本月实际收入与预计工时计算。<br/>
                  买一份 ¥100 的东西需要工作 <span className="text-cyan-400/70">{(100 / (summary.calculatedHourlyWage || 1)).toFixed(1)}</span> 小时。
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between text-[9px] text-zinc-700 font-mono uppercase tracking-widest">
                <span>Dynamic Rate</span>
                <span>Active</span>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row md:items-start justify-between gap-8">
            <div className="flex gap-3 shrink-0 self-end md:self-center">
              {summary.isArchived ? (
                <>
                  <button 
                    onClick={async () => {
                      if (confirm('重新结算将覆盖之前的存档数据，确定吗？')) {
                        await fetch('/api/finance/archive', {
                          method: 'POST',
                          body: JSON.stringify({ month })
                        });
                        onRefresh();
                      }
                    }}
                    className="px-4 py-2 bg-zinc-800 text-zinc-400 hover:bg-zinc-700 rounded-xl text-[10px] font-bold transition-all"
                  >
                    同步最新计算
                  </button>
                  <button 
                    onClick={async () => {
                      if (confirm('解除存档将删除已保存的快照，恢复实时计算状态。确定吗？')) {
                        await fetch('/api/finance/archive', {
                          method: 'DELETE',
                          body: JSON.stringify({ month })
                        });
                        onRefresh();
                      }
                    }}
                    className="px-4 py-2 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-xl text-[10px] font-bold transition-all"
                  >
                    解除存档
                  </button>
                </>
              ) : (
                <button 
                  onClick={async () => {
                    await fetch('/api/finance/archive', {
                      method: 'POST',
                      body: JSON.stringify({ month })
                    });
                    onRefresh();
                  }}
                  className="px-4 py-2 bg-emerald-600 text-white hover:bg-emerald-500 rounded-xl text-[10px] font-bold transition-all"
                >
                  结清并存档
                </button>
              )}
              <button 
                onClick={() => onRefresh()}
                className="px-4 py-2 bg-white text-black hover:bg-zinc-200 rounded-xl text-[10px] font-bold transition-all">重新分析</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
