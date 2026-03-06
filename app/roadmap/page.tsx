"use client";

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { PlusIcon, TrashIcon, CheckCircleIcon, ClockIcon, ListBulletIcon } from '@heroicons/react/24/outline';

interface RoadmapItem {
  id: number;
  title: string;
  description?: string;
  status: 'todo' | 'in_progress' | 'done';
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
}

const statusConfig = {
  todo: { label: '待办', color: 'bg-zinc-800 text-zinc-400 border-zinc-700', icon: ListBulletIcon },
  in_progress: { label: '进行中', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20', icon: ClockIcon },
  done: { label: '已完成', color: 'bg-green-500/10 text-green-400 border-green-500/20', icon: CheckCircleIcon },
};

const priorityConfig = {
  low: { label: '低', color: 'text-zinc-500' },
  medium: { label: '中', color: 'text-yellow-500' },
  high: { label: '高', color: 'text-red-500' },
};

export default function RoadmapPage() {
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === 'admin';
  const [items, setItems] = useState<RoadmapItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  
  // New Item State
  const [newItem, setNewItem] = useState<{ title: string; priority: 'low'|'medium'|'high' }>({ title: '', priority: 'medium' });

  const fetchItems = async () => {
    const res = await fetch('/api/roadmap');
    if (res.ok) setItems(await res.json());
    setLoading(false);
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const addItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.title.trim()) return;

    const res = await fetch('/api/roadmap', {
      method: 'POST',
      body: JSON.stringify(newItem),
      headers: { 'Content-Type': 'application/json' }
    });

    if (res.ok) {
      setNewItem({ title: '', priority: 'medium' });
      setAdding(false);
      fetchItems();
    }
  };

  const updateStatus = async (id: number, newStatus: string) => {
    // Optimistic update
    setItems(items.map(i => i.id === id ? { ...i, status: newStatus as any } : i));
    
    await fetch('/api/roadmap', {
        method: 'PATCH',
        body: JSON.stringify({ id, status: newStatus }),
        headers: { 'Content-Type': 'application/json' }
    });
  };

  const deleteItem = async (id: number) => {
    if (!confirm('确定删除吗？')) return;
    setItems(items.filter(i => i.id !== id));
    await fetch(`/api/roadmap?id=${id}`, { method: 'DELETE' });
  };

  const Columns = (['todo', 'in_progress', 'done'] as const).map(status => {
    const statusItems = items.filter(i => i.status === status);
    const Config = statusConfig[status];
    const Icon = Config.icon;

    return (
      <div key={status} className="flex-1 min-w-[300px] bg-zinc-900/30 rounded-xl border border-white/5 flex flex-col h-[calc(100vh-12rem)]">
        <div className={`p-4 border-b border-white/5 flex items-center justify-between ${status === 'todo' ? 'bg-zinc-950/50' : ''}`}>
             <div className="flex items-center gap-2">
                 <Icon className={`w-5 h-5 ${status === 'in_progress' ? 'text-blue-400' : status === 'done' ? 'text-green-400' : 'text-zinc-500'}`} />
                 <h2 className="font-bold text-zinc-300">{Config.label}</h2>
                 <span className="text-xs bg-zinc-800 px-2 py-0.5 rounded-full text-zinc-500">{statusItems.length}</span>
             </div>
             {isAdmin && status === 'todo' && (
                 <button onClick={() => setAdding(true)} className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-white transition">
                     <PlusIcon className="w-5 h-5" />
                 </button>
             )}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
            {status === 'todo' && adding && (
                <form onSubmit={addItem} className="bg-zinc-900 border border-purple-500/50 p-3 rounded-lg shadow-lg mb-4 animate-in fade-in slide-in-from-top-2">
                    <input 
                        autoFocus
                        value={newItem.title}
                        onChange={e => setNewItem({ ...newItem, title: e.target.value })}
                        placeholder="想做什么..."
                        className="w-full bg-transparent border-none focus:outline-none text-sm mb-3 text-white"
                    />
                    <div className="flex justify-between items-center">
                        <select 
                            value={newItem.priority}
                            onChange={e => setNewItem({ ...newItem, priority: e.target.value as any })}
                            className="bg-black/20 text-xs border border-white/10 rounded px-2 py-1 text-zinc-400 focus:outline-none"
                        >
                            <option value="low">低优先级</option>
                            <option value="medium">中优先级</option>
                            <option value="high">高优先级</option>
                        </select>
                        <div className="flex gap-2">
                             <button type="button" onClick={() => setAdding(false)} className="text-xs text-zinc-500 hover:text-white">取消</button>
                             <button type="submit" className="text-xs bg-purple-600 px-3 py-1 rounded text-white hover:bg-purple-500">添加</button>
                        </div>
                    </div>
                </form>
            )}

            {statusItems.map(item => (
                <div key={item.id} className="group bg-zinc-900 border border-white/5 hover:border-white/10 p-3 rounded-lg transition-all hover:shadow-lg hover:-translate-y-0.5 relative">
                    <div className="flex justify-between items-start gap-2">
                        <p className={`text-sm ${item.status === 'done' ? 'text-zinc-500 line-through' : 'text-zinc-200'}`}>
                            {item.title}
                        </p>
                        {isAdmin && (
                            <button onClick={() => deleteItem(item.id)} className="opacity-0 group-hover:opacity-100 text-zinc-600 hover:text-red-400 transition-opacity">
                                <TrashIcon className="w-4 h-4" />
                            </button>
                        )}
                    </div>
                    
                    <div className="mt-3 flex items-center justify-between">
                         <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded bg-black/30 border border-white/5 ${priorityConfig[item.priority].color}`}>
                             {priorityConfig[item.priority].label}
                         </span>
                         
                         {isAdmin && (
                            <div className="flex gap-1">
                                {status !== 'todo' && (
                                    <button onClick={() => updateStatus(item.id, 'todo')} className="text-[10px] bg-zinc-800 hover:bg-zinc-700 px-2 py-1 rounded text-zinc-400">
                                        待办
                                    </button>
                                )}
                                {status !== 'in_progress' && status !== 'done' && (
                                    <button onClick={() => updateStatus(item.id, 'in_progress')} className="text-[10px] bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20 px-2 py-1 rounded">
                                        开始
                                    </button>
                                )}
                                {status !== 'done' && (
                                    <button onClick={() => updateStatus(item.id, 'done')} className="text-[10px] bg-green-500/10 hover:bg-green-500/20 text-green-400 border border-green-500/20 px-2 py-1 rounded">
                                        完成
                                    </button>
                                )}
                            </div>
                         )}
                    </div>
                </div>
            ))}
            
            {statusItems.length === 0 && !adding && (
                <div className="text-center py-8 opacity-20 text-sm">
                    空空如也
                    {status === 'todo' && <div className="text-xs mt-1">点击 + 添加新想法</div>}
                </div>
            )}
        </div>
      </div>
    );
  });

  return (
    <div className="h-screen flex flex-col p-6 animate-in fade-in duration-500">
        <header className="mb-6 flex items-center justify-between">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                计划与灵感
            </h1>
            <div className="text-xs text-zinc-500 font-mono">
                {items.filter(i => i.status === 'done').length} COMPLETED / {items.length} TOTAL
            </div>
        </header>

        <div className="flex-1 flex gap-4 overflow-x-auto pb-4">
            {Columns}
        </div>
    </div>
  );
}
