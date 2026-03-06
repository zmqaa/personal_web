"use client";

import { FunnelIcon, ArrowsUpDownIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';

interface ShoppingFilterBarProps {
  filter: string;
  setFilter: (val: string) => void;
  status: string;
  setStatus: (val: string) => void;
  sort: string;
  setSort: (val: string) => void;
  search: string;
  setSearch: (val: string) => void;
}

export default function ShoppingFilterBar({ 
  status, setStatus, 
  sort, setSort, 
  search, setSearch 
}: ShoppingFilterBarProps) {
  return (
    <div className="flex flex-col md:flex-row gap-4 mb-8">
      {/* Search */}
      <div className="relative flex-1">
        <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
        <input
          type="text"
          placeholder="搜索清单..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-zinc-900 border border-white/5 rounded-xl pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-blue-500/50 transition-colors"
        />
      </div>

      <div className="flex gap-2">
        {/* Status Filter */}
        <div className="flex p-1 bg-zinc-900 border border-white/5 rounded-xl">
          {[
            { id: 'all', label: '全部' },
            { id: 'pending', label: '待购' },
            { id: 'purchased', label: '已购' },
          ].map((s) => (
            <button
              key={s.id}
              onClick={() => setStatus(s.id)}
              className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all ${
                status === s.id ? 'bg-zinc-800 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Sort Select */}
        <div className="relative">
          <ArrowsUpDownIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 pointer-events-none" />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="bg-zinc-900 border border-white/5 rounded-xl pl-10 pr-4 py-2 text-sm text-white appearance-none focus:outline-none focus:border-blue-500/50 transition-colors min-w-[140px]"
          >
            <option value="newest">最新添加</option>
            <option value="purchased_newest">最近购买</option>
            <option value="price_high">价格最高</option>
            <option value="price_low">价格最低</option>
          </select>
        </div>
      </div>
    </div>
  );
}
