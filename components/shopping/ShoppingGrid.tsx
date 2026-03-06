"use client";

import ShoppingCard from './ShoppingCard';

interface ShoppingGridProps {
  items: any[];
  hourlyWage: number;
  loading: boolean;
  onEdit: (item: any) => void;
  onDelete: (id: number) => void;
  onToggleStatus: (item: any) => void;
  isAdmin?: boolean;
}

export default function ShoppingGrid({ items, hourlyWage, loading, onEdit, onDelete, onToggleStatus, isAdmin = false }: ShoppingGridProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-zinc-900/50 rounded-2xl h-48 animate-pulse border border-white/5" />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-20 bg-zinc-900 border border-white/5 rounded-3xl">
        <div className="w-16 h-16 bg-zinc-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
           <span className="text-2xl">🛍️</span>
        </div>
        <h3 className="text-white font-medium mb-1">清单竟然是空的</h3>
        <p className="text-zinc-500 text-sm">点击上方“新清单项”来规划你的下一次剁手</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {items.map((item) => (
        <ShoppingCard 
          key={item.id} 
          item={item} 
          hourlyWage={hourlyWage}
          onEdit={onEdit} 
          onDelete={onDelete}
          onToggleStatus={onToggleStatus}
          isAdmin={isAdmin}
        />
      ))}
    </div>
  );
}
