"use client";

import { ShoppingCartIcon, CurrencyYenIcon, ClockIcon, PencilSquareIcon, TrashIcon, CheckCircleIcon, ExclamationCircleIcon } from '@heroicons/react/24/outline';
import { formatDate } from '@/lib/utils';

interface ShoppingItem {
  id: number;
  name: string;
  price: number | null;
  currency: string;
  plannedDate: string | null;
  status: 'pending' | 'purchased';
  purchasedAt: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

interface ShoppingCardProps {
  item: ShoppingItem;
  hourlyWage: number;
  onEdit: (item: ShoppingItem) => void;
  onDelete: (id: number) => void;
  onToggleStatus: (item: ShoppingItem) => void;
  isAdmin?: boolean;
}

export default function ShoppingCard({ item, hourlyWage, onEdit, onDelete, onToggleStatus, isAdmin = false }: ShoppingCardProps) {
  const isPurchased = item.status === 'purchased';
  const workHours = item.price && hourlyWage ? (item.price / hourlyWage).toFixed(1) : null;

  return (
    <div className={`group relative bg-zinc-900/50 border ${isPurchased ? 'border-emerald-500/20' : 'border-white/5'} rounded-2xl overflow-hidden hover:border-white/10 transition-all duration-300`}>
      <div className="p-5 space-y-4">
        {/* Header */}
        <div className="flex justify-between items-start gap-4">
          <div className="space-y-1 min-w-0">
            <h3 className={`text-sm font-medium transition-colors ${isPurchased ? 'text-zinc-400 line-through' : 'text-white group-hover:text-blue-400'}`}>
              {item.name}
            </h3>
            <div className="flex items-center gap-2">
              <span className={`px-2 py-0.5 rounded text-[10px] font-medium border ${
                isPurchased 
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                  : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
              }`}>
                {isPurchased ? '已入' : '待购'}
              </span>
              {item.purchasedAt && (
                <span className="text-[10px] text-zinc-500 flex items-center gap-1">
                  <ClockIcon className="w-3 h-3" />
                  {formatDate(item.purchasedAt)}
                </span>
              )}
            </div>
          </div>
          
          {isAdmin && (
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => onEdit(item)} className="p-1.5 rounded-lg bg-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-700">
                <PencilSquareIcon className="w-4 h-4" />
              </button>
              <button onClick={() => onDelete(item.id)} className="p-1.5 rounded-lg bg-zinc-800 text-zinc-400 hover:text-red-400 hover:bg-red-900/20">
                <TrashIcon className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Price & Effort */}
        <div className="grid grid-cols-2 gap-3 py-3 border-y border-white/5">
          <div className="space-y-1">
            <span className="text-[10px] text-zinc-500 block uppercase tracking-wider">预估价格</span>
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-mono font-bold text-white">
                {item.price !== null ? item.price : '--'}
              </span>
              <span className="text-[10px] text-zinc-500">{item.currency}</span>
            </div>
          </div>
          <div className="space-y-1 border-l border-white/5 pl-3">
            <span className="text-[10px] text-zinc-500 block uppercase tracking-wider">劳动成本</span>
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-mono font-bold text-zinc-300">
                {workHours || '--'}
              </span>
              <span className="text-[10px] text-zinc-500">h</span>
            </div>
          </div>
        </div>

        {/* Notes */}
        {item.notes && (
          <p className="text-xs text-zinc-500 leading-relaxed line-clamp-2 italic">
            "{item.notes}"
          </p>
        )}

        {/* Action Bar */}
        {isAdmin ? (
          <button
            onClick={() => onToggleStatus(item)}
            className={`w-full py-2 rounded-xl text-xs font-medium flex items-center justify-center gap-2 transition-all ${
              isPurchased
                ? 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                : 'bg-white text-black hover:bg-zinc-200'
            }`}
          >
            {isPurchased ? (
              <>
                <ExclamationCircleIcon className="w-4 h-4" />
                标记为待购
              </>
            ) : (
              <>
                <CheckCircleIcon className="w-4 h-4" />
                标记为已购
              </>
            )}
          </button>
        ) : (
          <div className="w-full py-2 text-center text-[10px] text-zinc-600 font-sans tracking-widest uppercase border border-white/5 rounded-xl">
             Read Only
          </div>
        )}
      </div>
    </div>
  );
}
