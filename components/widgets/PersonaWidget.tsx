"use client";

import { useEffect, useState } from 'react';
import { SparklesIcon, ChatBubbleBottomCenterTextIcon } from '@heroicons/react/24/outline';

export default function PersonaWidget() {
  const [insight, setInsight] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPersona = async () => {
      try {
        const res = await fetch('/api/ai/persona');
        const data = await res.json();
        if (data.insight) {
          setInsight(data.insight);
        }
      } catch (e) {
        console.error('Failed to fetch persona insight', e);
      } finally {
        setLoading(false);
      }
    };

    fetchPersona();
  }, []);

  if (loading) return (
    <div className="p-6 rounded-[32px] bg-white/5 border border-white/10 animate-pulse">
      <div className="h-4 w-24 bg-white/10 rounded mb-4"></div>
      <div className="space-y-2">
        <div className="h-3 w-full bg-white/10 rounded"></div>
        <div className="h-3 w-3/4 bg-white/10 rounded"></div>
      </div>
    </div>
  );

  if (!insight) return null;

  return (
    <div className="group relative p-6 rounded-[32px] bg-gradient-to-br from-purple-500/10 via-transparent to-blue-500/10 border border-white/5 hover:border-purple-500/30 transition-all duration-500 overflow-hidden h-full flex flex-col">
      {/* Background Glow */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 blur-[60px] -mr-16 -mt-16 opacity-0 group-hover:opacity-100 transition-opacity"></div>
      
      <div className="relative z-10 flex flex-col h-full">
        <div className="flex items-center justify-between mb-4 flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400">
              <SparklesIcon className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">AI 随笔建议</span>
          </div>
          <ChatBubbleBottomCenterTextIcon className="w-4 h-4 text-zinc-600" />
        </div>
        
        <div className="flex-grow">
          <p className="text-sm text-zinc-300 leading-relaxed italic">
            “{insight}”
          </p>
        </div>
        
        <div className="mt-4 flex items-center gap-2 flex-shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
          <span className="text-[8px] font-mono text-zinc-500 tracking-tighter uppercase">Persona_Online // Analysis_Synced</span>
        </div>
      </div>
    </div>
  );
}
