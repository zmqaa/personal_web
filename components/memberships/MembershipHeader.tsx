"use client";

import { CreditCardIcon, PlusIcon, SparklesIcon } from '@heroicons/react/24/outline';

interface MembershipHeaderProps {
  onAdd: () => void;
  onAiToggle: () => void;
  itemCount: number;
  isAdmin?: boolean;
}

export default function MembershipHeader({ onAdd, onAiToggle, itemCount, isAdmin = false }: MembershipHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-emerald-500/10 rounded-2xl border border-emerald-500/20">
            <CreditCardIcon className="w-8 h-8 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">服务订阅</h1>
            <p className="text-zinc-500 text-sm mt-1">追踪周期性开支，评估每一份价值</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs font-medium text-zinc-500 pl-1">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            {itemCount} 个活跃订阅
          </span>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={onAiToggle}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 border border-purple-500/30 text-purple-400 hover:bg-purple-500/10 transition-all text-sm font-medium"
        >
          <SparklesIcon className="w-4 h-4" />
          AI 诊断
        </button>
        {isAdmin && (
          <button
            onClick={onAdd}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-white text-black hover:bg-zinc-200 transition-all text-sm font-bold"
          >
            <PlusIcon className="w-5 h-5" />
            新增订阅
          </button>
        )}
      </div>
    </div>
  );
}
