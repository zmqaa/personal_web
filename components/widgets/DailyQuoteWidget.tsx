"use client";

import { useEffect, useState } from 'react';

interface CompanionMessage {
  content: string;
  source?: string; // Only for Hitokoto quotes
  type: 'feeling' | 'quote';
}

export default function DailyQuoteWidget() {
  const [messages, setMessages] = useState<CompanionMessage[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    // Clear old cache structure if any
    if (localStorage.getItem('daily_quotes_v2')) {
        localStorage.removeItem('daily_quotes_v2');
    }

    const saved = localStorage.getItem('daily_companion_v1');
    const savedDate = localStorage.getItem('daily_companion_date');
    const today = new Date().toDateString();

    if (saved && savedDate === today) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
            setMessages(parsed);
            setLoading(false);
            return;
        }
      } catch (e) {}
    }

    fetch('/api/ai/quote')
      .then(res => res.json())
      .then(json => {
        if (Array.isArray(json) && json.length > 0) {
            setMessages(json);
            localStorage.setItem('daily_companion_v1', JSON.stringify(json));
            localStorage.setItem('daily_companion_date', today);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (messages.length <= 1) return;
    const interval = setInterval(() => {
      setFade(false); 
      setTimeout(() => {
        setCurrentIndex(prev => (prev + 1) % messages.length);
        setFade(true); 
      }, 500);
    }, 8000);
    return () => clearInterval(interval);
  }, [messages]);

  if (loading) return <div className="animate-pulse h-24 bg-gray-50/5 rounded-[32px]" />;
  if (messages.length === 0) return null;

  const current = messages[currentIndex];

  return (
    <div className="relative group overflow-hidden rounded-[32px] bg-gradient-to-br from-indigo-50/10 to-purple-50/5 p-6 border border-white/5 transition-all hover:border-white/10 h-full flex flex-col">
      <div className={`relative z-10 transition-opacity duration-500 flex flex-col h-full ${fade ? 'opacity-100' : 'opacity-0'}`}>
        
        {/* Label */}
        <div className="mb-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase tracking-wider text-indigo-400 font-bold bg-indigo-500/10 px-2 py-0.5 rounded flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse"></span>
                AI 观影伴侣
            </span>
          </div>
        </div>

        <div className="flex-grow">
          <p className="font-serif text-lg text-gray-200 leading-relaxed opacity-90">
            {current.content}
          </p>
        </div>

        <div className="mt-4 flex items-center gap-2 flex-shrink-0">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
          <span className="text-[8px] font-mono text-zinc-500 tracking-tighter uppercase leading-none">Companion_Active // Loop_Syncing</span>
        </div>
      </div>
      
      {/* Decorative background */}
      <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-purple-500/10 blur-3xl rounded-full" />
      <div className="absolute bottom-0 left-0 -mb-4 -ml-4 w-32 h-32 bg-indigo-500/10 blur-3xl rounded-full" />
    </div>
  );
}
