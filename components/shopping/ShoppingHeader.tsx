"use client";

import { ShoppingCartIcon, PlusIcon, SparklesIcon } from '@heroicons/react/24/outline';

interface ShoppingHeaderProps {
  onAdd: () => void;
  onAiToggle: () => void;
  itemCount: number;
  isAdmin?: boolean;
}

export default function ShoppingHeader({ onAdd, onAiToggle, itemCount, isAdmin = false }: ShoppingHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-500/10 rounded-2xl border border-blue-500/20">
            <ShoppingCartIcon className="w-8 h-8 text-blue-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">购物清单</h1>
            <p className="text-zinc-500 text-sm mt-1">管理理智与冲动，量化劳动的回报</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs font-medium text-zinc-500 pl-1">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
            {itemCount} 件项目
          </span>
        </div>
      </div>

      {isAdmin && (
        <div className="flex gap-3">
          <button
            onClick={onAiToggle}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 border border-purple-500/30 text-purple-400 hover:bg-purple-500/10 transition-all text-sm font-medium"
          >
            <SparklesIcon className="w-4 h-4" />
            AI 助手
          </button>
          <button
            onClick={onAdd}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-white text-black hover:bg-zinc-200 transition-all text-sm font-bold"
          >
            <PlusIcon className="w-5 h-5" />
            新清单项
          </button>
        </div>
      )}
    </div>
  );
}
