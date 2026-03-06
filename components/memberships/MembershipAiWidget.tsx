"use client";

import { SparklesIcon, XMarkIcon, ArrowPathIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';

interface MembershipAiWidgetProps {
  onClose: () => void;
  items: any[];
}

export default function MembershipAiWidget({ onClose, items }: MembershipAiWidgetProps) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const handleAnalyze = async () => {
    setLoading(true);
    setResult(null);

    try {
        const res = await fetch('/api/ai/command', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ command: "分析我的全部订阅服务，看看开销是否合理，有没有建议？" })
        });
        const data = await res.json();
        
        if (res.ok) {
            setResult(data.message);
        } else {
            setResult(`❌ ${data.error || '分析失败'}`);
        }
    } catch (e) {
        setResult('❌ 网络错误');
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="bg-zinc-900/80 border border-emerald-500/30 rounded-2xl p-6 backdrop-blur-md mb-8">
        <div className="flex justify-between items-center mb-6">
            <span className="text-sm font-semibold text-emerald-400 flex items-center gap-2">
                <SparklesIcon className="w-4 h-4" />
                AI 订阅诊断：帮你揪出“钱包刺客”
            </span>
            <button onClick={onClose} className="text-zinc-500 hover:text-white transition-colors">
                <XMarkIcon className="w-4 h-4" />
            </button>
        </div>
        
        {!result && !loading && (
            <div className="text-center py-4">
                <p className="text-zinc-400 text-sm mb-4">我有 {items.length} 个订阅，想听听 AI 的建议吗？</p>
                <button 
                  onClick={handleAnalyze}
                  className="px-6 py-2.5 bg-emerald-500 text-white rounded-xl font-bold hover:bg-emerald-400 transition-all flex items-center gap-2 mx-auto"
                >
                  开始诊断
                </button>
            </div>
        )}

        {loading && (
            <div className="flex flex-col items-center py-8">
                <ArrowPathIcon className="w-8 h-8 text-emerald-500 animate-spin mb-3" />
                <p className="text-zinc-500 text-xs animate-pulse">正在精算订阅价值...</p>
            </div>
        )}
        
        {result && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 text-emerald-100/90 text-sm leading-relaxed">
                {result}
            </div>
        )}
    </div>
  );
}
