"use client";

import { SparklesIcon, XMarkIcon, ArrowPathIcon, PaperAirplaneIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';

interface ShoppingAiWidgetProps {
  onClose: () => void;
  loadItems: () => Promise<void>;
}

export default function ShoppingAiWidget({ onClose, loadItems }: ShoppingAiWidgetProps) {
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    setLoading(true);
    setResult(null);

    try {
        const res = await fetch('/api/ai/command', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ command: `购物建议：${message}` })
        });
        const data = await res.json();
        
        if (res.ok) {
            setResult(`✨ ${data.message}`);
            setMessage('');
            loadItems();
        } else {
            setResult(`❌ ${data.error || '失败'}`);
        }
    } catch (e) {
        setResult('❌ 网络错误');
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="bg-zinc-900/80 border border-blue-500/30 rounded-2xl p-4 backdrop-blur-md mb-8">
        <div className="flex justify-between items-center mb-4">
            <span className="text-sm font-semibold text-blue-400 flex items-center gap-2">
                <SparklesIcon className="w-4 h-4" />
                AI 购物助手：我可以帮你添加清单或分析开销
            </span>
            <button onClick={onClose} className="text-zinc-500 hover:text-white transition-colors">
                <XMarkIcon className="w-4 h-4" />
            </button>
        </div>
        
        <form onSubmit={handleSubmit} className="relative">
            <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="例：我想买个 500 元的键盘，帮我记一下，备注是程序员必备..."
                className="w-full bg-zinc-950/50 border border-zinc-800 rounded-xl py-3 pl-4 pr-12 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 text-zinc-200 placeholder:text-zinc-600"
                autoFocus
            />
            <button 
                type="submit" 
                disabled={loading || !message.trim()}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-blue-500 hover:text-blue-400 disabled:opacity-50"
            >
                {loading ? <ArrowPathIcon className="w-5 h-5 animate-spin" /> : <PaperAirplaneIcon className="w-5 h-5" />}
            </button>
        </form>
        
        {result && (
            <div className={`mt-4 p-3 rounded-lg text-sm ${result.startsWith('❌') ? 'bg-red-500/10 text-red-400' : 'bg-blue-500/10 text-blue-300'}`}>
                {result}
            </div>
        )}

        <div className="mt-4 flex gap-2 overflow-x-auto pb-1 text-[10px]">
            <span className="whitespace-nowrap px-3 py-1.5 bg-zinc-800 rounded-lg cursor-pointer hover:bg-zinc-700 transition-colors" 
                  onClick={() => setMessage("记一下：想买《死神》全套漫画，大概300元")}>
                "想买全套漫画"
            </span>
            <span className="whitespace-nowrap px-3 py-1.5 bg-zinc-800 rounded-lg cursor-pointer hover:bg-zinc-700 transition-colors"
                  onClick={() => setMessage("分析一下我最近的购物清单")}>
                "分析近期开销"
            </span>
        </div>
    </div>
  );
}
