"use client";

import { SparklesIcon, XMarkIcon, ArrowPathIcon, PaperAirplaneIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';

interface AiEntryWidgetProps {
  setShowAiChat: (v: boolean) => void;
  loadItems: () => Promise<void>;
}

export default function AiEntryWidget({ setShowAiChat, loadItems }: AiEntryWidgetProps) {
  const [aiMessage, setAiMessage] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<string | null>(null);

  const handleAiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiMessage.trim()) return;

    setAiLoading(true);
    setAiResult(null);

    try {
        const res = await fetch('/api/ai/command', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                command: aiMessage,
                type: 'anime'
            })
        });
        const data = await res.json();
        
        if (res.ok) {
            setAiResult(`✨ ${data.message}: ${data.details.join(', ')}`);
            setAiMessage('');
            loadItems();
            setTimeout(() => setShowAiChat(false), 3000);
        } else {
            setAiResult(`❌ Error: ${data.error || 'Failed'}`);
        }
    } catch (e) {
        setAiResult('❌ Network error');
    } finally {
        setAiLoading(false);
    }
  };

  return (
    <div className="bg-zinc-900/50 border border-purple-500/30 rounded-xl p-4 animate-in fade-in slide-in-from-top-4 backdrop-blur-sm">
        <div className="flex justify-between items-center mb-3">
            <span className="text-sm font-semibold text-purple-400 flex items-center gap-2">
                <SparklesIcon className="w-4 h-4" />
                告诉我你看过的番剧，AI 自动帮你整理
            </span>
            <button onClick={() => setShowAiChat(false)} className="text-zinc-500 hover:text-white">
                <XMarkIcon className="w-4 h-4" />
            </button>
        </div>
        
        <form onSubmit={handleAiSubmit} className="relative">
            <input
                type="text"
                value={aiMessage}
                onChange={(e) => setAiMessage(e.target.value)}
                placeholder="例：我看完了《进击的巨人》，还看了3集《迷宫饭》..."
                className="w-full bg-zinc-950/50 border border-zinc-800 rounded-lg py-3 pl-4 pr-12 text-sm focus:outline-none focus:ring-1 focus:ring-purple-500 text-zinc-200 placeholder:text-zinc-600"
                autoFocus
            />
            <button 
                type="submit" 
                disabled={aiLoading || !aiMessage.trim()}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-purple-500 hover:text-purple-400 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {aiLoading ? (
                    <ArrowPathIcon className="w-5 h-5 animate-spin" />
                ) : (
                    <PaperAirplaneIcon className="w-5 h-5" />
                )}
            </button>
        </form>
        
        {aiResult && (
            <div className={`mt-3 text-sm ${aiResult.startsWith('❌') ? 'text-red-400' : 'text-green-400'}`}>
                {aiResult}
            </div>
        )}
        
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 text-xs text-zinc-500">
            <span className="whitespace-nowrap px-2 py-1 bg-zinc-800 rounded-full cursor-pointer hover:text-zinc-300" 
                  onClick={() => setAiMessage("添加《葬送的芙莉莲》到追番列表")}>
                "添加《葬送的芙莉莲》"
            </span>
            <span className="whitespace-nowrap px-2 py-1 bg-zinc-800 rounded-full cursor-pointer hover:text-zinc-300"
                  onClick={() => setAiMessage("看完《鬼灭之刃》了，评分9.0")}>
                "看完《鬼灭之刃》9.0分"
            </span>
        </div>
    </div>
  );
}
