"use client";

import MembershipCard from './MembershipCard';

interface MembershipGridProps {
  items: any[];
  hourlyWage: number;
  loading: boolean;
  onEdit: (item: any) => void;
  onDelete: (id: number) => void;
  isAdmin?: boolean;
}

export default function MembershipGrid({ items, hourlyWage, loading, onEdit, onDelete, isAdmin = false }: MembershipGridProps) {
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
           <span className="text-2xl">💳</span>
        </div>
        <h3 className="text-white font-medium mb-1">还没开通任何服务？</h3>
        <p className="text-zinc-500 text-sm">点击右上角记录你的第一个订阅服务</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {items.map((item) => (
        <MembershipCard 
          key={item.id} 
          item={item} 
          hourlyWage={hourlyWage}
          onEdit={onEdit} 
          onDelete={onDelete}
          isAdmin={isAdmin}
        />
      ))}
    </div>
  );
}
