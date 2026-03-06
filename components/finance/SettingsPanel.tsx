"use client";

interface SettingsPanelProps {
  savingsGoal: string;
  setSavingsGoal: (v: string) => void;
  hourlyWage: string;
  setHourlyWage: (v: string) => void;
  lifeContext: string;
  setLifeContext: (v: string) => void;
  dailyBuffer: string;
  setDailyBuffer: (v: string) => void;
  workSettings: any;
  setWorkSettings: (v: any) => void;
  handleUpdateSettings: (key: string, value: string) => Promise<void>;
  handleUpdateWorkSetting: (key: string, value: string) => Promise<void>;
}

export default function SettingsPanel({
  savingsGoal,
  setSavingsGoal,
  hourlyWage,
  setHourlyWage,
  lifeContext,
  setLifeContext,
  dailyBuffer,
  setDailyBuffer,
  workSettings,
  setWorkSettings,
  handleUpdateSettings,
  handleUpdateWorkSetting
}: SettingsPanelProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-top-4 duration-300">
      {/* Financial Settings */}
      <div className="glass-panel p-6 rounded-3xl border border-purple-500/20 bg-purple-500/5 space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-widest flex items-center gap-2 text-purple-400">
            <span className="w-1.5 h-1.5 bg-purple-500 rounded-full"></span>
            核心财务参数
        </h3>
        <div className="space-y-4">
            <div>
                <label className="block text-[10px] text-zinc-500 mb-1 uppercase">每月存款目标 (CNY)</label>
                <div className="flex gap-2">
                <input 
                    type="number" 
                    value={savingsGoal} 
                    onChange={e => setSavingsGoal(e.target.value)}
                    className="flex-1 bg-zinc-900/50 border border-zinc-800 rounded-xl p-2.5 text-xs font-mono text-white"
                />
                <button 
                    onClick={() => handleUpdateSettings('monthly_savings_goal', savingsGoal)}
                    className="px-4 bg-purple-500 text-white rounded-xl hover:bg-purple-600 transition-colors text-xs font-bold"
                >
                    更新
                </button>
                </div>
            </div>
        </div>
      </div>

      {/* Work System Setting */}
      <div className="glass-panel p-6 rounded-3xl border border-orange-500/20 bg-orange-500/5 space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-widest flex items-center gap-2 text-orange-400">
            <span className="w-1.5 h-1.5 bg-orange-500 rounded-full"></span>
            固定工作制度
        </h3>
        <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
                <div>
                    <label className="block text-[10px] text-zinc-500 mb-1 uppercase">每周工作天数</label>
                    <input 
                        type="number" 
                        value={workSettings.work_days_per_week || ''} 
                        onChange={e => setWorkSettings({...workSettings, work_days_per_week: e.target.value})}
                        onBlur={() => handleUpdateWorkSetting('work_days_per_week', workSettings.work_days_per_week)}
                        className="w-full bg-zinc-900/50 border border-zinc-800 rounded-xl p-2.5 text-xs font-mono text-white"
                        placeholder="如: 5"
                    />
                </div>
                <div>
                    <label className="block text-[10px] text-zinc-500 mb-1 uppercase">每天工作小时</label>
                    <input 
                        type="number" 
                        value={workSettings.hours_per_day || ''} 
                        onChange={e => setWorkSettings({...workSettings, hours_per_day: e.target.value})}
                        onBlur={() => handleUpdateWorkSetting('hours_per_day', workSettings.hours_per_day)}
                        className="w-full bg-zinc-900/50 border border-zinc-800 rounded-xl p-2.5 text-xs font-mono text-white"
                        placeholder="如: 8"
                    />
                </div>
            </div>
            <p className="text-[10px] text-zinc-600 italic">注：系统将根据当前月度日历自动计算理论工时，并结合“实际月薪”动态计算时薪。</p>
        </div>
      </div>

      {/* Hourly Wage */}
      <div className="glass-panel p-6 rounded-3xl border border-zinc-500/20 bg-zinc-500/5 space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-widest flex items-center gap-2 text-zinc-400">
            <span className="w-1.5 h-1.5 bg-zinc-500 rounded-full"></span>
            非固定时薪参考
        </h3>
        <div>
            <label className="block text-[10px] text-zinc-500 mb-1 uppercase tracking-tighter">此项用于额外劳务计算 (CNY/HR)</label>
            <div className="flex gap-2">
                <input 
                    type="number" 
                    value={hourlyWage} 
                    onChange={e => setHourlyWage(e.target.value)}
                    className="flex-1 bg-zinc-900/50 border border-zinc-800 rounded-xl p-2.5 text-xs font-mono outline-none focus:border-zinc-500 text-white"
                />
                <button 
                    onClick={() => handleUpdateSettings('hourly_wage', hourlyWage)}
                    className="px-4 bg-zinc-800 rounded-xl hover:bg-zinc-700 transition-colors text-xs font-bold text-white"
                >
                    保存
                </button>
            </div>
        </div>
        <p className="text-[10px] text-zinc-600 italic">注：工作结算时薪由基本月薪与实际工时自动通过公式计算得出。</p>
      </div>

      {/* Daily Buffer Settings */}
      <div className="glass-panel p-6 rounded-3xl border border-emerald-500/20 bg-emerald-500/5 space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-widest flex items-center gap-2 text-emerald-400">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
            懒人记账：每日缓冲
        </h3>
        <div>
            <label className="block text-[10px] text-zinc-500 mb-1 uppercase tracking-tighter">每日预估弹性支出 (CNY)</label>
            <div className="flex gap-2">
                <input 
                    type="number" 
                    value={dailyBuffer} 
                    onChange={e => setDailyBuffer(e.target.value)}
                    className="flex-1 bg-zinc-900/50 border border-zinc-800 rounded-xl p-2.5 text-xs font-mono text-white"
                />
                <button 
                    onClick={() => handleUpdateSettings('estimated_daily_buffer', dailyBuffer)}
                    className="px-4 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors text-xs font-bold"
                >
                    更新
                </button>
            </div>
        </div>
        <p className="text-[10px] text-zinc-600 italic">注：设置后，系统每天自动从余量中扣除此金额，餐费等琐碎支出无需再手动输入。</p>
      </div>

      {/* Life Context */}
      <div className="glass-panel p-6 rounded-3xl border border-blue-500/20 bg-blue-500/5 space-y-4 lg:col-span-2">
        <h3 className="text-xs font-bold uppercase tracking-widest flex items-center gap-2 text-blue-400">
            <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
            当前生活态势 (AI 上下文)
        </h3>
        <div className="flex gap-4">
            <textarea 
                value={lifeContext}
                onChange={e => setLifeContext(e.target.value)}
                placeholder="例如：本月正在搬家，需要添置大量家居用品；或者正在准备某项考试，压力较大..."
                className="flex-1 bg-zinc-900/50 border border-zinc-800 rounded-2xl p-4 text-xs text-white min-h-[80px]"
            />
            <button 
                onClick={() => handleUpdateSettings('life_context', lifeContext)}
                className="px-6 bg-blue-500 text-white rounded-2xl hover:bg-blue-600 transition-colors text-xs font-bold self-stretch"
            >
                同步给 AI
            </button>
        </div>
      </div>
    </div>
  );
}
