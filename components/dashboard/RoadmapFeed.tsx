
"use client";

import { ArrowPathIcon, ClockIcon } from '@heroicons/react/24/outline';
import { RoadmapItem } from '@/lib/dashboard-types';

export default function RoadmapFeed({ items }: { items: RoadmapItem[] }) {
    const activeItems = items.filter(i => i.status !== 'done').slice(0, 5);
    
    if (activeItems.length === 0) return <div className="text-zinc-500 text-sm text-center py-4">暂无待办事项</div>;

    return (
        <div className="space-y-4">
            {activeItems.map(item => (
                <div key={item.id} className="group p-3 rounded-xl bg-white/5 border border-white/5 hover:border-blue-500/30 transition-all">
                    <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                            <h4 className="text-xs font-bold text-zinc-200 line-clamp-1">{item.title}</h4>
                            <p className="text-[10px] text-zinc-500 mt-1 line-clamp-1 leading-relaxed italic">{item.description || 'No description'}</p>
                        </div>
                        <span className={`flex-shrink-0 text-[8px] font-mono px-1.5 py-0.5 rounded border uppercase transition-colors ${
                            item.priority === 'high' ? 'text-red-400 border-red-400/20 bg-red-400/10' :
                            item.priority === 'medium' ? 'text-orange-400 border-orange-400/20 bg-orange-400/10' :
                            'text-green-400 border-green-400/20 bg-green-400/10'
                        }`}>
                            {item.priority}
                        </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                         <div className="flex items-center gap-2">
                            {item.status === 'in_progress' ? (
                                <ArrowPathIcon className="w-3 h-3 text-blue-400 animate-spin-slow" />
                            ) : (
                                <ClockIcon className="w-3 h-3 text-zinc-600" />
                            )}
                            <span className="text-[10px] text-zinc-500 font-mono capitalize">{item.status.replace('_', ' ')}</span>
                         </div>
                    </div>
                </div>
            ))}
        </div>
    );
}
